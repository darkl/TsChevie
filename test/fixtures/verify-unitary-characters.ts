import assert from 'node:assert/strict';
import type { RootDatum, RootDatumCoset } from '../../src/index.js';
import type { FixtureAPI } from './FixtureAPI.ts';
import { readFixture } from './FixtureIO.ts';
import { datumOf } from './FixtureTypes.ts';
import type { OracleFixtureMap } from './OracleFixtureTypes.ts';
import { verifyCharacterData } from './verify-unipotent-characters.ts';
import { forkRevision, forkUrl } from './verify.ts';

export function unitaryCharacterCases() {
  const result = [];
  for (const n of [2, 3, 4, 5, 6, 8, 10, 12]) {
    for (const family of ['u', 'su', 'psu'] as const) {
      result.push([family, [n]]);
    }
  }
  result.push(
    ['sumod', [4, 2]],
    ['sumod', [6, 2]],
    ['sumod', [6, 3]],
    ['sumod', [8, 2]],
    ['sumod', [12, 3]],
  );
  return result;
}

export function verifyUnitaryCharacterInventory(
  fixture: OracleFixtureMap['unipotent-characters-unitary.json'],
) {
  assert.equal(fixture.schema, 'chevie-unipotent-characters-unitary-v1');
  assert.equal(fixture.source.revision, forkRevision);
  assert.equal(fixture.source.url, forkUrl);
  assert.equal(fixture.source.license, 'MIT');
  assert.equal(fixture.polynomialSchema, 'chevie-exact-laurent-v1');
  assert.deepEqual(fixture.coefficientBasis, ['1', 'zeta3']);
  assert.deepEqual(
    fixture.cases.map((e) => [e.family, e.parameters]),
    unitaryCharacterCases(),
  );
}

export function unitaryCharacterInput(
  api: FixtureAPI,
  entry: Pick<
    OracleFixtureMap['unipotent-characters-unitary.json']['cases'][number],
    'family' | 'parameters'
  >,
): RootDatum | RootDatumCoset {
  if (entry.family !== 'sumod') {
    const result = api.rootdatum(entry.family, ...entry.parameters);
    assert(!(result instanceof api.ReeFrobenius));
    return result;
  }
  const group = api.rootdatum('slmod', ...entry.parameters);
  return api.spets(
    group,
    Array.from({ length: group.rank }, (_, i) =>
      Array.from({ length: group.rank }, (_, j) => -Number(i === j)),
    ),
  );
}

export function verifyUnitaryCharacterCase(
  api: FixtureAPI,
  entry: OracleFixtureMap['unipotent-characters-unitary.json']['cases'][number],
) {
  const input = unitaryCharacterInput(api, entry);
  const group = datumOf(input);
  let action: RootDatumCoset['F'] = Array.from({ length: group.rank }, (_, i) =>
    Array.from({ length: group.rank }, (_, j) => Number(i === j)),
  );
  if ('F' in input) {
    action = input.F;
  }

  assert.deepEqual(action, entry.F);
  const counts = verifyCharacterData(api, entry, input);
  if ('W' in input) {
    assert.equal(api.unipotentCharacters(input).coset, input);
  } else {
    assert.equal(api.unipotentCharacters(input).coset, undefined);
  }
  return counts;
}

export function verifyUnitaryCharacterFixtures(api: FixtureAPI) {
  const fixture = readFixture(
    'unipotent-characters-unitary.json',
    new URL('./oracles/unipotent-characters-unitary.json', import.meta.url),
  );
  verifyUnitaryCharacterInventory(fixture);
  const result = { cases: 0, characters: 0, polynomials: 0, coefficients: 0 };
  for (const entry of fixture.cases) {
    const counts = verifyUnitaryCharacterCase(api, entry);
    result.cases++;
    for (const key of ['characters', 'polynomials', 'coefficients'] as const) {
      result[key] += counts[key];
    }
  }
  return result;
}
