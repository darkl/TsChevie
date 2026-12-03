import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import * as api from '../src/index.js';
import { trialityCharacterData, trialityFourier } from '../src/unipotent/TrialityCharacters.js';
import { canonicalHalfPolynomial } from './fixtures/verify-symplectic-values.mjs';
import {
  verifyTrialityCase,
  verifyTrialityInventory,
  verifyTrialityLiterature,
} from './fixtures/verify-triality-values.mjs';

const fixture = JSON.parse(
  readFileSync(new URL('./fixtures/oracles/triality-values.json', import.meta.url), 'utf8'),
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

it('keeps odd-characteristic simply connected triality descent explicit', () => {
  expect(() => api.greenTable(api.rootdatum('3D4sc'), 3)).toThrow(/connected center/);
  expect(() => api.unipotentValues(api.rootdatum('3D4sc'), 3)).toThrow(/connected center/);
});
