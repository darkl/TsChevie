import { expect, it, vi } from 'vitest';
import * as kernel from '../src/unipotent/green/GreenKernel.js';
import { readFixture } from './fixtures/FixtureIO.ts';
import * as api from '../src/index.js';
import {
  deligneLusztigCycleFixture,
  verifyDeligneLusztigCycleCase,
  verifyExistingCycleGreen,
} from './fixtures/verify-deligne-lusztig-cycles.ts';

for (const c of deligneLusztigCycleFixture().cases) {
  it(c.name + ': exact nonempty mixed value and all separate Green contributions', () => {
    verifyDeligneLusztigCycleCase(api, c);
  });
  if (c.character.every((v) => v === 0)) {
    it(
      c.name + ': existing exact Green coefficients are the independent quadratic-field control',
      () => {
        verifyExistingCycleGreen(api, c);
      },
    );
  }
}

for (const length of [3, 5]) {
  for (const q of [2, 3]) {
    it(`length-${length} A1 orbit at q=${q}: return-field Green coefficients and both stable supports`, () => {
      const H = api.rootdatum('pgl', 2);
      const G = Array.from({ length }, () => H).reduce((a, b) => a.product(b));
      const F = api.spets(
        G,
        Array.from({ length }, (_, i) => (i + 1) % length),
      );
      const mixed = api.mixedClasses(api.rationalSemisimpleClasses(F, api.ss(G), q));
      expect(mixed.classes).toHaveLength(2);
      for (const word of [[], [0]]) {
        const torus = api.subspets(F, [], word);
        for (const selected of [0, 1]) {
          const result = api.deligneLusztigMixedValue(mixed, torus, selected);
          expect(result.terms).toHaveLength(1);
          let expected = 1n;
          let polynomial: readonly (readonly [number, readonly string[]])[] = [[0, ['1']]];
          if (selected === 0) {
            let sign = 1;
            if (word.length !== 0) {
              sign = -1;
            }
            expected = 1n + BigInt(sign) * BigInt(q) ** BigInt(length);
            polynomial = [
              [0, ['1']],
              [2 * length, [String(sign)]],
            ];
          }
          expect(result.terms[0].green.toCanonical(1)).toEqual(polynomial);
          expect(result.value.toBigInt()).toBe(expected);
          expect(result.mixed.connectedCentralizer.F).toEqual(mixed.connectedCentralizer.F);
        }
      }
    });
  }
}

for (const reversed of [false, true]) {
  it(`exchanged A2 factors with intermediate reversal=${reversed}: noncommuting ordered returns`, () => {
    const H = api.rootdatum('pgl', 3);
    const G = H.product(H);
    let action = [2, 3, 0, 1];
    let words = [[], [0, 3], [0, 2, 3]];
    if (reversed) {
      action = [3, 2, 1, 0];
      words = [[], [0, 2], [0, 3, 2]];
    }
    const F = api.spets(G, action);
    const mixed = api.mixedClasses(api.rationalSemisimpleClasses(F, api.ss(G), 2));
    const independent = readFixture(
      'value-central-torus-green.json',
      new URL('./fixtures/oracles/value-central-torus-green.json', import.meta.url),
    ).cases[1];
    const returnRows = [0, 2, 1];
    for (const [i, word] of words.entries()) {
      const torus = api.subspets(F, [], word);
      for (const selected of [0, 1, 2]) {
        const result = api.deligneLusztigMixedValue(mixed, torus, selected);
        const expected = independent.green[returnRows[i]][3 + selected].map(([e, c]) => [2 * e, c]);
        expect(result.terms).toHaveLength(1);
        expect(result.terms[0].green.toCanonical(1)).toEqual(expected);
      }
    }
  });
}

it('keeps unsupported within-factor return twists explicit without constructing Green matrices', () => {
  const H = api.rootdatum('pgl', 3);
  const G = H.product(H);
  const F = api.spets(G, [2, 3, 1, 0]);
  const mixed = api.mixedClasses(api.rationalSemisimpleClasses(F, api.ss(G), 2));
  const torus = api.subspets(F, []);
  const blocked = vi.spyOn(kernel, 'greenFactorization').mockImplementation((): never => {
    throw new Error('Unexpected Green matrix');
  });
  try {
    expect(() => api.deligneLusztigMixedValue(mixed, torus)).toThrow(
      /split root Frobenius on the return factor/,
    );
    expect(blocked).not.toHaveBeenCalled();
  } finally {
    blocked.mockRestore();
  }
});

it('normalizes a three-cycle in a coupled PGL6 connected centralizer through its connected central torus', () => {
  const G = api.rootdatum('pgl', 6);
  const s = api.ss(G, [0, new api.Rational(2, 3), 0, new api.Rational(2, 3), 0]);
  const splitting = api.rationalSemisimpleClasses(G, s, 4);
  const mixed = api.mixedClasses(splitting, 1);
  expect(mixed.classes).toHaveLength(2);
  for (const [word, points, values] of [
    [[0, 1, 3, 4], 3, [585n, 9n]],
    [[0, 1, 2, 3, 4], 1, [-189n, 3n]],
  ] as const) {
    const torus = api.subspets(G, [], word);
    for (const selected of [0, 1]) {
      const result = api.deligneLusztigMixedValue(mixed, torus, selected);
      expect(result.intersection.points).toHaveLength(points);
      expect(result.terms).toHaveLength(3 * points);
      expect(result.value.toBigInt()).toBe(values[selected]);
      let expectedGreen: readonly (readonly [number, readonly string[]])[] = [[0, ['1']]];
      if (selected === 0) {
        let sign = '1';
        if (points === 1) {
          sign = '-1';
        }
        expectedGreen = [
          [0, ['1']],
          [6, [sign]],
        ];
      }
      for (const term of result.terms) {
        expect(term.green.toCanonical(1)).toEqual(expectedGreen);
        expect(term.weight.equals(1)).toBe(true);
        expect(term.transport.centralizerTorus.parent).toBe(mixed.connectedCentralizer);
      }
      expect(result.mixed.connectedCentralizer.W.rank).toBe(5);
    }
  }
});

for (const form of ['pso-', 'so-', 'spin-'] as const) {
  it(`${form}4: native ordinary rows retain their actual rational-component columns`, () => {
    const F = api.rootdatum(form, 4);
    const mixed = api.mixedClasses(api.rationalSemisimpleClasses(F, api.ss(F.W), 3));
    const green = api.greenTable(mixed.unipotentClasses, { exact: true, fieldSize: 3 });
    for (const [row, word] of [[], [0]].entries()) {
      const torus = api.subspets(F, [], word);
      for (const selected of mixed.classes) {
        const result = api.deligneLusztigMixedValue(mixed, torus, selected);
        expect(result.terms).toHaveLength(1);
        const term = result.terms[0];
        expect(term.green.toCanonical(1)).toEqual(
          green.scalar[row][term.greenColumn].toCanonical(1),
        );
        expect(result.mixed.unipotentClasses).toBe(mixed.unipotentClasses);
      }
    }
  });
}
