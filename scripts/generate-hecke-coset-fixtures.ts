// Literal preferred 2E6 values, independently of the runtime opposition formula.
import assert from 'node:assert/strict';
import { readFile, writeFile } from 'node:fs/promises';
import {
  checkedHeckeSources,
  heckeSourceRevision,
  heckeLiteral,
  heckeIntegerRows,
  heckeIntegers,
  heckeStrings,
  heckePolynomialRows,
} from './oracles/HeckeLiteralSource.ts';
assert(
  process.argv[2] === '--source' && process.argv[3],
  'Supply --source <pinned checkout> [--check]',
);
const checking = process.argv[4] === '--check';
assert(process.argv.length === (checking ? 5 : 4));
const inputs = [
  ['src/tbl/weyl2e6.jl', '13dd673d2e1cef9a5049f88ce2038abfb9983e7c0b238dd507660d9f45caae13'],
  ['src/tbl/weyle6.jl', 'c8296e8aea6f67e6e3d0314f1fa5072eb3ac51c5ade9b08dfdaa09080626afab'],
] as const;
const [twisted, ordinary] = await checkedHeckeSources(process.argv[3], inputs);
function json(source: string, marker: string): unknown {
  const parsed: unknown = JSON.parse(heckeLiteral(source, marker).replaceAll('Int[]', '[]'));
  return parsed;
}
const normalized = heckePolynomialRows(twisted, ':vpolheckeirreducibles,');
const classWords = heckeIntegerRows(json(twisted, ':classwords=>')).map((w) => w.map((s) => s - 1));
const rowParameters = heckeIntegerRows(json(ordinary, 'chevieset(:E6, :charparams,'));
const columnLabels = heckeStrings(json(ordinary, 'chevieset(:E6, :classnames,'));
const aValues = heckeIntegers(json(twisted, 'res[:a]='));
assert(
  [normalized, classWords, rowParameters, columnLabels, aValues].every((a) => a.length === 25),
);
assert(normalized.every((row) => row.length === 25));
const fixture = {
  schema: 'chevie-hecke-coset-2e6-v1',
  source: {
    revision: heckeSourceRevision,
    url: 'https://github.com/darkl/Chevie.jl',
    license: 'MIT',
    notice:
      'Copyright (C) 1994-2001 The Chevie Team; Frank Luebeck and Jean Michel; copyright (c) 2025 Jean Michel and contributors. See LICENSES/Chevie.jl.txt.',
    method: 'literal-source-extraction',
    sourceFiles: inputs.map(([path, sha256]) => ({ path, sha256 })),
  },
  classWords,
  rowParameters,
  columnLabels,
  aValues,
  normalized,
};
const output = JSON.stringify(fixture, null, 2) + '\n',
  url = new URL('../test/fixtures/hecke-coset-e6-source.json', import.meta.url);
if (checking) {
  assert.equal(await readFile(url, 'utf8'), output);
} else {
  await writeFile(url, output);
}
console.log(
  'Preferred 2E6 source fixture: 625 exact v-polynomials, native axes and source hashes verified',
);
