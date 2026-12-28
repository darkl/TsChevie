// Extract the native E7 table, its sign-dual rule and Schur models from MIT Chevie.jl.
import assert from 'node:assert/strict';
import { writeFile, mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import { format, resolveConfig } from 'prettier';
import { LaurentPolynomial } from '../dist/algebra/LaurentPolynomial.js';
import { parseJson } from '../test/fixtures/JsonValues.ts';
import {
  heckeSourceRevision as revision,
  checkedHeckeSources,
  heckeLiteral,
  heckeIntegers as numbers,
  heckeIntegerRows as matrix,
  heckeStrings as strings,
  sourceCyclotomic as cyclotomic,
} from './oracles/HeckeLiteralSource.ts';

assert(
  process.argv.length === 4 && process.argv[2] === '--source',
  'Supply --source <pinned Chevie.jl checkout>',
);
const checkout = resolve(process.argv[3]);
const inputs = [
  ['src/tbl/weyle7.jl', 'e04ff1dd10ad294e59900b685ac8a1630122d8d026b895164ea12a537a5c4f4e'],
  ['src/tbl/util.jl', '9f0658c159ba60df52564f8c126633c0d35dcebf1e35de00090cfb202dd05256'],
  ['src/tbl/exceptio.jl', 'ca5c56abfac3bd6474c483a30c26eb6c248a0b0b966d7cfece4192e7583ad54b'],
] as const;
const [source] = await checkedHeckeSources(checkout, inputs);
const literal = (marker: string): string => heckeLiteral(source, marker);
const rowParameters = matrix(parseJson(literal('chevieset(:E7, :charparams,')));
const columnLabels = strings(parseJson(literal('chevieset(:E7,:classnames,')));
const rawWords = matrix(parseJson(literal('=>[7,6,5,4,3,2,1]),').replaceAll('Int[]', '[]')));
const classWords = rawWords.map((word) =>
  word.flatMap((s) => (s === 0 ? [6, 5, 4, 3, 2, 1, 0] : [s - 1])),
);
const classOrders = numbers(parseJson(literal(':orders =>')));
const classSizes = numbers(parseJson(literal(':classes =>')));
const schurModels = matrix(parseJson(literal('chevieset(:E7, :CycPolSchurElements,')));

/** Raw source coefficient vector in q, multiplied by v^rootValuation where v^2=q. */
interface Descriptor {
  readonly coefficients: readonly string[];
  readonly rootValuation: number;
}
const entries: Descriptor[] = [];
const encoded = literal('chevieset(:E7, :vpolheckeirreducibles,')
  .replace(
    /\(\s*(\[[\d,\s-]*\])\s*,\s*(-?\d+)\s*\)/g,
    (_all: string, c: string, v: string): string => {
      entries.push({ coefficients: numbers(parseJson(c)).map(String), rootValuation: Number(v) });
      return String(entries.length - 1);
    },
  )
  .replaceAll('nothing', 'null');
assert(/^[\d,\s[\]null]+$/.test(encoded), 'Unrecognized source tuple expression');
const encodedRows = parseJson(encoded);
assert(Array.isArray(encodedRows));
const nativeRows = encodedRows.map((row) => {
  if (row === null) {
    return null;
  }
  return numbers(row).map((i) => entries[i]);
});
assert.equal(nativeRows.length, 60);
assert.equal(nativeRows.filter((row) => row === null).length, 30);
assert(nativeRows.every((row) => row === null || row.length === 60));

/** Remove zero padding only after the native dual rule has been applied. */
function canonical(p: Descriptor): Descriptor {
  const c = p.coefficients.map(BigInt);
  const first = c.findIndex((value) => value !== 0n);
  if (first < 0) {
    return { coefficients: [], rootValuation: 0 };
  }
  let end = c.length;
  while (c[end - 1] === 0n) {
    end--;
  }
  return {
    coefficients: c.slice(first, end).map(String),
    rootValuation: p.rootValuation + 2 * first,
  };
}
const normalized = nativeRows.map((row, i) => {
  if (row !== null) {
    return row.map(canonical);
  }
  const previous = nativeRows[i - 1];
  assert(previous !== null && previous !== undefined);
  return previous.map((p, j) => {
    const length = classWords[j].length;
    const sign = length % 2 === 0 ? 1n : -1n;
    return canonical({
      coefficients: [...p.coefficients].reverse().map((c) => String(BigInt(c) * sign)),
      rootValuation: 2 * length + 2 - 2 * p.coefficients.length - p.rootValuation,
    });
  });
});
for (const vector of [
  rowParameters,
  columnLabels,
  classWords,
  classSizes,
  classOrders,
  schurModels,
]) {
  assert.equal(vector.length, 60);
}
assert.equal(
  classSizes.reduce((a, b) => a + b, 0),
  2903040,
);
for (const [i, row] of normalized.entries()) {
  assert.equal(rowParameters[i].length, 2);
  assert.equal(row[0].rootValuation, 0);
  assert.equal(row[0].coefficients[0], String(rowParameters[i][0]));
  row.forEach((p, j) => {
    assert(
      p.rootValuation >= 0 &&
        p.rootValuation + 2 * (p.coefficients.length - 1) <= 2 * classWords[j].length,
    );
    if (p.rootValuation % 2 !== 0) {
      assert(i === 58 || i === 59);
    }
  });
}
assert.equal(classWords[30].length, 63);
assert.equal(classWords[54].length, 7);
const rowLabels = rowParameters.map(([d, b]) => '\\phi_{' + d + ',' + b + '}');
const schurs = schurModels.map(([c, v, ...orders]) => {
  let polynomial = new LaurentPolynomial([BigInt(c)], v);
  for (const d of orders) {
    polynomial = polynomial.mul(cyclotomic(d));
  }
  return { coefficients: polynomial.coefficients.map(String), valuation: polynomial.valuation };
});
const fixture = {
  schema: 'chevie-hecke-e7-source-v1',
  source: {
    url: 'https://github.com/darkl/Chevie.jl',
    revision,
    license: 'MIT',
    method: 'literal-source-extraction',
    origin: 'Meinolf Geck, July 1992',
    sourceFiles: inputs.map(([path, sha256]) => ({ path, sha256 })),
  },
  family: 'E7',
  order: '2903040',
  rowParameters,
  rowLabels,
  columnLabels,
  rawWords,
  classWords,
  classOrders,
  classSizes,
  nativeRows,
  schurModels,
  schurs,
};
await writeFile(
  new URL('../test/fixtures/hecke-e7-source.json', import.meta.url),
  JSON.stringify(fixture, null, 2) + '\n',
);
const notice =
  '// Generated by scripts/generate-hecke-e7-data.ts from MIT Chevie.jl src/tbl/weyle7.jl.\n' +
  '// Character table: Meinolf Geck, July 1992; library: Meinolf Geck and Jean Michel.\n' +
  '// Copyright (C) 1994- The Chevie Team.\n' +
  '// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.\n' +
  '// Source revision: ' +
  revision +
  '.\n';
const destination = new URL('../src/hecke/characters/e7/', import.meta.url);
await mkdir(new URL('data/', destination), { recursive: true });
async function output(name: string, body: string): Promise<void> {
  const url = new URL(name, destination);
  await writeFile(
    url,
    await format(notice + body, { ...(await resolveConfig(url.pathname)), filepath: url.pathname }),
  );
}
await output(
  'E7CharacterData.ts',
  [
    "import type { HeckeE7CharacterParameter } from '../HeckeCharacterTypes.js';",
    'const parameters=' + JSON.stringify(rowParameters) + ' as const;',
    "export const e7CharacterParameters: readonly HeckeE7CharacterParameter[]=Object.freeze(parameters.map(([degree,bInvariant])=>Object.freeze({family:'E7' as const,kind:'character' as const,degree,bInvariant})));",
    'export const e7CharacterLabels=Object.freeze(' + JSON.stringify(rowLabels) + ');',
  ].join('\n'),
);
await output(
  'E7ClassData.ts',
  [
    "import type { HeckeE7ClassParameter } from '../HeckeCharacterTypes.js';",
    'export const e7ClassLabels=Object.freeze(' + JSON.stringify(columnLabels) + ');',
    'const orders=' + JSON.stringify(classOrders) + ' as const;',
    "export const e7ClassParameters:readonly HeckeE7ClassParameter[]=Object.freeze(e7ClassLabels.map((name,i)=>Object.freeze({family:'E7' as const,kind:'class' as const,name,order:orders[i]})));",
    'const words:readonly (readonly number[])[]=' + JSON.stringify(classWords) + ';',
    'export const e7ClassWords=Object.freeze(words.map(word=>Object.freeze(word)));',
    'export const e7ClassSizes=Object.freeze([' + classSizes.map((n) => n + 'n').join(',') + ']);',
  ].join('\n'),
);

type Trace = readonly [valuation: number, coefficients: readonly string[], rootPower?: 1];
const pool: Trace[] = [];
const positions = new Map<string, number>();
const indices = normalized.map((row) =>
  row.map((p) => {
    let trace: Trace = [Math.floor(p.rootValuation / 2), p.coefficients];
    if (p.rootValuation % 2 !== 0) {
      trace = [Math.floor(p.rootValuation / 2), p.coefficients, 1];
    }
    const key = JSON.stringify(trace);
    let index = positions.get(key);
    if (index === undefined) {
      index = pool.length;
      pool.push(trace);
      positions.set(key, index);
    }
    return index;
  }),
);
const chunkSize = 400;
const chunks = Math.ceil(pool.length / chunkSize);
for (let chunk = 0; chunk < chunks; chunk++) {
  const entries = pool.slice(chunkSize * chunk, chunkSize * (chunk + 1));
  const content =
    "import type { HeckeTracePolynomial } from '../../HomogeneousTraces.js';\n" +
    '// prettier-ignore\nconst polynomials: readonly HeckeTracePolynomial[] = [\n' +
    entries
      .map(
        ([v, c, root]) =>
          '[' + v + ',[' + c.map((n) => n + 'n').join(',') + ']' + (root === 1 ? ',1' : '') + '],',
      )
      .join('\n') +
    '\n];\nexport const traces' +
    chunk +
    ':readonly HeckeTracePolynomial[]=Object.freeze(polynomials.map(([v,c,r]):HeckeTracePolynomial=>{const coefficients=Object.freeze(c);if(r===1){return Object.freeze([v,coefficients,1] as const);}return Object.freeze([v,coefficients] as const);}));\n';
  await output('data/TraceBlock' + chunk + '.ts', content);
}
await output(
  'data/TracePolynomials.ts',
  "import type { HeckeTracePolynomial } from '../../HomogeneousTraces.js';\n" +
    Array.from(
      { length: chunks },
      (_, i) => 'import { traces' + i + " } from './TraceBlock" + i + ".js';",
    ).join('\n') +
    '\nexport const e7TracePolynomials:readonly HeckeTracePolynomial[]=Object.freeze([' +
    Array.from({ length: chunks }, (_, i) => '...traces' + i).join(',') +
    ']);\n' +
    '// prettier-ignore\nconst indices:readonly (readonly number[])[] = [\n' +
    indices.map((row, i) => '[' + row.join(',') + '], // ' + rowLabels[i]).join('\n') +
    '\n];\nexport const e7TraceIndices=Object.freeze(indices.map(row=>Object.freeze(row)));\n',
);
await output(
  'E7SchurData.ts',
  "import type { CyclotomicSchurModel } from '../CyclotomicSchur.js';\n" +
    'const models: readonly CyclotomicSchurModel[] = [\n' +
    schurModels
      .map(
        ([c, v, ...orders]) =>
          '{coefficient:' + c + 'n,valuation:' + v + ',orders:' + JSON.stringify(orders) + '},',
      )
      .join('\n') +
    '\n];\nexport const e7SchurModels=Object.freeze(models.map(m=>Object.freeze({...m,orders:Object.freeze(m.orders)})));\n' +
    'export const e7SchurFactors:Readonly<Record<number,readonly bigint[]>>=Object.freeze({\n' +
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
    '\n});\n',
);
console.log(
  'Extracted 3600 E7 traces (' +
    pool.length +
    ' distinct in ' +
    chunks +
    ' blocks) and 60 Schur models at ' +
    revision,
);
