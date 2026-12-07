import assert from 'node:assert/strict';
import type { FixtureAPI } from './FixtureAPI.ts';
import type { OracleFixtureMap } from './OracleFixtureTypes.ts';
import { readFixture } from './FixtureIO.ts';
import { forkRevision, forkUrl } from './verify.ts';

export type SubspetsFixture = OracleFixtureMap['subspets.json'];
export type SubspetsCase = SubspetsFixture['cases'][number];

/** Read native embedded-root and full-lattice reflection-subcoset matrices. */
export function subspetsFixture(): SubspetsFixture {
  return readFixture('subspets.json', new URL('./oracles/subspets.json', import.meta.url));
}

/** Compare complete paired roots, inclusion indices and normalized/raw ambient actions. */
export function verifySubspetsCase(api: FixtureAPI, c: SubspetsCase): void {
  const W = new api.RootDatum(c.ambientSimpleRoots, c.ambientSimpleCoroots, { rank: c.rank });
  assert.deepEqual(W.roots, c.ambientRoots, `${c.name}: ambient root order`);
  assert.deepEqual(W.coroots, c.ambientCoroots, `${c.name}: ambient coroot order`);
  const parent = api.spets(W, c.ambientF);
  const result = api.subspets(parent, c.generatingRoots, c.twistWord);
  verifyEmbeddedSubcoset(api, result, parent, c);
}

/** Compare an existing public subcoset to the complete native embedding and matrix record. */
export function verifyEmbeddedSubcoset(
  api: FixtureAPI,
  result: InstanceType<FixtureAPI['RootDatumSubcoset']>,
  parent: InstanceType<FixtureAPI['RootDatumCoset']>,
  c: SubspetsCase,
): void {
  const W = parent.W;
  assert(result instanceof api.RootDatumCoset);
  assert.equal(result.parent, parent);
  assert.equal(result.W.rank, c.rank);
  assert.deepEqual(result.generatingRoots, c.generatingRoots);
  assert.deepEqual(result.twistWord, c.twistWord);
  assert.deepEqual(result.simpleRootIndices, c.simpleRootIndices, `${c.name}: simple inclusion`);
  assert.deepEqual(result.rootInclusion, c.rootInclusion, `${c.name}: full inclusion`);
  assert.deepEqual(result.W.simpleroots, c.simpleRoots, `${c.name}: simple roots`);
  assert.deepEqual(result.W.simplecoroots, c.simpleCoroots, `${c.name}: simple coroots`);
  assert.deepEqual(result.W.cartan, c.cartan);
  assert.deepEqual(result.W.roots, c.roots, `${c.name}: roots`);
  assert.deepEqual(result.W.coroots, c.coroots, `${c.name}: coroots`);
  assert.deepEqual(result.inputF, c.inputF, `${c.name}: raw wF`);
  assert.deepEqual(result.F, c.F, `${c.name}: normalized wF`);
  assert.deepEqual(result.phi, c.phi, `${c.name}: root permutation`);

  for (const [i, ambient] of result.rootInclusion.entries()) {
    assert.deepEqual(result.W.roots[i], W.roots[ambient]);
    assert.deepEqual(result.W.coroots[i], W.coroots[ambient]);
    assert.equal(result.phi[result.frobeniusRoot(i)], i);
  }
}

/** Run all stored native comparisons through either source or installed public exports. */
export function verifySubspetsFixtures(api: FixtureAPI): void {
  const fixture = subspetsFixture();
  assert.equal(fixture.source.revision, forkRevision);
  assert.equal(fixture.source.url, forkUrl);
  assert.equal(fixture.source.license, 'MIT');
  assert.equal(fixture.schema, 'chevie-subspets-v1');
  assert.equal(fixture.cases.length, 13);
  assert.deepEqual(
    fixture.sourceFiles.map((f) => f.path),
    ['src/Cosets.jl', 'src/Weyl.jl', 'src/CoxGroups.jl', 'src/PermRoot.jl', 'src/Rootdata.jl'],
  );
  assert(fixture.sourceFiles.every((f) => /^[0-9a-f]{64}$/.test(f.sha256)));
  assert.equal(api.reflection_subcoset, api.subspets);

  for (const c of fixture.cases) {
    verifySubspetsCase(api, c);
  }
}
