import type { OracleFixtureMap } from './OracleFixtureTypes.ts';
import type { FixtureAPI } from './FixtureAPI.ts';
import { readFixture } from './FixtureIO.ts';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { forkRevision, forkUrl } from './verify.ts';
import { verifyLeviData } from './verify-levi-data.ts';

export function verifyTwistedDHCInventory(fixture: OracleFixtureMap['harish-chandra-twisted-d.json']) {
  assert.equal(fixture.schema, 'chevie-harish-chandra-twisted-d-v1');
  assert.equal(fixture.source.revision, forkRevision);
  assert.equal(fixture.source.url, forkUrl);
  assert.equal(fixture.source.license, 'MIT');
  assert.equal(fixture.polynomialSchema, 'chevie-exact-laurent-v1');
  assert.equal(fixture.cases.length, 116);
  assert(fixture.cases.some((c) => c.parameters[0] === 20 && c.classicalRank === 9));
  assert(fixture.cases.some((c) => c.family === 'halfspin-' && c.orientation === 1));
  assert(fixture.cases.some((c) => c.permutation !== null));
}

export function verifyTwistedDHCCase(api: FixtureAPI, c: OracleFixtureMap['harish-chandra-twisted-d.json']['cases'][number]) {
  const group = new api.RootDatum(c.simpleRoots, c.simpleCoroots, { rank: c.rank });
  const input = new api.RootDatumCoset(group, c.F);
  const table = api.harishChandraInduction(input, c.leviSimpleRoots);
  const restriction = api.harishChandraRestriction(input, c.leviSimpleRoots);
  assert.equal(table.classicalRank, c.classicalRank);
  assert.deepEqual(table.classicalRoots, c.classicalRoots);
  assert.equal(table.forkOrientation, undefined);
  assert.equal(table.factors, undefined);
  assert.deepEqual(api.unipotentCharacters(input).harishChandraSeries, c.groupHCSeries);
  return verifyLeviData(api, c, {
    group,
    input,
    table,
    restriction,
    index: table.parabolicIndex,
    expectedIndex: c.parabolicIndex,
  });
}

export function verifyTwistedDHCFixtures(api: FixtureAPI) {
  const fixture = readFixture('harish-chandra-twisted-d.json', new URL('./oracles/harish-chandra-twisted-d.json', import.meta.url));
  verifyTwistedDHCInventory(fixture);
  const counts = { cases: 0, coefficients: 0, polynomials: 0 };

  for (const c of fixture.cases) {
    const result = verifyTwistedDHCCase(api, c);
    counts.cases++;
    counts.coefficients += result.coefficients;
    counts.polynomials += result.polynomials;
  }

  return counts;
}
