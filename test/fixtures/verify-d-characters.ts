import assert from 'node:assert/strict';
import type { RootDatum } from '../../src/index.js';
import type { FixtureAPI } from './FixtureAPI.ts';
import { readFixture } from './FixtureIO.ts';
import type { OracleFixtureMap } from './OracleFixtureTypes.ts';
import { verifyCharacterData } from './verify-unipotent-characters.ts';
import { forkRevision, forkUrl } from './verify.ts';

export function dCharacterCases() {
  const cases = [];
  for (const rank of [4, 5, 6, 7, 8, 9]) {
    for (const family of ['pso', 'so', 'spin', 'cso', 'gpin', 'gspin', 'spin-torus'] as const) {
      cases.push([family, [2 * rank], 0]);
    }
    if (rank % 2 === 0) {
      for (const orientation of [0, 1]) {
        cases.push(['halfspin', [2 * rank], orientation]);
      }
    }
  }
  for (const n of [8, 12]) {
    cases.push(['gspin-inverse', [n], 0]);
  }
  return cases;
}

export function dCharacterInput(
  api: FixtureAPI,
  entry: OracleFixtureMap['unipotent-characters-d.json']['cases'][number],
) {
  const n = entry.parameters[0];
  let group: RootDatum;
  if (entry.family === 'gspin' || entry.family === 'gspin-inverse') {
    group = api.rootdatum('cso', n).dual();
  } else if (entry.family === 'spin-torus') {
    group = api.rootdatum('spin', n).product(api.torus(1));
  } else {
    group = api.rootdatum(entry.family, n);
  }
  if (entry.orientation === 1) {
    const indices = [1, 0, ...Array.from({ length: group.semisimpleRank - 2 }, (_, i) => i + 2)];
    group = new api.RootDatum(
      indices.map((i) => group.simpleroots[i]),
      indices.map((i) => group.simplecoroots[i]),
    );
  }
  if (entry.family === 'gspin-inverse') {
    return api.spets(group, entry.F);
  }
  return group;
}

export function verifyDCharacterInventory(
  fixture: OracleFixtureMap['unipotent-characters-d.json'],
) {
  assert.equal(fixture.schema, 'chevie-unipotent-characters-d-v1');
  assert.equal(fixture.status, 'parity');
  assert.equal(fixture.source.revision, forkRevision);
  assert.equal(fixture.source.url, forkUrl);
  assert.equal(fixture.source.license, 'MIT');
  assert.equal(fixture.polynomialSchema, 'chevie-exact-laurent-v1');
  assert.deepEqual(fixture.coefficientBasis, ['1', 'zeta3']);
  assert.deepEqual(
    fixture.cases.map((c) => [c.family, c.parameters, c.orientation]),
    dCharacterCases(),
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
    const first = entry.families.map((f) => f.characterIndices[0]);
    assert.deepEqual(
      first,
      [...first].sort((a, b) => a - b),
    );
  }
}

export function verifyDCharacterCase(
  api: FixtureAPI,
  entry: OracleFixtureMap['unipotent-characters-d.json']['cases'][number],
) {
  const input = dCharacterInput(api, entry);
  const data = api.unipotentCharacters(input);
  if (entry.family === 'gspin-inverse') {
    assert.equal(data.coset, input);
    assert('F' in input);
    assert.deepEqual(input.F, entry.F);
  }
  return verifyCharacterData(api, entry, input);
}

export function verifyDCharacterFixtures(api: FixtureAPI) {
  const fixture = readFixture(
    'unipotent-characters-d.json',
    new URL('./oracles/unipotent-characters-d.json', import.meta.url),
  );
  verifyDCharacterInventory(fixture);
  const counts = { cases: 0, characters: 0, polynomials: 0, coefficients: 0 };
  for (const entry of fixture.cases) {
    const c = verifyDCharacterCase(api, entry);
    counts.cases++;
    for (const key of ['characters', 'polynomials', 'coefficients'] as const) {
      counts[key] += c[key];
    }
  }
  return counts;
}
