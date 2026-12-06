import assert from 'node:assert/strict';
import type { FixtureAPI } from './FixtureAPI.ts';
import { readFixture } from './FixtureIO.ts';
import type { OracleFixtureMap } from './OracleFixtureTypes.ts';
import { verifyICCClassicalSeries, verifyICCDFamilyInventory } from './verify-icc-d.ts';
import { trialityCharacterInput } from './verify-triality-characters.ts';

export function iccTrialityCases() {
  return ['3D4', '3D4sc', '3gpin8'].flatMap((family) =>
    [0, 1].flatMap((orientation) => [0, 2, 3, 5].map((p) => [family, orientation, p])),
  );
}

export function verifyICCTrialityInventory(fixture: OracleFixtureMap['icc-triality.json']) {
  assert.deepEqual(
    fixture.cases.map((c) => [c.family, c.orientation, c.characteristic]),
    iccTrialityCases(),
  );
  verifyICCDFamilyInventory(fixture, 'chevie-icc-triality-v1');
  for (const c of fixture.cases) {
    let seriesCount = 1;
    if (c.characteristic === 2) {
      seriesCount = 2;
    }
    assert.equal(c.seriesCount, seriesCount);
    for (const s of c.series) {
      let frobenius: number[] = [];
      let size = 1;
      if (s.series === 0) {
        frobenius = c.simplePermutation;
        size = 7;
      }
      assert.deepEqual(s.relativeFrobenius, frobenius);
      assert.equal(s.localSystems.length, size);
    }
    if (c.componentDescent !== undefined) {
      assert.equal(c.family, '3D4sc');
      assert.notEqual(c.characteristic, 2);
      const descent = c.componentDescent.classes;
      assert.deepEqual(
        descent.map((d) => d.componentGroupOrder),
        [1, 1, 2, 4, 4, 4],
      );
      assert.deepEqual(
        c.geometricClasses.map((d) => d.componentGroupOrder),
        descent.map((d) => d.componentGroupOrder),
      );
      for (const s of c.series) {
        assert.deepEqual(
          s.localSystems,
          s.sourceLocalSystems.map(([i, a]) => [i, descent[i].effectiveCharacterLifts[a]]),
        );
      }
      for (const d of descent.filter((d) => d.componentGroupOrder === 4)) {
        assert.deepEqual(d.retainedCharacters, [3]);
        assert.deepEqual(d.effectiveCharacterLifts, [3]);
        assert(d.componentCharacters[3].every((x) => x === 1));
        const phi = d.componentCharacterFrobenius;
        assert(phi.every((_, i) => phi[phi[phi[i]]] === i));
        assert.equal(phi.filter((image, i) => image === i).length, 1);
      }
    }
  }
}

// q acts trivially on odd-field component 2-groups; the fixed graph action
// and the recorded characteristic-two branch therefore retain these exact indices.
export function verifyTrialityClassFields(
  api: FixtureAPI,
  entry: OracleFixtureMap['icc-triality.json']['cases'][number],
) {
  const uc = api.unipotentClasses(trialityCharacterInput(api, entry), entry.characteristic);
  let fields = [3, 5, 9, 25];
  if (entry.characteristic !== 0) {
    fields = [entry.characteristic, entry.characteristic ** 2];
  }
  const rational = [];
  const names = [];
  for (const [c, cl] of entry.geometricClasses.entries()) {
    let representatives = Array.from({ length: cl.componentGroupOrder }, (_, a) => a);
    if (entry.componentDescent !== undefined) {
      representatives = entry.componentDescent.classes[c].rationalClassRepresentatives;
    }
    for (const a of representatives) {
      rational.push([c, a]);
      let label = cl.name;
      if (representatives.length > 1) {
        label += `(${cl.componentCharacterNames[a]})`;
      }
      names.push(label);
    }
  }
  for (const q of fields) {
    const series = uc.springerSeriesAt(q);
    assert.equal(series.length, entry.series.length);
    for (const [i, expected] of entry.series.entries()) {
      const actual = series[i];
      for (const key of [
        'relativeRank',
        'relativeCartan',
        'levi',
        'centralCharacter',
        'localSystems',
      ] as const) {
        assert.deepEqual(actual[key], expected[key]);
      }
      assert.deepEqual(
        actual.relativeFrobenius ?? Array.from({ length: actual.relativeRank }, (_, j) => j),
        expected.relativeFrobenius,
      );
    }
    assert.deepEqual(uc.rationalClassesAt(q), rational);
    assert.deepEqual(uc.rationalClassNamesAt(q), names);
    assert(Object.isFrozen(uc.rationalClassesAt(q)));
    assert(Object.isFrozen(series));
  }
}

export function verifyICCTrialitySeries(
  api: FixtureAPI,
  entry: OracleFixtureMap['icc-triality.json']['cases'][number],
  series: {
    L: Array<Array<Array<[number, string, string]>>>;
    blocks: Array<Array<number>>;
    centralCharacter: Array<{ exponent: number; order: number }>;
    columnNames: Array<string>;
    dimBu: Array<number>;
    faithful: false;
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
  if (series.series === 0) {
    verifyTrialityClassFields(api, entry);
  }

  let phi;
  if (series.relativeFrobenius.some((x, i) => x !== i)) {
    phi = series.relativeFrobenius;
  }
  return verifyICCClassicalSeries(api, entry, series, trialityCharacterInput(api, entry), phi);
}

export function verifyICCTrialityFixtures(api: FixtureAPI) {
  const fixture = readFixture(
    'icc-triality.json',
    new URL('./oracles/icc-triality.json', import.meta.url),
  );
  verifyICCTrialityInventory(fixture);
  const counts = { cases: 0, series: 0, polynomials: 0, coefficients: 0, numericEntries: 0 };
  for (const c of fixture.cases) {
    counts.cases++;
    for (const s of c.series) {
      const result = verifyICCTrialitySeries(api, c, s);
      counts.series++;
      for (const key of ['polynomials', 'coefficients', 'numericEntries'] as const) {
        counts[key] += result[key];
      }
    }
  }
  return counts;
}
