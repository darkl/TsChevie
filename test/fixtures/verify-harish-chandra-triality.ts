import type { OracleFixtureMap } from './OracleFixtureTypes.ts';
import type { FixtureAPI } from './FixtureAPI.ts';
import { readFixture } from './FixtureIO.ts';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { verifyLeviData } from './verify-levi-data.ts';
import { forkRevision, forkUrl } from './verify.ts';

export function verifyTrialityHCInventory(fixture: OracleFixtureMap['harish-chandra-triality.json']) {
  assert.equal(fixture.schema, 'chevie-harish-chandra-triality-v1');
  assert.equal(fixture.source.revision, forkRevision);
  assert.equal(fixture.source.url, forkUrl);
  assert.equal(fixture.source.license, 'MIT');
  assert.equal(fixture.polynomialSchema, 'chevie-exact-laurent-v1');
  assert.equal(fixture.cases.length, 48);
  for (const family of ['3D4', '3D4sc', '3gpin8'] as const) {
    for (const orientation of [0, 1]) {
      assert.equal(
        fixture.cases.filter((c) => c.family === family && c.orientation === orientation).length,
        8,
      );
    }
  }

  for (const c of fixture.cases) {
    assert.deepEqual(c.nativePrincipalIndices, [0, 1, 4, 5, 6, 2]);
  }
}

export function verifyTrialityHCCase(api: FixtureAPI, c: OracleFixtureMap['harish-chandra-triality.json']['cases'][number]) {
  const group = new api.RootDatum(c.simpleRoots, c.simpleCoroots, { rank: c.rank });
  const input = new api.RootDatumCoset(group, c.F);
  const table = api.harishChandraInduction(input, c.leviSimpleRoots);
  const restriction = api.harishChandraRestriction(input, c.leviSimpleRoots);
  return verifyLeviData(api, c, {
    group,
    input,
    table,
    restriction,
    index: table.parabolicIndex,
    expectedIndex: c.parabolicIndex,
  });
}

export function verifyTrialityHCFixtures(api: FixtureAPI) {
  const fixture = readFixture('harish-chandra-triality.json', new URL('./oracles/harish-chandra-triality.json', import.meta.url));
  verifyTrialityHCInventory(fixture);
  const counts = { cases: 0, coefficients: 0, polynomials: 0 };
  for (const c of fixture.cases) {
    const r = verifyTrialityHCCase(api, c);
    counts.cases++;
    counts.coefficients += r.coefficients;
    counts.polynomials += r.polynomials;
  }
  return counts;
}
