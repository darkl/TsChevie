import { expect, it } from 'vitest';
import { q } from '../src/index.js';
import { ambient, minuscule } from '../src/unipotent/class-functions/irreducible/e7/Reflection.js';
import { rotationPolynomial } from '../src/unipotent/class-functions/irreducible/half-spin/HalfSpinCalibration.js';
import { typeAGreenValue } from '../src/unipotent/type-a/TypeAGreenValues.js';

function dot(a: readonly number[], b: readonly number[]): number {
  return a.reduce((s, x, i) => s + x * b[i], 0);
}

// Formal weights, so no trace in characteristic three is mistaken
// for a signed integer. Positions are the four powers of i.
it('separates the two Spin lifts of the connected A₇ swap on the minuscule orbit', () => {
  const weights = minuscule.reps.map((w) =>
    ambient.cartan.map((_, i) => ambient.roots[w.indexOf(i)][6]),
  );
  expect(new Set(weights.map((v) => v.join())).size).toBe(56);
  function spectrum(exponent: (v: readonly number[], beta: number) => number) {
    const counts = [0, 0, 0, 0];
    for (const v of weights) {
      const beta = dot(v, [2, 2, 3, 4, 3, 2, 1]);
      counts[((exponent(v, beta) % 4) + 4) % 4]++;
    }
    return counts;
  }
  // A₇ on 0,1,3,...,7. The swap has four eigenvalues i and four −i.
  const swap = spectrum((v, beta) => dot([-beta, v[0], ...v.slice(2)], [1, 2, 3, 4, 3, 2, 1]));
  expect(swap).toEqual([32, 0, 24, 0]);
  // D₆ on 7,6,5,4,3,2. Quarter turns (3,3,3,3,3,1)/4,
  // optionally translated by the vector kernel, and β/4.
  for (const k of [0, 4]) {
    const lift = spectrum(
      (v, beta) =>
        beta +
        dot(
          [7, 6, 5, 4, 3, 2].map((i) => v[i - 1]),
          [3 + k, 6 + k, 9 + k, 12 + k, 7 + k / 2, 8 + k / 2],
        ),
    );
    expect(lift).toEqual(k === 4 ? swap : [24, 0, 32, 0]);
  }
});

it('projects the quadratic regular pair to the same positive polynomial at 44 on both returns', () => {
  function entry(frobenius: 1 | -1, cycles: number[]) {
    return typeAGreenValue({ degree: 1, frobenius, partition: [2, 2] }, cycles);
  }
  // §8.3, clearing the two projector denominators after the q² shift.
  const split = entry(1, [1, 1, 1, 1])
    .mul(q.sub(1).pow(2))
    .add(entry(1, [2, 1, 1]).mul(q.pow(2).sub(1)).mul(2))
    .add(entry(1, [2, 2]).mul(q.add(1).pow(2)));
  const exchanged = entry(-1, [2, 2])
    .mul(q.pow(2).sub(1))
    .add(entry(-1, [4]).mul(q.pow(2).add(1)));
  const factor = q.pow(3).mul(q.add(1));
  expect(split).toEqual(factor.mul(4));
  expect(exchanged).toEqual(factor.mul(2));
});

it('evaluates the D₆ rotation trace by collision type on every residue modulo eight', () => {
  for (const residue of [1, 3, 5, 7] as const) {
    for (const omega of [1, -1] as const) {
      const gamma = omega * (-1) ** ((residue - 1) / 2);
      const Q = q.sub(gamma);
      // Subtract the generic trace on both cosets. Only the fixed
      // five-plane and the equal reciprocal pairs contribute.
      const sum = q
        .pow(4)
        .sub(1)
        .mul(4)
        .add(Q.sub(2).mul(q.pow(2).sub(1)).mul(2))
        .add(Q.sub(4).mul(q.mul(gamma).sub(1)).mul(2));
      const expected =
        gamma === 1 ? q.pow(2).mul(4).add(q.mul(10)).add(12) : q.pow(2).mul(4).sub(q.mul(6)).add(4);
      expect(sum).toEqual(expected.mul(Q.pow(2)));
      const { rotationTrace } = rotationPolynomial(3, omega, 0, 1, residue);
      expect(rotationTrace.denominator).toBe(1n);
      expect(rotationTrace.numerator).toEqual(expected);
    }
  }
});
