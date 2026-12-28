import { readFileSync } from 'node:fs';
import { isJsonValue } from './JsonValues.ts';
import { matchesJsonSchema, type JsonSchema } from './JsonSchema.ts';

/** Literal Pol coefficients, in increasing exponent order. */
export interface E6ReferencePolynomial {
  readonly coefficients: readonly string[];
  readonly valuation: number;
}

/** Pinned literal-source oracle, independent of the runtime pool and evaluator. */
export interface E6HeckeReference {
  readonly schema: 'chevie-hecke-e6-source-v1';
  readonly source: {
    readonly revision: string;
    readonly url: string;
    readonly license: string;
    readonly method: string;
    readonly origin: string;
    readonly sourceFiles: readonly { readonly path: string; readonly sha256: string }[];
  };
  readonly family: 'E6';
  readonly order: string;
  readonly rowParameters: readonly (readonly number[])[];
  readonly rowLabels: readonly string[];
  readonly columnLabels: readonly string[];
  readonly classWords: readonly (readonly number[])[];
  readonly classOrders: readonly number[];
  readonly classSizes: readonly number[];
  readonly normalized: readonly (readonly E6ReferencePolynomial[])[];
  readonly schurModels: readonly (readonly number[])[];
  readonly schurs: readonly E6ReferencePolynomial[];
}

const string: JsonSchema = { kind: 'string' };
const number: JsonSchema = { kind: 'number' };
const list = (element: JsonSchema): JsonSchema => ({ kind: 'array', element });
const record = (fields: Readonly<Record<string, JsonSchema>>): JsonSchema => ({
  kind: 'record',
  fields: Object.fromEntries(
    Object.entries(fields).map(([name, schema]) => [name, { optional: false, schema }]),
  ),
});
const polynomial = record({ coefficients: list(string), valuation: number });
const schema = record({
  schema: { kind: 'literal', value: 'chevie-hecke-e6-source-v1' },
  source: record({
    revision: string,
    url: string,
    license: string,
    method: string,
    origin: string,
    sourceFiles: list(record({ path: string, sha256: string })),
  }),
  family: { kind: 'literal', value: 'E6' },
  order: string,
  rowParameters: list(list(number)),
  rowLabels: list(string),
  columnLabels: list(string),
  classWords: list(list(number)),
  classOrders: list(number),
  classSizes: list(number),
  normalized: list(list(polynomial)),
  schurModels: list(list(number)),
  schurs: list(polynomial),
});

function isE6HeckeReference(input: unknown): input is E6HeckeReference {
  return isJsonValue(input) && matchesJsonSchema(schema, input);
}

/** Validate the entire committed shape before exposing the table to tests. */
export function e6HeckeReference(): E6HeckeReference {
  const input: unknown = JSON.parse(
    readFileSync(new URL('./hecke-e6-source.json', import.meta.url), 'utf8'),
  );
  if (!isE6HeckeReference(input)) {
    throw new TypeError('Invalid E6 Hecke source fixture');
  }
  return input;
}
