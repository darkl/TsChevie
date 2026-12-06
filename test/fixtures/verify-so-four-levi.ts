import assert from 'node:assert/strict';
import type { FixtureAPI } from './FixtureAPI.ts';
import { readFixture } from './FixtureIO.ts';
import type { ComparisonCounts } from './FixtureTypes.ts';
import type { OracleFixtureMap } from './OracleFixtureTypes.ts';
import { forkRevision, forkUrl } from './verify.ts';
import { verifyNativeLeviCase as verifySO4LeviCase } from './verify-native-levi.ts';
export { verifySO4LeviCase };

type SO4LeviFixture = OracleFixtureMap['so-four-levi.json'];
export type SO4LeviCase = SO4LeviFixture['cases'][number] | SO4LeviFixture['controls'][number];

/** Pin full native maps, adjoint orientations and their actual coupled root data. */
export function verifySO4LeviInventory(fixture: SO4LeviFixture): void {
  assert.equal(fixture.schema, 'chevie-so-four-levi-v1');
  assert.equal(fixture.source.revision, forkRevision);
  assert.equal(fixture.source.url, forkUrl);
  assert.equal(fixture.source.license, 'MIT');
  assert.equal(fixture.polynomialSchema, 'chevie-exact-laurent-v1');
  assert.equal(fixture.cases.length, 140);
  assert.equal(fixture.controls.length, 24);
  assert.equal(new Set(fixture.cases.map((c) => c.variant)).size, 7);

  for (const c of [...fixture.cases, ...fixture.controls]) {
    assert.deepEqual(c.verifiedInduction, c.induction);
    assert.deepEqual(
      c.restriction,
      c.targetCharacters.map((_, j) => c.induction.map((r) => r[j])),
    );
    assert(c.induction.flat().every((p) => p.every(([e, , b]) => e === 0 && b === '0')));
    assert.deepEqual(
      c.leviRoots,
      c.leviSimpleRoots.map((i) => c.simpleRoots[i]),
    );
    assert.deepEqual(
      c.leviCoroots,
      c.leviSimpleRoots.map((i) => c.simpleCoroots[i]),
    );

    if (c.kind === 'harishChandra') {
      assert.deepEqual(
        c.principalSourceIndices,
        c.sourceCharacters.map((_, i) => i),
      );
      assert.deepEqual(
        c.principalTargetIndices,
        c.targetCharacters.map((_, i) => i),
      );
      assert.deepEqual(c.principalWeylInduction, c.induction);
    }
  }
}

/** Replay the complete oracle inventory through a source or freshly installed public package. */
export function verifySO4LeviFixtures(
  api: FixtureAPI,
): ComparisonCounts & { readonly cases: number } {
  const fixture = readFixture(
    'so-four-levi.json',
    new URL('./oracles/so-four-levi.json', import.meta.url),
  );
  verifySO4LeviInventory(fixture);
  const cases = [...fixture.cases, ...fixture.controls];
  const counts = { cases: cases.length, coefficients: 0, polynomials: 0 };

  for (const c of cases) {
    const result = verifySO4LeviCase(api, c);
    counts.coefficients += result.coefficients;
    counts.polynomials += result.polynomials;
  }

  return counts;
}
