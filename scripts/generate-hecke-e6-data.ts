// Extract the literal MIT Chevie.jl E6 tables without executing Julia expressions.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import { format, resolveConfig } from 'prettier';
import { LaurentPolynomial, q } from '../dist/algebra/LaurentPolynomial.js';
import { parseJson } from '../test/fixtures/JsonValues.ts';

const revision = 'a0a6890387c924be4e12cf6857c9ede87456be10';
assert(
  process.argv.length === 4 && process.argv[2] === '--source',
  'Supply --source <pinned Chevie.jl checkout>',
);
const checkout = resolve(process.argv[3]);
assert.equal(
  execFileSync('git', ['-C', checkout, 'rev-parse', 'HEAD'], { encoding: 'utf8' }).trim(),
  revision,
);
const inputs = [
  ['src/tbl/weyle6.jl', 'c8296e8aea6f67e6e3d0314f1fa5072eb3ac51c5ade9b08dfdaa09080626afab'],
  ['src/tbl/util.jl', '9f0658c159ba60df52564f8c126633c0d35dcebf1e35de00090cfb202dd05256'],
  ['src/tbl/exceptio.jl', 'ca5c56abfac3bd6474c483a30c26eb6c248a0b0b966d7cfece4192e7583ad54b'],
] as const;
const contents = await Promise.all(
  inputs.map(async ([path, digest]) => {
    const bytes = await readFile(resolve(checkout, path));
    assert.equal(createHash('sha256').update(bytes).digest('hex'), digest, path);
    return bytes.toString('utf8');
  }),
);
const source = contents[0];

/** Read a balanced literal array, including brackets inside Pol calls. */
function literal(marker: string): string {
  const position = source.indexOf(marker);
  assert(position >= 0, marker);
  const start = source.indexOf('[', position + marker.length);
  assert(start >= 0);
  let depth = 0;
  for (let i = start; i < source.length; i++) {
    if (source[i] === '[') {
      depth++;
    } else if (source[i] === ']') {
      depth--;
      if (depth === 0) {
        return source.slice(start, i + 1);
      }
    }
  }
  throw new Error('Unterminated array after ' + marker);
}
function numbers(input: unknown): number[] {
  assert(Array.isArray(input));
  assert(input.every((x: unknown) => typeof x === 'number' && Number.isSafeInteger(x)));
  return input;
}
function matrix(input: unknown): number[][] {
  assert(Array.isArray(input));
  return input.map(numbers);
}
function strings(input: unknown): string[] {
  assert(Array.isArray(input));
  assert(input.every((x: unknown) => typeof x === 'string'));
  return input;
}
const rowParameters = matrix(parseJson(literal('chevieset(:E6, :charparams,')));
const columnLabels = strings(parseJson(literal('chevieset(:E6, :classnames,')));
const classWords = matrix(parseJson(literal(':classwords =>').replaceAll('Int[]', '[]'))).map((w) =>
  w.map((s) => s - 1),
);
const classOrders = numbers(parseJson(literal(':orders=>')));
const classSizes = numbers(parseJson(literal(':classes=>')));
const schurModels = matrix(parseJson(literal('chevieset(:E6, :CycPolSchurElements,')));
interface PolynomialDescriptor {
  readonly coefficients: readonly string[];
  readonly valuation: number;
}
const descriptors: PolynomialDescriptor[] = [];
const tableIndices = literal('Vector{Pol{Int64}}').replace(
  /Pol\(\s*(?:\[([\d,\s-]*)\]\s*(?:,\s*(-?\d+))?)?\s*\)/g,
  (_whole: string, text: string | undefined, shift: string | undefined): string => {
    // Pol() is the indeterminate q in Chevie's polynomial library.
    // Pol([0]) is the zero polynomial.
    const c = text === undefined ? [0, 1] : numbers(parseJson('[' + text + ']'));
    const p = new LaurentPolynomial(c.map(BigInt), Number(shift ?? 0));
    descriptors.push({ coefficients: p.coefficients.map(String), valuation: p.valuation });
    return String(descriptors.length - 1);
  },
);
assert(/^[\d,\s[\]]+$/.test(tableIndices), 'Unrecognized expression in polynomial matrix');
const normalized = matrix(parseJson(tableIndices)).map((row) => row.map((i) => descriptors[i]));
assert.equal(normalized.length, 25);
assert.equal(descriptors.length, 625);
assert(normalized.every((row) => row.length === 25));
for (const v of [rowParameters, columnLabels, classWords, classSizes, classOrders, schurModels]) {
  assert.equal(v.length, 25);
}
for (const [i, row] of normalized.entries()) {
  assert.equal(rowParameters[i].length, 2);
  assert.equal(BigInt(row[0].coefficients[0]), BigInt(rowParameters[i][0]));
  row.forEach((p, j) => {
    assert(p.valuation >= 0);
    assert(p.valuation + p.coefficients.length - 1 <= classWords[j].length);
  });
}
assert.equal(
  classSizes.reduce((sum, x) => sum + x, 0),
  51840,
);
const rowLabels = rowParameters.map(([d, b]) => '\\phi_{' + d + ',' + b + '}');
const cyclotomics = new Map<number, LaurentPolynomial>();
/** Determine each factor by integer division in x^d-1=product of Phi_j(x). */
function cyclotomic(d: number): LaurentPolynomial {
  const previous = cyclotomics.get(d);
  if (previous !== undefined) {
    return previous;
  }
  let value = q.pow(d).sub(1);
  for (let j = 1; j < d; j++) {
    if (d % j === 0) {
      value = value.divExact(cyclotomic(j));
    }
  }
  cyclotomics.set(d, value);
  return value;
}
const schurs = schurModels.map(([c, v, ...orders]) => {
  let polynomial = new LaurentPolynomial([BigInt(c)], v);
  for (const d of orders) {
    polynomial = polynomial.mul(cyclotomic(d));
  }
  return { coefficients: polynomial.coefficients.map(String), valuation: polynomial.valuation };
});
const fixture = {
  schema: 'chevie-hecke-e6-source-v1',
  source: {
    url: 'https://github.com/darkl/Chevie.jl',
    revision,
    license: 'MIT',
    method: 'literal-source-extraction',
    origin: 'Meinolf Geck, April 1992',
    sourceFiles: inputs.map(([path, sha256]) => ({ path, sha256 })),
  },
  family: 'E6',
  order: '51840',
  rowParameters,
  rowLabels,
  columnLabels,
  classWords,
  classOrders,
  classSizes,
  normalized,
  schurModels,
  schurs,
};
await writeFile(
  new URL('../test/fixtures/hecke-e6-source.json', import.meta.url),
  JSON.stringify(fixture, null, 2) + '\n',
);
const notice =
  '// Generated by scripts/generate-hecke-e6-data.ts from MIT Chevie.jl src/tbl/weyle6.jl.\n' +
  '// Character table: Meinolf Geck, April 1992; library: Meinolf Geck and Jean Michel.\n' +
  '// Copyright (C) 1994-2001 The Chevie Team.\n' +
  '// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.\n' +
  '// Source revision: ' +
  revision +
  '.\n';
const data =
  notice +
  [
    "import type { HeckeE6CharacterParameter, HeckeE6ClassParameter } from '../HeckeCharacterTypes.js';",
    'const parameters = ' + JSON.stringify(rowParameters) + ' as const;',
    "export const e6CharacterParameters: readonly HeckeE6CharacterParameter[] = Object.freeze(parameters.map(([degree,bInvariant]) => Object.freeze({family:'E6' as const,kind:'character' as const,degree,bInvariant})));",
    'export const e6CharacterLabels = Object.freeze(' + JSON.stringify(rowLabels) + ');',
    'export const e6ClassLabels = Object.freeze(' + JSON.stringify(columnLabels) + ');',
    'const orders = ' + JSON.stringify(classOrders) + ' as const;',
    "export const e6ClassParameters: readonly HeckeE6ClassParameter[] = Object.freeze(e6ClassLabels.map((name,i)=>Object.freeze({family:'E6' as const,kind:'class' as const,name,order:orders[i]})));",
    'const words: readonly (readonly number[])[] = ' + JSON.stringify(classWords) + ';',
    'export const e6ClassWords = Object.freeze(words.map((word)=>Object.freeze(word)));',
    'export const e6ClassSizes = Object.freeze([' +
      classSizes.map((n) => n + 'n').join(',') +
      ']);',
  ].join('\n');
const pool: PolynomialDescriptor[] = [];
const positions = new Map<string, number>();
const indices = normalized.map((row) =>
  row.map((p) => {
    const key = JSON.stringify(p);
    let index = positions.get(key);
    if (index === undefined) {
      index = pool.length;
      pool.push(p);
      positions.set(key, index);
    }
    return index;
  }),
);
const polynomials =
  notice +
  '/** Increasing coefficients and initial power of the normalized parameter q. */\n' +
  'export type E6TracePolynomial = readonly [valuation: number, coefficients: readonly bigint[]];\n' +
  '// prettier-ignore\nconst polynomials: readonly E6TracePolynomial[] = [\n' +
  pool
    .map((p) => '[' + p.valuation + ',[' + p.coefficients.map((n) => n + 'n').join(',') + ']],')
    .map((line, i) => line + (i % 2 === 0 ? ' ' : '\n'))
    .join('') +
  '\n];\nexport const e6TracePolynomials: readonly E6TracePolynomial[] = Object.freeze(polynomials.map(([v,c])=>Object.freeze([v,Object.freeze(c)] as const)));\n' +
  '// prettier-ignore\nconst indices: readonly (readonly number[])[] = [\n' +
  indices.map((row, i) => '[' + row.join(',') + '], // ' + rowLabels[i]).join('\n') +
  '\n];\nexport const e6TraceIndices = Object.freeze(indices.map((row)=>Object.freeze(row)));\n';
const schurData =
  notice +
  '/** Standard-trace scalar, initial q-power and cyclotomic factor orders. */\n' +
  'export interface E6SchurModel { readonly coefficient: bigint; readonly valuation: number; readonly orders: readonly number[]; }\n' +
  'const models: readonly E6SchurModel[] = [\n' +
  schurModels
    .map(
      ([c, v, ...orders]) =>
        '{coefficient:' + c + 'n,valuation:' + v + ',orders:' + JSON.stringify(orders) + '},',
    )
    .join('\n') +
  '\n];\nexport const e6SchurModels = Object.freeze(models.map((m)=>Object.freeze({...m,orders:Object.freeze(m.orders)})));\n' +
  '/** Increasing coefficients of the cyclotomic factors occurring in these models. */\n' +
  'export const e6SchurFactors: Readonly<Record<number, readonly bigint[]>> = Object.freeze({\n' +
  [...new Set(schurModels.flatMap((m) => m.slice(2)))]
    .sort((a, b) => a - b)
    .map(
      (d) =>
        d +
        ':Object.freeze([' +
        cyclotomic(d)
          .coefficients.map((n) => n + 'n')
          .join(',') +
        ']),',
    )
    .join('\n') +
  '\n});\n';
const destination = new URL('../src/hecke/characters/e6/', import.meta.url);
await mkdir(destination, { recursive: true });
for (const [name, content] of [
  ['E6CharacterData.ts', data],
  ['E6TracePolynomials.ts', polynomials],
  ['E6SchurData.ts', schurData],
]) {
  const url = new URL(name, destination);
  await writeFile(
    url,
    await format(content, { ...(await resolveConfig(url.pathname)), filepath: url.pathname }),
  );
}
console.log(
  'Extracted 625 E6 traces (' +
    pool.length +
    ' distinct polynomials) and 25 Schur models at ' +
    revision,
);
