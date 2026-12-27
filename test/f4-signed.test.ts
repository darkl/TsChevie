import { expect, it } from 'vitest';
import {
  CyclotomicHalfPolynomial as Value,
  LaurentPolynomial as Poly,
  q,
  Rational,
  splitF4OrdinaryCatalog,
  type F4JordanClass,
  type SplitF4OrdinaryCatalog,
} from '../src/index.js';

function compare(
  g: SplitF4OrdinaryCatalog,
  column: F4JordanClass,
  expected: readonly Poly[],
  sign: number = 1,
) {
  for (const [i, p] of expected.entries()) {
    expect(
      g.almostValue(25 + i, column),
      column.domain.id + ' ' + column.label + ' A' + (25 + i),
    ).toEqual(Value.of(p.mul(sign)));
  }
}

const zero = Poly.of(0),
  one = Poly.of(1),
  square = q.pow(2);

// The split sign on the two-plane Levi uses a square transvection on
// each active plane. Apply (4) to the elementary flag counts in §8.
for (const qMod12 of [1, 3, 5, 7, 9, 11] as const) {
  it(`resolves the paired linear and symplectic returns at q ≡ ${qMod12} mod 12`, () => {
    const g = splitF4OrdinaryCatalog({ qMod12 });
    const plane = [zero, q, q, zero, q];
    for (const j of [0, 1]) {
      const sign = (-1) ** j,
        suffix = '@' + j;
      // Records 16 and 12. Untwisted complement for both a split
      // pair and a single restriction of scalars from the quadratic field.
      const pair = [q, q.mul(2), q, q, q];
      compare(g, g.classFamily('1.23:1', '2,2' + suffix), pair, sign);
      compare(g, g.classFamily('1.23:s0s2s1s2s3s2s1s0s2', '2' + suffix), pair, sign);
      compare(g, g.classFamily('1.3.23:1', '2,2,2' + suffix), plane, sign);
      compare(
        g,
        g.classFamily('1.3.23:1', '2,11,2' + suffix),
        [square, q.add(square), q, square, q],
        sign,
      );
      // Record 8. The interchange acts on the two compressed blocks,
      // including reversal when Frobenius exchanges the two ends of A3.
      for (const id of ['0.1.21:1', '0.1.21:s2s1s2s3s2s1s2']) {
        compare(g, g.classFamily(id, '4' + suffix), plane, sign);
        compare(
          g,
          g.classFamily(id, '22' + suffix),
          [q.pow(3), square.mul(q.add(1)), square, q.pow(3), square],
          sign,
        );
      }
      // Records 11 and 5. Identity and negative one-cycles have
      // opposite local signs on the regular partition.
      const sp = '(' + ['11', '2'][j] + '),2';
      compare(g, g.classFamily('1.2.23:1', '4' + sp), [zero, q, zero, q, q], sign);
      compare(
        g,
        g.classFamily('1.2.23:1', '211' + sp),
        [q.pow(3), q.pow(3).add(square), q.pow(3), square, square],
        sign,
      );
      compare(g, g.classFamily('1.2.3.23:1', '6' + sp), [zero, zero, zero, zero, q], sign);
      compare(
        g,
        g.classFamily('1.2.3.23:1', '42(11,' + ['11', '2'][j] + '),2'),
        [zero, zero, zero, square, zero],
        sign,
      );
    }
    // §9.1. Four times χ1 on the 42 × 2 support determines the
    // parity of γ, even when the two adjoint marks are the same.
    const chi = g.characters.find((r) => r.label === "phi1,12''")!;
    const companion = g.characterFamily(chi.domain.id, "phi9,6'");
    function delta(c: F4JordanClass) {
      const x = chi.expression(c).terms[0]?.coefficient ?? Value.of(zero);
      const y = companion.expression(c).terms[0]?.coefficient ?? Value.of(zero);
      return x.add(y.scale(-1));
    }
    for (const [i, first] of ['11', '2'].entries()) {
      for (const [j, second] of ['11', '2'].entries()) {
        const c = g.classFamily('1.2.3.23:1', '42(' + first + ',' + second + '),2');
        const sign = (-1) ** (i + (qMod12 - 1) / 2);
        expect(c.transpositionSign).toBe(sign);
        // Theorem 5.3, χ₁ − χ₁₁ on the three involution and
        // order-four supports above the split unipotent x14.
        if (sign === 1) {
          expect(delta(c).scale(-2)).toEqual(Value.of(q.pow(3).add(q)));
        }
        const correction = q.pow(3).mul(sign);
        expect(g.almostValue(30, c)).toEqual(Value.of(correction));
        const expected = square
          .mul((-1) ** j)
          .add(q.mul((-1) ** (i + j) - 1))
          .sub(correction);
        expect(chi.expression(c).terms[0].coefficient.scale(4)).toEqual(Value.of(expected));
        expect(expected.evaluate(qMod12).toBigInt() % 4n).toBe(0n);
      }
    }
    // Record 3. The relative contrast changes sign between adjacent
    // fourth roots, as required by χ1 integrality in §9.1.
    for (const c of g.classes) {
      if (c.mark?.kind === 'dihedral' && c.mark.centralClass === '1') {
        expect(delta(c)).toEqual(Value.of(square));
      }
      if (c.mark?.kind === 'four-cycle') {
        if (c.mark.exponent === 0) {
          expect(delta(c)).toEqual(Value.of(square.mul((-1) ** ((qMod12 - 1) / 2))));
        }
        compare(g, c, [zero, zero, q, zero, q], (-1) ** c.mark.exponent);
      }
    }
  });
}

// Independent matrix of Proposition 8.2. The rows below are in the
// signed order 11., 1.1, .11, 2., .2. Fold them with (4), keeping the
// genuine D8 degree on 531 and the two reflection classes distinct.
it('recovers the five Spin9 signed columns on the two split-flag marks', () => {
  const g = splitF4OrdinaryCatalog({ qMod12: 3 });
  const a = q.mul(q.add(1).pow(2)),
    b = q.pow(3).add(q),
    c = q.mul(q.sub(1).pow(2)),
    d = q.sub(q.pow(3)),
    e = q.pow(4).sub(q.pow(8));
  const P = [
    [a, square.mul(2).add(q), q.pow(4).mul(q.add(1).pow(2)).mul(square.add(1)), one, a],
    [b, q, e, one, d],
    [c, q.sub(square.mul(2)), q.pow(4).mul(q.sub(1).pow(2)).mul(square.add(1)), one, c],
    [d, q, e, one, b],
    [d, q, q.pow(4).mul(square.sub(1).pow(2)), one, d],
  ];
  const weights = [
    [1, 2, 1, 1, 1],
    [-2, 0, -2, 2, 2],
    [1, -2, 1, 1, 1],
    [-2, 0, 2, -2, 2],
    [2, 0, -2, -2, 2],
  ];
  const id = g.semisimple.classes.find((d) => d.type === 'B4')!.id;
  for (const [j, name] of ['522', '531', '22221', '9', '441'].entries()) {
    let scale = new Rational(1, 8);
    if (name === '531') {
      scale = new Rational(1, 4);
    }
    for (const i of [0, 1, 2, 3, 4]) {
      const sum = P.reduce((s, r, k) => s.add(r[j].mul(weights[k][i])), zero);
      const value = Value.of(sum.mul(q)).scale(scale);
      expect(g.almostValue(25 + i, g.classFamily(id, name + '(1)'))).toEqual(value);
      expect(g.almostValue(25 + i, g.classFamily(id, name + '(z)'))).toEqual(value.scale(-1));
    }
  }
  for (const c of g.classes.filter((c) => c.mark?.kind === 'dihedral' && !c.mark.central)) {
    compare(g, c, [zero, zero, zero, zero, zero]);
  }
});
