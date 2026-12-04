import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { forkRevision, forkUrl } from './verify.mjs';
import { verifyCharacterData } from './verify-unipotent-characters.mjs';

export function unitaryCharacterCases() {
  const result = [];
  for (const n of [2, 3, 4, 5, 6, 8, 10, 12]) {
    for (const family of ['u', 'su', 'psu']) {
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

export function verifyUnitaryCharacterInventory(fixture) {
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

export function unitaryCharacterInput(api, entry) {
  if (entry.family !== 'sumod') {
    return api.rootdatum(entry.family, ...entry.parameters);
  }
  const group = api.rootdatum('slmod', ...entry.parameters);
  return api.spets(
    group,
    Array.from({ length: group.rank }, (_, i) =>
      Array.from({ length: group.rank }, (_, j) => -Number(i === j)),
    ),
  );
}

export function verifyUnitaryCharacterCase(api, entry) {
  const input = unitaryCharacterInput(api, entry);
  const group = input.W ?? input;
  const action =
    input.F ??
    Array.from({ length: group.rank }, (_, i) =>
      Array.from({ length: group.rank }, (_, j) => Number(i === j)),
    );
  assert.deepEqual(action, entry.F);
  const counts = verifyCharacterData(api, entry, input);
  if (input.W === undefined) {
    assert.equal(api.unipotentCharacters(input).coset, undefined);
  } else {
    assert.equal(api.unipotentCharacters(input).coset, input);
  }
  return counts;
}

export function verifyUnitaryCharacterFixtures(api) {
  const fixture = JSON.parse(
    readFileSync(new URL('./oracles/unipotent-characters-unitary.json', import.meta.url), 'utf8'),
  );
  verifyUnitaryCharacterInventory(fixture);
  const result = { cases: 0, characters: 0, polynomials: 0, coefficients: 0 };
  for (const entry of fixture.cases) {
    const counts = verifyUnitaryCharacterCase(api, entry);
    result.cases++;
    for (const key of ['characters', 'polynomials', 'coefficients']) {
      result[key] += counts[key];
    }
  }
  return result;
}
