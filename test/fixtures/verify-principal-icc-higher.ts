import assert from 'node:assert/strict';
import type { FixtureAPI } from './FixtureAPI.ts';
import { readFixture, requiredFixture } from './FixtureIO.ts';
import type { ICCClassField } from './ICCReference.ts';
import type { OracleFixtureMap } from './OracleFixtureTypes.ts';
import { iccAInput, verifyICCACase } from './verify-icc-a.ts';
import { forkRevision, forkUrl } from './verify.ts';

type PrincipalCase = OracleFixtureMap['principal-icc-higher.json']['cases'][number];

/** Exact matrix and specialization assertions replayed in source and installed tests. */
export interface PrincipalICCCounts {
  readonly cases: number;
  readonly polynomials: number;
  readonly coefficients: number;
  readonly numericEntries: number;
}

/** A bounded representative inventory, rather than another complete isogeny sweep. */
export function verifyPrincipalICCHigherInventory(
  fixture: OracleFixtureMap['principal-icc-higher.json'],
): void {
  assert.equal(fixture.schema, 'chevie-principal-icc-higher-v1');
  assert.equal(fixture.source.revision, forkRevision);
  assert.equal(fixture.source.url, forkUrl);
  assert.equal(fixture.source.license, 'MIT');
  assert.equal(fixture.polynomialSchema, 'chevie-exact-laurent-v1');
  assert.deepEqual(
    fixture.cases.map((c) => [c.kind, c.family, c.parameters]),
    [
      ['split-a', 'gl', [10]],
      ['split-a', 'sl', [10]],
      ['unitary-a', 'u', [10]],
      ['bc', 'sp', [12]],
      ['bc', 'psp', [12]],
      ['bc', 'so', [13]],
      ['bc', 'spin', [13]],
      ['split-d', 'so', [14]],
      ['split-d', 'spin', [14]],
      ['twisted-d', 'so-', [14]],
    ],
  );
  assert(fixture.cases.every((c) => c.series === 0 && c.levi.length === 0));
}

/** Compare full principal P/L/omega coefficients and labels through the public ICC API. */
export function verifyPrincipalICCHigherCase(
  api: FixtureAPI,
  c: PrincipalCase,
): Omit<PrincipalICCCounts, 'cases'> {
  const input = iccAInput(api, c);
  const fields: ICCClassField[] = [
    'partition',
    'name',
    'dimension',
    'dimBu',
    'componentGroupOrder',
  ];
  const result = verifyICCACase(api, c, input, {}, fields);
  const table = api.iccTable(api.unipotentClasses(input, c.characteristic));
  assert.equal(table.seriesCount, c.seriesCount);
  assert.deepEqual(table.centralCharacter, c.centralCharacter);
  assert.equal(table.fieldBranch, undefined);

  if (c.relativeFrobenius === null) {
    assert.equal(table.relativeFrobenius, undefined);
  } else {
    assert.deepEqual(table.relativeFrobenius, c.relativeFrobenius);
  }

  return result;
}

/** Distinct central lattices retain their geometric component metadata on shared principal factors. */
export function verifyPrincipalICCIsogenies(
  api: FixtureAPI,
  fixture: OracleFixtureMap['principal-icc-higher.json'],
): void {
  for (const [leftFamily, rightFamily, dimension] of [
    ['gl', 'sl', 10],
    ['sp', 'psp', 12],
    ['so', 'spin', 13],
    ['so', 'spin', 14],
  ] as const) {
    const left = requiredFixture(
      fixture.cases.find((c) => c.family === leftFamily && c.parameters[0] === dimension),
    );
    const right = requiredFixture(
      fixture.cases.find((c) => c.family === rightFamily && c.parameters[0] === dimension),
    );
    const leftInput = iccAInput(api, left);
    const rightInput = iccAInput(api, right);
    assert('simpleroots' in leftInput && 'simpleroots' in rightInput);
    assert.notDeepEqual(
      [leftInput.rank, leftInput.simpleroots, leftInput.simplecoroots],
      [rightInput.rank, rightInput.simpleroots, rightInput.simplecoroots],
    );
    assert.notDeepEqual(
      left.geometricClasses.map((c) => c.componentGroupOrder),
      right.geometricClasses.map((c) => c.componentGroupOrder),
    );

    for (const key of ['scalar', 'L', 'omega'] as const) {
      assert.deepEqual(left[key], right[key], `${leftFamily}/${rightFamily}: principal ${key}`);
    }
  }
}

/** Replay the same bounded full-matrix comparisons in a fresh installed package. */
export function verifyPrincipalICCHigherFixtures(api: FixtureAPI): PrincipalICCCounts {
  const fixture = readFixture(
    'principal-icc-higher.json',
    new URL('./oracles/principal-icc-higher.json', import.meta.url),
  );
  verifyPrincipalICCHigherInventory(fixture);
  const counts = { cases: 0, polynomials: 0, coefficients: 0, numericEntries: 0 };

  for (const c of fixture.cases) {
    const result = verifyPrincipalICCHigherCase(api, c);
    counts.cases++;

    for (const key of ['polynomials', 'coefficients', 'numericEntries'] as const) {
      counts[key] += result[key];
    }
  }

  verifyPrincipalICCIsogenies(api, fixture);
  return counts;
}
