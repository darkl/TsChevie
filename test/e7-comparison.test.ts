import { it, expect } from 'vitest';
import {
  oddE7Comparison,
  CyclotomicHalfPolynomial as Value,
  CyclotomicNumber as Cyc,
  Rational,
} from '../src/index.js';

const slots = [3, 6, 17, 18, 19, 28, 29, 30] as const;

it.each([1, 3, 5, 7, 9, 11] as const)(
  'recovers the two separately oriented residual lines, residue %i',
  (qMod12) => {
    const eta = Cyc.rootOfUnity(4, (3 * ((qMod12 - 1) % 4)) / 2);
    const rho = 1 - 2 * Number(qMod12 % 3 === 2);
    for (const delta of [1, -1] as const) {
      for (const [i, slot] of slots.entries()) {
        for (const j of [0, 1, 2] as const) {
          const label = { qMod12, delta, slot };
          const x = oddE7Comparison(label, {
            fibre: 'E7(a5)',
            order: ([1, 2, 3] as const)[j],
            lift: 0,
          });
          const y = oddE7Comparison(label, { fibre: 'regular-six', cubic: j, lift: 0 });
          expect(x.difference.coefficient(10.5).mul(6)).toEqual(
            eta.mul([2, -1, -3, -1, -2, -3, 2, 2][i] * (1 - 2 * Number(j === 1))),
          );
          const b = [-2, -2, 0, -2, 2, 0, 1, 1][i],
            t = 3 * (Number(slot === 29) - Number(slot === 30));
          const z = Cyc.rootOfUnity(3, j);
          expect(y.difference.coefficient(3.5).mul(6)).toEqual(
            z
              .mul(b + t)
              .add(z.conjugate().mul(b - t))
              .mul(rho)
              .mul(eta),
          );
          const other = oddE7Comparison(label, {
            fibre: 'regular-six',
            cubic: j,
            lift: 1,
            central: true,
          });
          const central = (-1) ** ((delta * qMod12 - 1) / 2);
          expect(other.plus).toEqual(y.minus.scale(central));
          expect(y.plus.add(y.minus)).toEqual(y.parent);
          if (qMod12 % 3 === 0) {
            expect(y.projection.isZero).toBe(true);
          }
        }
      }
    }
  },
);
it('distinguishes the two returns at q=5 and q=3 for the positive Gauss root', () => {
  for (const delta of [1, -1] as const) {
    const m = { fibre: 'regular-six', cubic: 0, lift: 0 } as const;
    const a = oddE7Comparison({ qMod12: 5, delta, slot: 3 }, m).plus.evaluate(5);
    expect(a.a.toString()).toBe(String(-42 * delta));
    expect(a.b.toString()).toBe('40');
    const b = oddE7Comparison({ qMod12: 3, delta, slot: 29 }, m);
    expect(b.plus).toEqual(
      new Value([Cyc.of(delta), Cyc.rootOfUnity(4, -1)], 3).scale(new Rational(1, 6)),
    );
  }
});
