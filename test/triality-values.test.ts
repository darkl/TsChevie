import { expect, it } from 'vitest';
import * as api from '../src/index.js';
import {
  trialityCharacterData,
  trialityFourier,
} from '../src/unipotent/type-d/triality/TrialityCharacters.js';
import { readFixture, requiredFixture } from './fixtures/FixtureIO.ts';
import { canonicalHalfPolynomial } from './fixtures/verify-symplectic-values.ts';
import {
  verifyTrialityCase,
  verifyTrialityControls,
  verifyTrialityInventory,
  verifyTrialityLiterature,
  trialityGroup,
} from './fixtures/verify-triality-values.ts';

const fixture = readFixture(
  'triality-values.json',
  new URL('./fixtures/oracles/triality-values.json', import.meta.url),
);

it('pins complete triality tables and verifies their independent Spaltenstein alignment', () => {
  verifyTrialityInventory(fixture);
});

for (const entry of fixture.cases) {
  for (const kind of ['green', 'unipotent'] as const) {
    it(`${entry.family} p=${entry.characteristic} ${kind}: exact full tables, labels and both column conventions`, () => {
      verifyTrialityCase(api, entry, kind);
    });
  }
}

for (const family of ['3D4sc', '3gpin8'] as const) {
  it(`${family} inverse characteristic two retains the ICC oracle's full ambient Frobenius`, () => {
    const expected = readFixture(
      'icc-triality.json',
      new URL('./fixtures/oracles/icc-triality.json', import.meta.url),
    );
    const icc = requiredFixture(
      expected.cases.find(
        (c) => c.family === family && c.orientation === 1 && c.characteristic === 2,
      ),
    );
    const value = requiredFixture(
      fixture.cases.find((c) => c.family === `${family}-inverse` && c.characteristic === 2),
    );
    const input = trialityGroup(api, value);
    expect(input.F).toEqual(icc.F);
    expect(value.frobenius).toEqual(icc.F);
    expect(input.phi.slice(0, 4)).toEqual(icc.simplePermutation);
    expect(input.W.simpleroots).toEqual(icc.simpleRoots);
    expect(input.W.simplecoroots).toEqual(icc.simpleCoroots);
    expect(input.W.rank).toBe(icc.rootRank);
    expect(input.order).toBe(3);
  });
}

it('checks the characteristic-two ordinary, cuspidal and unipotent regular-column contrasts independently', () => {
  const classes = api.unipotentClasses(api.rootdatum('3D4'), 2);
  verifyTrialityLiterature(api.greenTable(classes), api.unipotentValues(classes));
});

for (const q of [2n, 3n, 4n, 5n, 7n, 9n, 11n]) {
  it(`checks triality flag and total unipotent counts independently at q=${q}`, () => {
    const table = api.greenTable(api.rootdatum('3D4'), q);
    const flags = (q ** 8n + q ** 4n + 1n) * (q ** 3n + 1n) * (q + 1n);
    expect(table.scalar[table.rowNames.indexOf('~A2')][0]).toBe(flags);
    expect(table.cardClass.reduce((sum, n) => sum + n, 0n)).toBe(q ** 24n);
  });
}

it('matches exact preferred Weyl characters, graded traces and Fourier data', () => {
  const data = trialityCharacterData();
  expect(data.classNames).toEqual(fixture.basis.weylClassNames);
  expect(data.order.toString()).toBe(fixture.basis.weylOrder);
  expect(data.classSizes.map(String)).toEqual(fixture.basis.weylClassSizes);
  expect(data.characters.map((row) => row.map(String))).toEqual(fixture.basis.weylCharacters);
  expect(data.characterParameters).toEqual(fixture.basis.weylCharacterParameters);
  expect(data.fakeDegrees.map(canonicalHalfPolynomial)).toEqual(fixture.basis.fakeDegrees);
  expect(data.gradedRegular.map(canonicalHalfPolynomial)).toEqual(fixture.basis.gradedRegular);
  expect(trialityFourier().map((row) => row.map(String))).toEqual(fixture.basis.fourier);
});

it('checks the exact torus determinant identity and preferred-character orthogonality', () => {
  const { q } = api;
  const data = trialityCharacterData();
  // Spaltenstein §0.3, reordered by the literal CHEVIE Carter labels.
  const determinants = [
    q.sub(1).mul(q.pow(3).add(1)),
    q.sub(1).mul(q.pow(3).sub(1)),
    q.add(1).mul(q.pow(3).add(1)),
    q.add(1).mul(q.pow(3).sub(1)),
    q.pow(4).sub(q.pow(2)).add(1),
    q.pow(2).add(q).add(1).pow(2),
    q.pow(2).sub(q).add(1).pow(2),
  ];
  const numerator = q
    .pow(2)
    .sub(1)
    .mul(q.pow(6).sub(1))
    .mul(q.pow(8).add(q.pow(4)).add(1));
  for (let i = 0; i < 7; i++) {
    expect(data.gradedRegular[i].mul(determinants[i]).equals(numerator)).toBe(true);
    for (let j = 0; j < 7; j++) {
      const inner = data.classSizes.reduce(
        (sum, n, c) => sum + n * data.characters[i][c] * data.characters[j][c],
        0n,
      );
      let expected = 0n;
      if (i === j) {
        expected = data.order;
      }
      expect(inner).toBe(expected);
    }
  }
});

it('aligns exact simply connected values and class sizes with adjoint and gpin controls', () => {
  verifyTrialityControls(api, fixture);
});

it('preserves geometric V4 components while triality has one twisted class above each', () => {
  const group = api.rootdatum('3D4sc');
  const uc = api.unipotentClasses(group);
  expect(group.W.rootLattice.quotient.torsion).toEqual([2n, 2n]);
  expect(uc.classes.map((c) => c.componentGroupOrder)).toEqual([1, 1, 2, 4, 4, 4]);
  for (const name of ['3221', '71', '53'] as const) {
    const i = uc.classes.findIndex((c) => c.name === name);
    expect(uc.classes[i].componentGroupInvariantFactors).toEqual([2, 2]);
    expect(uc.classes[i].componentGroupCenterInvariantFactors).toEqual([2, 2]);
    expect(uc.springerSeries[0].localSystems.filter(([support]) => support === i)).toEqual([
      [i, 3],
    ]);
  }
  for (const q of [3, 5, 9, 25, 27, 125]) {
    expect(uc.rationalClassCounts(q)).toEqual([1, 1, 2, 1, 1, 1]);
  }
  expect(() => api.unipotentClasses(group, 3).rationalClassCounts(5)).toThrow(/characteristic/);
  expect(() => api.greenTable(uc).specialize(2)).toThrow(/characteristic-two/);
});

it('keeps simply connected descent under an integral ambient basis change', () => {
  const G = api.rootdatum('3D4sc');
  const W = new api.RootDatum(
    G.W.simpleroots.map((row) => row.map((x, i) => (i === 1 ? x + row[0] : x))),
    G.W.simplecoroots.map((row) => row.map((x, i) => (i === 0 ? x - row[1] : x))),
  );
  const changed = api.spets(W, [1, 3, 2, 0]);
  const actual = api.unipotentClasses(changed, 3);
  expect(actual.group).toBe(W);
  expect(actual.coset).toBe(changed);
  expect(actual.rationalClassCounts(3)).toEqual([1, 1, 2, 1, 1, 1]);
  expect(api.greenTable(actual).scalar.map((row) => row.map(canonicalHalfPolynomial))).toEqual(
    api
      .greenTable(api.unipotentClasses(G, 3))
      .scalar.map((row) => row.map(canonicalHalfPolynomial)),
  );
  expect(api.unipotentValues(actual, 3).scalar).toEqual(api.unipotentValues(G, 3).scalar);
});
