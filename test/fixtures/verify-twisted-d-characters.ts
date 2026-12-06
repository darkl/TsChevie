import type { OracleFixtureMap } from './OracleFixtureTypes.ts';
import type { FixtureAPI } from './FixtureAPI.ts';
import { readFixture } from './FixtureIO.ts';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { forkRevision, forkUrl } from './verify.ts';
import { verifyCharacterData } from './verify-unipotent-characters.ts';

export function twistedDCharacterCases() {
  const cases = [];
  for (const rank of [4, 5, 6, 7, 8, 9]) {
    for (const family of ['pso-', 'so-', 'spin-', 'cso-', 'gpin-', 'gspin-', 'spin-torus-'] as const) {
      cases.push([family, [2 * rank], 'standard', 0]);
    }
  }
  for (const n of [8, 12]) {
    cases.push(['gspin-inverse-', [n], 'standard', 0]);
  }
  for (const family of ['pso-', 'spin-'] as const) {
    for (const variant of ['swap03', 'swap13'] as const) {
      cases.push([family, [8], variant, 0]);
    }
  }
  for (const orientation of [0, 1]) {
    cases.push(['halfspin-', [8], 'preserving', orientation]);
  }
  return cases;
}

export function twistedDCharacterInput(api: FixtureAPI, entry: OracleFixtureMap['unipotent-characters-twisted-d.json']['cases'][number]) {
  const n = entry.parameters[0];
  let group;
  if (entry.family === 'halfspin-') {
    group = api.rootdatum('halfspin', n);
    if (entry.orientation === 1) {
      const indices = [1, 0, 2, 3];
      group = new api.RootDatum(
        indices.map((i) => group.simpleroots[i]),
        indices.map((i) => group.simplecoroots[i]),
      );
    }
  } else if (entry.family === 'gspin-') {
    return api.rootdatum('gspin-', n);
  } else if (entry.family === 'gspin-inverse-') {
    group = api.rootdatum('cso', n).dual();
  } else if (entry.family === 'cso-') {
    group = api.rootdatum('cso', n);
  } else if (entry.family === 'spin-torus-') {
    group = api.rootdatum('spin', n).product(api.torus(1));
  } else if (entry.variant !== 'standard') {
    group = api.rootdatum(entry.family.slice(0, -1), n);
  } else {
    return api.rootdatum(entry.family, n);
  }
  if (
    entry.family === 'gspin-inverse-' ||
    entry.family === 'spin-torus-' ||
    entry.family === 'cso-'
  ) {
    return api.spets(group, entry.F);
  }
  return api.spets(group, entry.simplePermutation);
}

export function verifyTwistedDCharacterInventory(fixture: OracleFixtureMap['unipotent-characters-twisted-d.json']) {
  assert.equal(fixture.schema, 'chevie-unipotent-characters-twisted-d-v1');
  assert.equal(fixture.status, 'parity');
  assert.equal(fixture.source.revision, forkRevision);
  assert.equal(fixture.source.url, forkUrl);
  assert.equal(fixture.source.license, 'MIT');
  assert.equal(fixture.polynomialSchema, 'chevie-exact-laurent-v1');
  assert.deepEqual(fixture.coefficientBasis, ['1', 'zeta3']);
  assert.deepEqual(
    fixture.cases.map((c) => [c.family, c.parameters, c.variant, c.orientation]),
    twistedDCharacterCases(),
  );
  for (const entry of fixture.cases) {
    assert.deepEqual(
      [...entry.sourceFamilyOrder].sort((a, b) => a[0] - b[0]),
      entry.families.map((f) => f.characterIndices),
    );
    assert.deepEqual(
      entry.sourceFamilyOrder.flat().sort((a, b) => a - b),
      entry.characters.map((_, i) => i),
    );
    assert.deepEqual(
      entry.degreeSpecializations.map((s) => s.fieldSize),
      [3, 5, 9],
    );
  }
}

export function verifyTwistedDCharacterCase(api: FixtureAPI, entry: OracleFixtureMap['unipotent-characters-twisted-d.json']['cases'][number]) {
  const input = twistedDCharacterInput(api, entry);
  assert.deepEqual(input.F, entry.F);
  assert.deepEqual(input.phi.slice(0, input.W.semisimpleRank), entry.simplePermutation);
  const record = api.unipotentCharacters(input);
  assert.equal(record.coset, input);
  const counts = verifyCharacterData(api, entry, input);
  for (const series of [...record.harishChandraSeries, ...record.almostHarishChandraSeries]) {
    for (const array of [
      series,
      series.levi,
      series.characterIndices,
      series.parameterExponents,
      series.relativeCartan,
      series.frobeniusEigenvalue,
    ]) {
      assert(Object.isFrozen(array));
    }
    if (series.relativeFrobenius !== undefined) {
      assert(Object.isFrozen(series.relativeFrobenius));
    }
  }
  return counts;
}

export function verifyTwistedDCharacterFixtures(api: FixtureAPI) {
  const fixture = readFixture('unipotent-characters-twisted-d.json', new URL('./oracles/unipotent-characters-twisted-d.json', import.meta.url));
  verifyTwistedDCharacterInventory(fixture);
  const counts = { cases: 0, characters: 0, polynomials: 0, coefficients: 0 };
  for (const entry of fixture.cases) {
    const c = verifyTwistedDCharacterCase(api, entry);
    counts.cases++;
    for (const key of ['characters', 'polynomials', 'coefficients'] as const) {
      counts[key] += c[key];
    }
  }
  return counts;
}
