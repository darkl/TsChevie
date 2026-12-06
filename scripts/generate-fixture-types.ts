import { readFile, readdir, writeFile } from 'node:fs/promises';
import type { JsonSchema } from '../test/fixtures/JsonSchema.ts';
import { isJsonObject, parseJson, type JsonValue } from '../test/fixtures/JsonValues.ts';

const directory = new URL('../test/fixtures/oracles/', import.meta.url);
const vectorFields = new Set([
  'parts',
  'partition',
  'weightedDynkin',
  'degrees',
  'permutation',
  'levi',
  'chain',
  'characterIndices',
  'stableCharacterIndices',
  'greenSigns',
  'classPermutation',
  'characterPermutation',
  'simpleRoots',
  'simpleCoroots',
  'relativeCartan',
  'columnPartitions',
  'classPartitions',
  'torusPartitions',
  'rowPartitions',
  'leviRoots',
  'leviCoroots',
  'F',
  'leviFrobenius',
  'scalarMatrix',
  'reductiveDegrees',
]);
const pairFields = new Set(['localSystems', 'rationalClasses', 'locsys', 'nativeLocalSystems']);
const tags = new Set([
  'kind',
  'schema',
  'polynomialSchema',
  'coefficientDomain',
  'mode',
  'family',
  'domain',
  'variant',
]);
const integerTags = new Set(['qMod3', 'residue', 'degeneracy', 'orientation']);

function unique(schemas: readonly JsonSchema[]): JsonSchema[] {
  return [...new Map(schemas.map((schema) => [JSON.stringify(schema), schema])).values()];
}

function union(schemas: readonly JsonSchema[]): JsonSchema {
  const alternatives = unique(schemas);

  if (alternatives.length === 1) {
    return alternatives[0];
  }

  return { kind: 'union', alternatives };
}

function infer(values: readonly JsonValue[], field: string): JsonSchema {
  if (values.length === 0) {
    return { kind: 'never' };
  }

  const kinds = new Map<string, JsonValue[]>();

  for (const value of values) {
    let key: string = typeof value;

    if (value === null) {
      key = 'null';
    } else if (Array.isArray(value)) {
      key = 'array';
    }

    const group = kinds.get(key) ?? [];
    group.push(value);
    kinds.set(key, group);
  }

  if (kinds.size > 1) {
    return union([...kinds.values()].map((group) => infer(group, field)));
  }

  const first = values[0];

  if (first === null) {
    return { kind: 'null' };
  }

  if (typeof first === 'string') {
    if (tags.has(field)) {
      return union(
        [...new Set(values)].map((value) => ({ kind: 'literal', value: String(value) })),
      );
    }

    return { kind: 'string' };
  }

  if (typeof first === 'boolean') {
    if (values.every((value) => value === first)) {
      return { kind: 'literal', value: first };
    }

    return { kind: 'boolean' };
  }

  if (typeof first === 'number') {
    if (integerTags.has(field)) {
      return union(
        [...new Set(values)].map((value) => ({ kind: 'literal', value: Number(value) })),
      );
    }

    return { kind: 'number' };
  }

  if (Array.isArray(first)) {
    const arrays = values.filter((value): value is JsonValue[] => Array.isArray(value));
    const base = field.replace(/\[\]/g, '');

    if (pairFields.has(base) && field.endsWith('[]')) {
      return { kind: 'tuple', elements: [{ kind: 'number' }, { kind: 'number' }] };
    }

    const rows = arrays.flat();

    if (rows.length === 0 && vectorFields.has(base)) {
      return { kind: 'array', element: { kind: 'number' } };
    }

    if (
      first.length >= 2 &&
      first.length <= 3 &&
      arrays.every((value) => value.length === first.length)
    ) {
      const positions = first.map((_, index) =>
        infer(
          arrays.map((value) => value[index]),
          field + '[]',
        ),
      );

      if (
        positions.some((value) => value.kind !== 'array') &&
        new Set(positions.map((value) => JSON.stringify(value))).size > 1
      ) {
        return { kind: 'tuple', elements: positions };
      }
    }

    return { kind: 'array', element: infer(rows, field + '[]') };
  }

  const records = values.filter(isJsonObject);
  const discriminants = new Set(
    records.map((value) => value.kind).filter((value) => typeof value === 'string'),
  );

  if (discriminants.size > 1 && records.every((value) => typeof value.kind === 'string')) {
    return union(
      [...discriminants].map((kind) =>
        infer(
          records.filter((value) => value.kind === kind),
          field,
        ),
      ),
    );
  }

  const names = [...new Set(records.flatMap((value) => Object.keys(value)))].sort();
  const fields: Record<string, { optional: boolean; schema: JsonSchema }> = {};

  for (const name of names) {
    const entries = records
      .filter((value) => Object.hasOwn(value, name))
      .map((value) => value[name]);
    fields[name] = { optional: entries.length !== records.length, schema: infer(entries, name) };
  }

  return { kind: 'record', fields };
}

function typeText(schema: JsonSchema): string {
  switch (schema.kind) {
    case 'never':
    case 'number':
    case 'string':
    case 'boolean':
    case 'null':
      return schema.kind;
    case 'literal':
      return JSON.stringify(schema.value);
    case 'array':
      return `Array<${typeText(schema.element)}>`;
    case 'tuple':
      return `[${schema.elements.map(typeText).join(',')}]`;
    case 'union':
      return schema.alternatives.map(typeText).join('|');
    case 'record':
      return (
        '{' +
        Object.entries(schema.fields)
          .map(
            ([name, field]) =>
              `${JSON.stringify(name)}${field.optional ? '?' : ''}:${typeText(field.schema)}`,
          )
          .join(';\n') +
        '}'
      );
  }
}

function nameFor(file: string): string {
  return (
    file
      .replace(/\.json$/, '')
      .split('-')
      .map((word) => word[0].toUpperCase() + word.slice(1))
      .join('') + 'Fixture'
  );
}

const files = (await readdir(directory)).filter((name) => name.endsWith('.json')).sort();
const schemas: Record<string, JsonSchema> = {};
const declarations: string[] = [];

for (const file of files) {
  const value = parseJson(await readFile(new URL(file, directory), 'utf8'));
  const schema = infer([value], 'fixture');
  const name = nameFor(file);
  schemas[file] = schema;
  declarations.push(`export type ${name} = ${typeText(schema)};`);
}

const header =
  '// Generated from committed exact oracle structures; regenerate with scripts/generate-fixture-types.ts.\n// Numeric coefficients remain in the oracle JSON files with their recorded MIT provenance.\n';
const model =
  header +
  declarations.join('\n\n') +
  '\nexport interface OracleFixtureMap {\n' +
  files.map((file) => `${JSON.stringify(file)}:${nameFor(file)};`).join('\n') +
  '\n}\n';
function schemaDeclarations(schemas: Readonly<Record<string, JsonSchema>>): string {
  const names = new Map<string, string>();
  const declarations: string[] = [];
  function emit(schema: JsonSchema): string {
    const signature = JSON.stringify(schema);
    const previous = names.get(signature);
    if (previous !== undefined) {
      return previous;
    }
    let expression: string;
    switch (schema.kind) {
      case 'array':
        expression = "{kind:'array',element:" + emit(schema.element) + '}';
        break;
      case 'tuple':
        expression = "{kind:'tuple',elements:[" + schema.elements.map(emit).join(',') + ']}';
        break;
      case 'union':
        expression =
          "{kind:'union',alternatives:[" + schema.alternatives.map(emit).join(',') + ']}';
        break;
      case 'record':
        expression =
          "{kind:'record',fields:{" +
          Object.entries(schema.fields)
            .map(
              ([name, field]) =>
                JSON.stringify(name) +
                ':{optional:' +
                String(field.optional) +
                ',schema:' +
                emit(field.schema) +
                '}',
            )
            .join(',') +
          '}}';
        break;
      default:
        expression = JSON.stringify(schema);
    }
    const name = 'schema' + String(declarations.length);
    declarations.push('const ' + name + ': JsonSchema = ' + expression + ';');
    names.set(signature, name);
    return name;
  }
  const entries = Object.entries(schemas).map(
    ([name, schema]) => JSON.stringify(name) + ':' + emit(schema),
  );
  return (
    declarations.join('\n') +
    '\nexport const oracleFixtureSchemas: Readonly<Record<keyof OracleFixtureMap,JsonSchema>> = {' +
    entries.join(',\n') +
    '};\n'
  );
}

const schemaSource =
  header +
  "import type { JsonSchema } from './JsonSchema.ts';\nimport type { OracleFixtureMap } from './OracleFixtureTypes.ts';\n" +
  schemaDeclarations(schemas);

await writeFile(new URL('../test/fixtures/OracleFixtureTypes.ts', import.meta.url), model);
await writeFile(new URL('../test/fixtures/OracleFixtureSchemas.ts', import.meta.url), schemaSource);
console.log(`Generated exact structures for ${files.length} oracle fixtures`);
