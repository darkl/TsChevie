import type { OracleFixtureMap } from './OracleFixtureTypes.ts';
import type { FixtureAPI } from './FixtureAPI.ts';
import { readFixture } from './FixtureIO.ts';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { forkRevision, forkUrl } from './verify.ts';
import { verifyCharacterData } from './verify-unipotent-characters.ts';

export function bcCharacterCases() {
  const cases = [];
  for (const rank of [1, 2, 3, 4, 6, 7, 8]) {
    for (const family of ['pso', 'so', 'spin'] as const) {
      cases.push([family, [2 * rank + 1]]);
    }
    for (const family of ['sp', 'psp', 'csp'] as const) {
      cases.push([family, [2 * rank]]);
    }
  }
  return cases;
}

export function verifyBCCharacterInventory(fixture: OracleFixtureMap['unipotent-characters-bc.json']) {
  assert.equal(fixture.schema, 'chevie-unipotent-characters-bc-v1');
  assert.equal(fixture.source.revision, forkRevision);
  assert.equal(fixture.source.url, forkUrl);
  assert.equal(fixture.source.license, 'MIT');
  assert.equal(fixture.polynomialSchema, 'chevie-exact-laurent-v1');
  assert.deepEqual(fixture.coefficientBasis, ['1', 'zeta3']);
  assert.deepEqual(
    fixture.cases.map((c) => [c.family, c.parameters]),
    bcCharacterCases(),
  );
  for (const entry of fixture.cases) {
    assert.deepEqual(
      [...entry.sourceFamilyOrder].sort((a, b) => a[0] - b[0]),
      entry.families.map((f) => f.characterIndices),
      'Canonical block order must preserve every raw source family and member order',
    );
    const first = entry.families.map((f) => f.characterIndices[0]);
    assert.deepEqual(
      first,
      [...first].sort((a, b) => a - b),
    );
    assert.deepEqual(
      entry.sourceFamilyOrder.flat().sort((a, b) => a - b),
      entry.characters.map((_, i) => i),
    );
  }
}

export function verifyBCCharacterCase(api: FixtureAPI, entry: OracleFixtureMap['unipotent-characters-bc.json']['cases'][number]) {
  return verifyCharacterData(api, entry, api.rootdatum(entry.family, ...entry.parameters));
}

export function verifyBCCharacterFixtures(api: FixtureAPI) {
  const fixture = readFixture('unipotent-characters-bc.json', new URL('./oracles/unipotent-characters-bc.json', import.meta.url));
  verifyBCCharacterInventory(fixture);
  const counts = { cases: 0, characters: 0, polynomials: 0, coefficients: 0 };
  for (const entry of fixture.cases) {
    const c = verifyBCCharacterCase(api, entry);
    counts.cases++;
    for (const key of ['characters', 'polynomials', 'coefficients'] as const) {
      counts[key] += c[key];
    }
  }
  return counts;
}
