// Compare the literal data without evaluating Julia code or requiring Julia packages.
import assert from 'node:assert/strict';
import { e6Graph } from '../src/hecke/wgraphs/E6Data.ts';
import { f4Graphs } from '../src/hecke/wgraphs/F4Data.ts';
import { parseJson } from '../test/fixtures/JsonValues.ts';
import { run } from './package-consumer.ts';

const checkout = process.argv[2];
if (!checkout) {
  throw new RangeError('Supply a Chevie.jl Git checkout containing the pinned revision');
}
const revision = 'a0a6890387c924be4e12cf6857c9ede87456be10';
for (const family of ['F4', 'E6']) {
  const path = 'src/tbl/weyl' + family.toLowerCase() + '.jl';
  const source = run('git', ['-C', checkout, 'show', revision + ':' + path]);
  const start = 'chevieset(:' + family + ', :WGraphs,';
  const end = 'chevieset(:' + family + ', :WGraph,';
  const i = source.indexOf(start);
  const j = source.indexOf(end, i);
  assert(i >= 0 && j > i);
  const body = source.slice(i + start.length, j).trim();
  assert(body.endsWith(')'));
  // The two pinned catalogs contain only nested integer arrays and dual references.
  const literal = parseJson(body.slice(0, -1));
  const actual = family === 'F4' ? f4Graphs : Array.from({ length: 25 }, (_, row) => e6Graph(row));
  assert.deepEqual(actual, literal);
  assert.equal(actual.length, 25);
  assert.equal(actual.filter((item) => typeof item === 'number').length, 10);
  console.log('Matched all 15 ' + family + ' graphs and 10 ordered dual references at', revision);
}
