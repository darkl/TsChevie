import assert from 'node:assert/strict';
import type { FixtureAPI } from './FixtureAPI.ts';
import { readFixture } from './FixtureIO.ts';
import type { OracleFixtureMap } from './OracleFixtureTypes.ts';
import { verifyICCClassicalSeries, verifyICCDFamilyInventory } from './verify-icc-d.ts';
import { twistedDCharacterInput } from './verify-twisted-d-characters.ts';

export function iccTwistedDCases() {
  const cases = [];
  for (const r of [4, 5, 6]) {
    for (const f of ['pso-', 'so-', 'spin-', 'cso-', 'gpin-', 'gspin-', 'spin-torus-'] as const) {
      cases.push([f, r, 0, 1, 'all']);
    }
  }
  for (const r of [7, 8]) {
    for (const f of ['pso-', 'so-', 'spin-', 'cso-', 'gpin-', 'gspin-', 'spin-torus-'] as const) {
      cases.push([f, r, 0, 1, 'nonprincipal']);
    }
  }
  for (const f of ['spin-', 'spin-torus-'] as const) {
    for (const Q of [3, 9]) {
      cases.push([f, 5, 0, Q, 'all']);
    }
  }
  cases.push(...[4, 6].map((r) => ['gspin-inverse-', r, 0, 1, 'all']));
  cases.push(...[3, 9].map((Q) => ['spin-', 5, 3, Q, 'all']));
  cases.push(['so-', 5, 5, 1, 'all']);
  return cases;
}

// Character and ICC fixtures use the same paired lattices and ambient graph actions.
export function iccTwistedDInput(
  api: FixtureAPI,
  entry: OracleFixtureMap['icc-twisted-d.json']['cases'][number],
) {
  return twistedDCharacterInput(api, {
    ...entry,
    parameters: [2 * entry.rank],
    variant: 'standard',
  });
}

export function verifyICCTwistedDInventory(fixture: OracleFixtureMap['icc-twisted-d.json']) {
  assert.deepEqual(
    fixture.cases.map((c) => [c.family, c.rank, c.characteristic, c.constructorField, c.selection]),
    iccTwistedDCases(),
  );
  verifyICCDFamilyInventory(fixture, 'chevie-icc-twisted-d-v1');
  for (const c of fixture.cases) {
    for (const s of c.series) {
      const phi = Array.from({ length: s.relativeRank }, (_, i) => i);
      if (s.series === 0) {
        [phi[0], phi[1]] = [phi[1], phi[0]];
      }
      assert.deepEqual(s.relativeFrobenius, phi);
    }
  }
}

export function verifyICCTwistedDSeries(
  api: FixtureAPI,
  entry: OracleFixtureMap['icc-twisted-d.json']['cases'][number],
  series: {
    L: Array<Array<Array<[number, string, string]>>>;
    blocks: Array<Array<number>>;
    centralCharacter: Array<{ exponent: number; order: number }>;
    columnNames: Array<string>;
    dimBu: Array<number>;
    faithful: boolean;
    levi: Array<number>;
    localSystems: Array<[number, number]>;
    omega: Array<Array<Array<[number, string, string]>>>;
    relativeCartan: Array<Array<number>>;
    relativeFrobenius: Array<number>;
    relativeRank: number;
    rowNames: Array<string>;
    scalar: Array<Array<Array<[number, string, string]>>>;
    series: number;
    seriesCount: number;
    sourceLocalSystems: Array<Array<number>>;
    sourceRowNames: Array<string>;
    specializations: Array<{
      L: Array<Array<string>>;
      fieldSize: number;
      omega: Array<Array<string>>;
      scalar: Array<Array<string>>;
    }>;
  },
) {
  let phi;
  if (series.relativeFrobenius.some((x, i) => x !== i)) {
    phi = series.relativeFrobenius;
  }
  return verifyICCClassicalSeries(api, entry, series, iccTwistedDInput(api, entry), phi);
}

export function representativeICCTwistedDCases(
  cases: {
    F: Array<Array<number>>;
    characteristic: number;
    classPartitions: Array<Array<number>>;
    constructorField: number;
    family:
      | 'pso-'
      | 'so-'
      | 'spin-'
      | 'cso-'
      | 'gpin-'
      | 'gspin-'
      | 'spin-torus-'
      | 'gspin-inverse-';
    fieldBranch: null | number;
    geometricClasses: Array<{
      componentCharacterNames: Array<string>;
      componentGroupOrder: number;
      dimBu: number;
      dimension: number;
      name: string;
      partition: Array<number>;
      sourceComponentGroupOrder?: number;
      sourceElementOrders?: Array<Array<number>>;
    }>;
    rank: number;
    rootRank: number;
    selection: string;
    series: Array<{
      L: Array<Array<Array<[number, string, string]>>>;
      blocks: Array<Array<number>>;
      centralCharacter: Array<{ exponent: number; order: number }>;
      columnNames: Array<string>;
      dimBu: Array<number>;
      faithful: boolean;
      levi: Array<number>;
      localSystems: Array<[number, number]>;
      omega: Array<Array<Array<[number, string, string]>>>;
      relativeCartan: Array<Array<number>>;
      relativeFrobenius: Array<number>;
      relativeRank: number;
      rowNames: Array<string>;
      scalar: Array<Array<Array<[number, string, string]>>>;
      series: number;
      seriesCount: number;
      sourceLocalSystems: Array<Array<number>>;
      sourceRowNames: Array<string>;
      specializations: Array<{
        L: Array<Array<string>>;
        fieldSize: number;
        omega: Array<Array<string>>;
        scalar: Array<Array<string>>;
      }>;
    }>;
    seriesCount: number;
    simpleCoroots: Array<Array<number>>;
    simpleRoots: Array<Array<number>>;
    sourceCharacteristic: number;
  }[],
) {
  return cases.filter((c) => c.rank === 4 || (c.family === 'spin-' && c.rank === 5));
}

export function verifyICCTwistedDFixtures(api: FixtureAPI, representative: boolean = false) {
  const fixture = readFixture(
    'icc-twisted-d.json',
    new URL('./oracles/icc-twisted-d.json', import.meta.url),
  );
  verifyICCTwistedDInventory(fixture);
  let cases = fixture.cases;
  if (representative) {
    cases = representativeICCTwistedDCases(cases);
  }
  const counts = { cases: 0, series: 0, polynomials: 0, coefficients: 0, numericEntries: 0 };
  for (const c of cases) {
    counts.cases++;
    for (const s of c.series) {
      const result = verifyICCTwistedDSeries(api, c, s);
      counts.series++;
      for (const key of ['polynomials', 'coefficients', 'numericEntries'] as const) {
        counts[key] += result[key];
      }
    }
  }
  return counts;
}
