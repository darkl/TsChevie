import assert from 'node:assert/strict';
import type { FixtureAPI } from './FixtureAPI.ts';
import { readFixture } from './FixtureIO.ts';
import type { OracleFixtureMap } from './OracleFixtureTypes.ts';
import { verifyCharacterData } from './verify-unipotent-characters.ts';
import { forkRevision, forkUrl } from './verify.ts';

export function trialityCharacterCases() {
  return ['3D4', '3D4sc', '3gpin8'].flatMap((family) =>
    [0, 1].map((orientation) => [family, orientation]),
  );
}

export function trialityCharacterInput(
  api: FixtureAPI,
  entry: Pick<
    OracleFixtureMap['unipotent-characters-triality.json']['cases'][number],
    'family' | 'orientation'
  >,
) {
  const coset = api.rootdatum(entry.family);
  if (entry.orientation === 0) {
    return coset;
  }
  const inverse = coset.F.map((row) =>
    coset.F.map((_, j) => row.reduce((sum, x, i) => sum + x * coset.F[i][j], 0)),
  );
  return api.spets(coset.W, inverse);
}

export function verifyTrialityCharacterInventory(
  fixture: OracleFixtureMap['unipotent-characters-triality.json'],
) {
  assert.equal(fixture.schema, 'chevie-unipotent-characters-triality-v1');
  assert.equal(fixture.status, 'parity');
  assert.equal(fixture.source.revision, forkRevision);
  assert.equal(fixture.source.url, forkUrl);
  assert.equal(fixture.source.license, 'MIT');
  assert.equal(fixture.polynomialSchema, 'chevie-exact-laurent-v1');
  assert.deepEqual(fixture.coefficientBasis, ['1', 'zeta3']);
  assert.deepEqual(
    fixture.cases.map((c) => [c.family, c.orientation]),
    trialityCharacterCases(),
  );
  for (const entry of fixture.cases) {
    assert.equal(entry.characters.length, 8);
    assert.deepEqual(
      [...entry.sourceFamilyOrder].sort((a, b) => Math.min(...a) - Math.min(...b)),
      entry.families.map((f) => f.characterIndices),
    );
    assert.deepEqual(
      entry.sourceFamilyOrder.flat().sort((a, b) => a - b),
      entry.characters.map((_, i) => i),
    );
    assert.deepEqual(
      entry.degreeSpecializations.map((s) => [s.fieldSize, s.characteristic]),
      [
        [2, 2],
        [3, 3],
        [4, 2],
        [5, 5],
        [8, 2],
        [9, 3],
      ],
    );
    assert.deepEqual(
      entry.sourceCharacterParameters.map(([cuspidalName, relativeParameter]) => {
        if (cuspidalName === '') {
          cuspidalName = 'Id';
        }
        return { kind: 'harishChandra', cuspidalName, relativeParameter };
      }),
      entry.characters.map((c) => c.parameter),
    );
  }
}

export function verifyTrialityCharacterCase(
  api: FixtureAPI,
  entry: OracleFixtureMap['unipotent-characters-triality.json']['cases'][number],
) {
  const input = trialityCharacterInput(api, entry);
  assert.deepEqual(input.F, entry.F);
  assert.deepEqual(input.phi.slice(0, 4), entry.simplePermutation);
  const record = api.unipotentCharacters(input);
  assert.equal(record.coset, input);
  const counts = verifyCharacterData(api, entry, input);
  for (const series of [...record.harishChandraSeries, ...record.almostHarishChandraSeries]) {
    for (const value of [
      series,
      series.levi,
      series.characterIndices,
      series.parameterExponents,
      series.relativeCartan,
      series.frobeniusEigenvalue,
    ]) {
      assert(Object.isFrozen(value));
    }
    if (series.relativeFrobenius !== undefined) {
      assert(Object.isFrozen(series.relativeFrobenius));
    }
  }
  return counts;
}

export function verifyTrialityCharacterFixtures(api: FixtureAPI) {
  const fixture = readFixture(
    'unipotent-characters-triality.json',
    new URL('./oracles/unipotent-characters-triality.json', import.meta.url),
  );
  verifyTrialityCharacterInventory(fixture);
  const counts = { cases: 0, characters: 0, polynomials: 0, coefficients: 0 };
  for (const entry of fixture.cases) {
    const c = verifyTrialityCharacterCase(api, entry);
    counts.cases++;
    for (const key of ['characters', 'polynomials', 'coefficients'] as const) {
      counts[key] += c[key];
    }
  }
  return counts;
}
