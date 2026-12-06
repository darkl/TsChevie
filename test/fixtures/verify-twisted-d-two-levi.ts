import assert from 'node:assert/strict';
import type { FixtureAPI } from './FixtureAPI.ts';
import { readFixture } from './FixtureIO.ts';
import type { ComparisonCounts } from './FixtureTypes.ts';
import type { OracleFixtureMap } from './OracleFixtureTypes.ts';
import { verifyNativeLeviCase } from './verify-native-levi.ts';
import { forkRevision, forkUrl } from './verify.ts';

type TwistedD2LeviFixture = OracleFixtureMap['twisted-d-two-levi.json'];
export { verifyNativeLeviCase as verifyTwistedD2LeviCase };

/** Pin all rational forms, native adjoints and the complete single-root rejection boundary. */
export function verifyTwistedD2LeviInventory(fixture: TwistedD2LeviFixture): void {
  assert.equal(fixture.schema, 'chevie-twisted-d-two-levi-v1');
  assert.equal(fixture.source.revision, forkRevision);
  assert.equal(fixture.source.url, forkUrl);
  assert.equal(fixture.source.license, 'MIT');
  assert.equal(fixture.polynomialSchema, 'chevie-exact-laurent-v1');
  assert.equal(fixture.characteristicScope, 'odd');
  assert.equal(fixture.cases.length, 300);
  assert.equal(fixture.rejections.length, 300);
  assert.equal(new Set(fixture.cases.map((c) => c.family)).size, 7);
  assert.equal(new Set(fixture.cases.map((c) => c.family + ':' + c.variant)).size, 30);

  for (const c of fixture.cases) {
    assert(c.coset);
    assert(c.leviSimpleRoots.length === 0 || c.leviSimpleRoots.length === 2);
    assert.deepEqual(c.verifiedInduction, c.induction);
    assert.equal(c.principalWeylInduction, null);
    assert.deepEqual(
      c.restriction,
      c.targetCharacters.map((_, j) => c.induction.map((row) => row[j])),
    );
    assert.deepEqual(
      c.targetCharacters.map((r) => r.name),
      ['11', '2'],
    );
    assert.deepEqual(
      c.targetCharacters.map((r) => r.degree),
      [[[2, '1', '0']], [[0, '1', '0']]],
    );
  }

  for (const c of fixture.rejections) {
    assert.equal(c.leviSimpleRoots.length, 1);
    assert.equal(c.nativeError, 'w*WF.phi does not normalize subsystem');
  }
}

/** Check native nonnormalizing root subsets through both public adjoint directions. */
export function verifyTwistedD2LeviRejection(
  api: FixtureAPI,
  c: TwistedD2LeviFixture['rejections'][number],
): void {
  const group = new api.RootDatum(c.simpleRoots, c.simpleCoroots, { rank: c.rank });
  const input = new api.RootDatumCoset(group, c.F);

  if (c.kind === 'harishChandra') {
    assert.throws(
      () => api.harishChandraInduction(input, c.leviSimpleRoots),
      /Frobenius-stable|normalize/,
    );
    assert.throws(
      () => api.harishChandraRestriction(input, c.leviSimpleRoots),
      /Frobenius-stable|normalize/,
    );
  } else {
    assert.throws(() => api.lusztigInduction(input, c.leviSimpleRoots, c.twistWord), /normalize/);
    assert.throws(() => api.lusztigRestriction(input, c.leviSimpleRoots, c.twistWord), /normalize/);
  }
}

/** Replay every committed exact map and rejection against source or installed public exports. */
export function verifyTwistedD2LeviFixtures(
  api: FixtureAPI,
): ComparisonCounts & { readonly cases: number; readonly rejections: number } {
  const fixture = readFixture(
    'twisted-d-two-levi.json',
    new URL('./oracles/twisted-d-two-levi.json', import.meta.url),
  );
  verifyTwistedD2LeviInventory(fixture);
  const counts = {
    cases: fixture.cases.length,
    rejections: fixture.rejections.length,
    coefficients: 0,
    polynomials: 0,
  };

  for (const c of fixture.cases) {
    const result = verifyNativeLeviCase(api, c);
    counts.coefficients += result.coefficients;
    counts.polynomials += result.polynomials;
  }

  for (const c of fixture.rejections) {
    verifyTwistedD2LeviRejection(api, c);
  }

  return counts;
}
