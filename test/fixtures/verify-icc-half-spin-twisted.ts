import assert from 'node:assert/strict';
import type { RootOfUnity } from '../../src/index.js';
import type { FixtureAPI } from './FixtureAPI.ts';
import { readFixture } from './FixtureIO.ts';
import type { OracleFixtureMap } from './OracleFixtureTypes.ts';
import { halfSpinInput } from './verify-half-spin-values.ts';
import { verifyICCClassicalSeries, verifyICCDFamilyInventory } from './verify-icc-d.ts';

export function iccHalfSpinTwistedCases() {
  const cases = [];
  for (const o of [0, 1]) {
    for (const p of [0, 3, 5]) {
      cases.push([o, p, 1]);
    }
  }
  for (const o of [0, 1]) {
    for (const Q of [3, 9]) {
      cases.push([o, 0, Q]);
    }
  }
  return cases;
}

const dot = (a: readonly number[], b: readonly number[]): number =>
  a.reduce((sum, x, i) => sum + x * b[i], 0);
function phaseSign(value: RootOfUnity) {
  if (value.order === 1) {
    assert.equal(value.exponent, 0);
    return 1;
  }
  assert.deepEqual(value, { order: 2, exponent: 1 });
  return -1;
}

export function verifyICCHalfSpinTwistedInventory(
  fixture: OracleFixtureMap['icc-half-spin-twisted.json'],
) {
  assert.deepEqual(
    fixture.cases.map((c) => [c.orientation, c.characteristic, c.constructorField]),
    iccHalfSpinTwistedCases(),
  );
  verifyICCDFamilyInventory(fixture, 'chevie-icc-half-spin-twisted-v1');
  for (const c of fixture.cases) {
    const t = c.rootFrameTransport,
      p = t.rootPermutation,
      center = c.centerTransport;
    assert.equal(c.seriesCount, 2);
    assert.equal(c.twisted, true);
    assert.equal(c.rank, 4);
    assert.equal(c.dimension, 8);
    assert.match(t.certificate, /paired simple-root relabeling with identical ambient Frobenius/);
    assert.deepEqual(
      t.normalizedRoots,
      p.map((i) => c.simpleRoots[i]),
    );
    assert.deepEqual(
      t.normalizedCoroots,
      p.map((i) => c.simpleCoroots[i]),
    );
    assert.deepEqual(t.frobenius, c.F);
    const inverse = Array<number>(4);
    for (const [source, input] of p.entries()) {
      inverse[input] = source;
    }
    assert.deepEqual(
      p.map((input) => inverse[c.simplePermutation[input]]),
      [1, 0, 2, 3],
    );
    const [omega, z] = center.twiceCoweights;
    assert.deepEqual(
      center.cartan.map((row) => dot(row, omega)),
      [0, 2, 0, 0],
    );
    assert.deepEqual(
      center.cartan.map((row) => dot(row, z)),
      [0, 0, 0, 2],
    );
    for (const [k, word] of center.inputGeneratorWords.entries()) {
      assert(word.every((bit) => bit === 0 || bit === 1));
      const target = center.twiceCoweights[k];
      assert(
        target.every((_, i) => (target[p[i]] - word[0] * omega[i] - word[1] * z[i]) % 2 === 0),
      );
    }
    const [a, b] = c.centralKernel.word;
    const killed = omega.map((x, i) => a * x + b * z[i]);
    const image = c.simpleCoroots[0].map((_, j) => c.simpleCoroots.map((row) => row[j]));
    assert(image.every((row) => dot(row, killed) % 2 === 0));
    assert.deepEqual(image, c.centralKernel.weightLatticeImage);
    const sourceToTarget = t.sourceToGeometricClasses;
    assert.deepEqual(
      [...sourceToTarget].sort((x, y) => x - y),
      c.geometricClasses.map((_, i) => i),
    );
    for (const cl of c.geometricClasses) {
      assert.deepEqual(
        cl.sourceWeightedDynkin,
        p.map((i) => cl.weightedDynkin[i]),
      );
    }
    for (const s of c.series) {
      const sourceSigns = s.sourceCentralCharacter.map(phaseSign);
      const inputSigns = center.inputGeneratorWords.map((word) =>
        sourceSigns.reduce<number>((product, sign, j) => product * sign ** word[j], 1),
      );
      assert.deepEqual(s.centralCharacter.map(phaseSign), inputSigns);
      assert.equal(inputSigns[0] ** a * inputSigns[1] ** b, 1);
      if (s.faithful) {
        assert.equal(inputSigns[0], c.centralKernel.phase);
        assert.equal(inputSigns[1], -1);
        assert.deepEqual(s.relativeCartan, [
          [2, -2],
          [-1, 2],
        ]);
        assert.deepEqual(s.relativeFrobenius, [0, 1]);
        assert.deepEqual(
          s.localSystems,
          s.sourceLocalSystems.map(([i]) => {
            const target = sourceToTarget[i];
            assert.equal(c.geometricClasses[target].covered, true);
            return [target, c.geometricClasses[target].baseComponentGroupOrder];
          }),
        );
      } else {
        assert.deepEqual(inputSigns, [1, 1]);
        assert.deepEqual(s.relativeFrobenius, [1, 0, 2, 3]);
        assert.deepEqual(
          s.localSystems,
          s.quotientLocalSystems.map(([i, chi]) => [sourceToTarget[i], chi]),
        );
      }
    }
    assert.equal(c.nativeICC.status, 'error');
    assert.match(c.nativeICC.error, /invalid index: nothing/);
  }
}

export function verifyICCHalfSpinTwistedSeries(
  api: FixtureAPI,
  entry: OracleFixtureMap['icc-half-spin-twisted.json']['cases'][number],
  series:
    | {
        L: Array<Array<Array<[number, string, string]>>>;
        blocks: Array<Array<number>>;
        centralCharacter: Array<{ exponent: number; order: number }>;
        columnNames: Array<string>;
        dimBu: Array<number>;
        faithful: false;
        levi: Array<number>;
        localSystems: Array<[number, number]>;
        omega: Array<Array<Array<[number, string, string]>>>;
        quotientLocalSystems: Array<Array<number>>;
        relativeCartan: Array<Array<number>>;
        relativeFrobenius: Array<number>;
        relativeRank: number;
        rowNames: Array<string>;
        scalar: Array<Array<Array<[number, string, string]>>>;
        series: number;
        seriesCount: number;
        sourceCentralCharacter: Array<{ exponent: number; order: number }>;
        sourceLocalSystems: Array<Array<number>>;
        sourceRowNames: Array<string>;
        specializations: Array<{
          L: Array<Array<string>>;
          fieldSize: number;
          omega: Array<Array<string>>;
          scalar: Array<Array<string>>;
        }>;
      }
    | {
        L: Array<Array<Array<[number, string, string]>>>;
        blocks: Array<Array<number>>;
        centralCharacter: Array<{ exponent: number; order: number }>;
        columnNames: Array<string>;
        dimBu: Array<number>;
        faithful: true;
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
        sourceCentralCharacter: Array<{ exponent: number; order: number }>;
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
  const input = halfSpinInput(api, entry);
  const t = entry.rootFrameTransport;
  const normalized = new api.RootDatum(t.normalizedRoots, t.normalizedCoroots);
  assert.deepEqual(api.spets(normalized, [1, 0, 2, 3]).F, input.F);
  let phi;
  if (series.relativeFrobenius.some((image, i) => image !== i)) {
    phi = series.relativeFrobenius;
  }
  return verifyICCClassicalSeries(api, entry, series, input, phi);
}

export function verifyICCHalfSpinTwistedFixtures(api: FixtureAPI) {
  const fixture = readFixture(
    'icc-half-spin-twisted.json',
    new URL('./oracles/icc-half-spin-twisted.json', import.meta.url),
  );
  verifyICCHalfSpinTwistedInventory(fixture);
  const counts = { cases: 0, series: 0, polynomials: 0, coefficients: 0, numericEntries: 0 };
  for (const c of fixture.cases) {
    counts.cases++;
    for (const s of c.series) {
      const result = verifyICCHalfSpinTwistedSeries(api, c, s);
      counts.series++;
      for (const key of ['polynomials', 'coefficients', 'numericEntries'] as const) {
        counts[key] += result[key];
      }
    }
  }
  return counts;
}
