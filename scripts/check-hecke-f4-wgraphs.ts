// Compare the literal data without evaluating Julia code or requiring Julia packages.
import assert from 'node:assert/strict';
import { f4Graphs } from '../src/hecke/wgraphs/F4Data.ts';
import { parseJson } from '../test/fixtures/JsonValues.ts';
import { run } from './package-consumer.ts';

const checkout = process.argv[2];
if (!checkout) {
  throw new RangeError('Supply a Chevie.jl Git checkout containing the pinned revision');
}
const revision = 'a0a6890387c924be4e12cf6857c9ede87456be10';
const path = 'src/tbl/weylf4.jl';
const source = run('git', ['-C', checkout, 'show', revision + ':' + path]);
const start = 'chevieset(:F4, :WGraphs,';
const end = 'chevieset(:F4, :WGraph,';
const i = source.indexOf(start);
const j = source.indexOf(end, i);
assert(i >= 0 && j > i);
const body = source.slice(i + start.length, j).trim();
assert(body.endsWith(')'));
// These 25 entries use only nested integer arrays and integer dual references.
const literal = parseJson(body.slice(0, -1));
assert.deepEqual(f4Graphs, literal);
assert.equal(f4Graphs.length, 25);
assert.equal(f4Graphs.filter((item) => typeof item === 'number').length, 10);
console.log('Matched all 15 F4 graphs and 10 ordered dual references at', revision);
