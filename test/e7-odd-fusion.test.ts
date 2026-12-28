import { expect, it } from 'vitest';
import {
  oddE7Catalog,
  q,
  type OddE7Form,
  type RationalLaurentPolynomial as Fraction,
} from '../src/index.js';

function scaled(v: Fraction, denominator: bigint) {
  if (denominator % v.denominator !== 0n) {
    throw new Error('Unexpected class denominator ' + v.denominator);
  }
  return v.numerator.mul(denominator / v.denominator);
}

// §10. These polynomial counts are obtained from the independent
// degree files on the dual side. Check the class equation separately.
it.each([3, 5, 7] as const)(
  'fuses all four central forms with the expected class counts, residue %i',
  (qMod12) => {
    const bad = Number(qMod12 % 3 === 0);
    const lead = q.pow(7).add(q.pow(6)).add(q.pow(5).mul(2));
    const A = lead
      .add(q.pow(4).mul(5))
      .add(q.pow(3).mul(13))
      .add(q.pow(2).mul(24))
      .add(q.mul(47 - bad))
      .add(59 - 2 * bad);
    const G = lead
      .add(q.pow(4).mul(7))
      .add(q.pow(3).mul(17))
      .add(q.pow(2).mul(35))
      .add(q.mul(71 - bad))
      .add(103 - 4 * bad);
    const F = q
      .pow(4)
      .add(q.pow(3).mul(2))
      .add(q.pow(2).mul(6))
      .add(q.mul(13))
      .add(24 - bad);
    const expected: Record<OddE7Form, typeof q> = {
      adjoint: A.mul(2),
      'simply-connected': G.mul(2),
      simple: A.add(F.mul(3)),
      regular: G.sub(F.mul(3)).mul(q.sub(1)).mul(2),
    };
    // Clear both the Weyl denominator and the index-two lift condition.
    const D = 2n * 2903040n;
    for (const form of ['adjoint', 'regular', 'simply-connected', 'simple'] as const) {
      const group = oddE7Catalog({ form, qMod12 });
      let count = q.mul(0),
        mass = count;
      for (const c of group.classes) {
        const m = scaled(c.multiplicity, D);
        count = count.add(m);
        mass = mass.add(m.mul(scaled(c.classSize, D)));
        if (
          !scaled(c.classSize, D)
            .mul(scaled(c.centralizerOrder, D))
            .equals(scaled(group.order, D * D))
        ) {
          throw new Error('Wrong class index ' + form + ' ' + c.domain.id);
        }
      }
      expect(count.mul(2), form).toEqual(expected[form].mul(D));
      expect(mass, form).toEqual(scaled(group.order, D * D));
    }
  },
  180000,
);

it('fuses the actual diagonal lifts under the central translator at every fixed origin', () => {
  for (const qMod12 of [1, 3, 5, 7, 9, 11] as const) {
    const simple = oddE7Catalog({ form: 'simple', qMod12 });
    const fixed = simple.classes.filter((c) => c.origin !== undefined);
    expect(new Set(fixed.map((c) => c.origin)).size).toBe(16);
    for (const c of fixed) {
      const root = c.origin!;
      // The sole e=3 support among the fixed origins is D₄ on 53.
      const exceptional = root.domain.type === 'A1+A1+D4' && root.label.startsWith('53,');
      const bit = qMod12 % 4 === 3 && !exceptional ? 1 : 0;
      expect(c.translation, root.domain.id + ' ' + root.label).toBe(bit);
      expect(c.column()).toBe(c.column(bit));
      expect(() => c.column(bit === 1 ? 0 : 1)).toThrow(/translation/);
      const selected = c.column();
      if (selected.halfSpin !== undefined) {
        expect(selected.primitiveSector).toBe((qMod12 % 4 === 1 ? 1 : -1) * selected.quadratic!);
      }
      if (c.lift === 1) {
        expect(selected.tripleComparison ?? selected.primitiveSector).toBe(1);
      }
    }
    const coxeter = fixed.filter((c) => c.origin?.coxeter !== undefined);
    expect(coxeter).toHaveLength(6);
    const indices = coxeter.map((c) => c.column().coxeter);
    for (const j of [0, 1, 2, 3]) {
      expect(indices.filter((i) => i === j)).toHaveLength(2 - ((j + Number(qMod12 % 4 === 3)) % 2));
    }
  }
  const adjoint = oddE7Catalog({ form: 'adjoint', qMod12: 5 });
  expect(adjoint.classes.filter((c) => c.column().coxeter !== undefined)).toHaveLength(8);
  const g = oddE7Catalog({ form: 'simply-connected', qMod12: 5 });
  const lifts = g.classes.filter((c) => c.column().coxeter !== undefined);
  expect(lifts).toHaveLength(8);
  expect(lifts.every((c) => c.scalarPeriod === 1)).toBe(true);
}, 180000);
