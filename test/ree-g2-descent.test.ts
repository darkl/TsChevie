import { expect, it } from 'vitest';
import {
  CyclotomicHalfPolynomial as P,
  CyclotomicNumber as C,
  Rational,
  reeG2Catalog,
  splitG2Catalog,
  type G2RootArithmetic,
  type ReeG2ClassMark,
  type ReeG2CharacterLabel,
} from '../src/index.js';

const one = new P([1]);
const zero = new P([]);
const r = one.shift(0.5);
const s = C.rootOfUnity(12).add(C.rootOfUnity(12, -1));
const d = r.scale(s.div(3));
const omega = C.rootOfUnity(3);
const i = C.rootOfUnity(4);
const half = new Rational(1, 2);
const exact = (x: P) => x.toCanonical(12);

// In the Geck–Malle order (9). The implementation computes the transform
// from the dihedral symbols, independently of these 36 entries.
it('identifies the six Fourier rows, eigenvalues and Chevie.jl positions', () => {
  const { fourier: f } = reeG2Catalog({ mParity: 0 });
  expect(f.almost).toEqual(['V1', 'V2', 'C-', 'D', 'C+', 'U0']);
  expect(f.characters).toEqual(['xi5', 'xi6', 'xi7', 'xi8', 'xi9', 'xi10']);
  expect(f.chevieIndices).toEqual([5, 7, 2, 6, 3, 4]);
  expect(f.eigenvalues.map((x) => x.toCanonical(12))).toEqual(
    [9, 9, 3, 3, 5, 7].map((k) => C.rootOfUnity(12, k).toCanonical(12)),
  );
  const u = s.mul(2);
  const matrix = [
    [s, s, s, s, u, u],
    [3, -3, 3, -3, 0, 0],
    [u, u, 0, 0, u.neg(), 0],
    [3, -3, -3, 3, 0, 0],
    [0, 0, u.neg(), u.neg(), 0, u],
    [s, s, s.neg(), s.neg(), u, u.neg()],
  ];
  expect(f.matrix.map((row) => row.map((v) => v.mul(6).toCanonical(12)))).toEqual(
    matrix.map((row) => row.map((v) => C.of(v).toCanonical(12))),
  );
});

for (const mParity of [0, 1] as const) {
  // Equations (13)–(14): induction from the fixed group shifts the regular
  // triple by one and leaves the other values of these three rows alone.
  it('agrees with the induced outer restrictions on every family at parity ' + mParity, () => {
    const g = reeG2Catalog({ mParity });
    const eps = 2 * mParity - 1;
    for (const c of g.classes) {
      function xi(label: ReeG2CharacterLabel, column: typeof c = c) {
        return g.characterFamily(label).expression(column).terms[0]?.coefficient ?? zero;
      }
      let shifted = c;
      if (c.label === 'Y') {
        shifted = g.classFamily('YT^-1');
      }
      if (c.label === 'YT') {
        shifted = g.classFamily('Y');
      }
      if (c.label === 'YT^-1') {
        shifted = g.classFamily('YT');
      }
      const first = xi('xi9')
        .add(xi('xi10'))
        .scale(half)
        .add(
          xi('xi5')
            .add(xi('xi6'))
            .add(xi('xi10'))
            .add(xi('xi7').add(xi('xi8')).add(xi('xi9')).scale(-1))
            .scale(i.div(s.mul(2))),
        );
      const difference = xi('xi5', shifted).add(xi('xi6', shifted)).add(first.scale(-1));
      expect(exact(g.shintaniValue('theta1', c))).toEqual(exact(first));
      expect(exact(g.shintaniValue('theta2', c))).toEqual(exact(g.almostValue('D', c).scale(i)));
      expect(exact(g.shintaniValue('theta10', c, 'table-T'))).toEqual(exact(difference));
      expect(exact(g.shintaniValue('theta10', c))).toEqual(exact(difference.scale(eps)));
      expect(exact(g.shintaniValue('theta12[1]', c))).toEqual(exact(xi('xi9', shifted)));
      expect(exact(g.shintaniValue('theta12[-1]', c))).toEqual(exact(xi('xi10', shifted)));
      expect(exact(g.shintaniValue('1', c))).toEqual(exact(one));
      expect(exact(g.shintaniValue('St', c))).toEqual(exact(xi('xi3')));
    }
  });

  it('orders both quadratic pairs and all regular marks at m mod 2 = ' + mParity, () => {
    const g = reeG2Catalog({ mParity });
    const eps = 2 * mParity - 1;
    const gauss = r.scale(i.mul(-eps));
    expect(exact(g.gauss)).toEqual(exact(gauss));
    const split = splitG2Catalog({ characteristic: 3 });
    for (const sign of [1, -1] as const) {
      for (const kind of ['T', 'JT'] as const) {
        const mark: ReeG2ClassMark = { kind, sign };
        const c = g.markedClass(mark);
        const outer = g.shintaniMark(mark);
        expect(g.classFromShintani(outer)).toBe(c);
        if (kind === 'JT') {
          expect(outer).toEqual({ kind: 'eta-h0', sign: eps * sign });
          expect(split.markedClass(g.splitMark(mark)).label).toBe('2,2(2)');
          expect(exact(g.almostValue('D', c))).toEqual(exact(gauss.scale(sign)));
          expect(exact(g.shintaniValue('theta2', c))).toEqual(exact(r.scale(eps * sign)));
          expect(exact(g.shintaniValue('theta10', c))).toEqual(exact(zero));
        } else {
          expect(outer).toEqual(mark);
          expect(split.markedClass(g.splitMark(mark)).label).toBe('G2(a1)_(2)');
          expect(exact(g.almostValue('U0', c))).toEqual(exact(r.mul(gauss).scale(-sign)));
          expect(exact(g.shintaniValue('theta10', c))).toEqual(exact(r.mul(d).scale(i.mul(sign))));
          expect(exact(g.shintaniValue('theta10', c, 'table-T'))).toEqual(
            exact(r.mul(d).scale(i.mul(sign * eps))),
          );
        }
      }
    }
    for (const exponent of [0, 1, 2] as const) {
      const mark: ReeG2ClassMark = { kind: 'Y', exponent };
      const c = g.markedClass(mark);
      expect(g.shintaniMark(mark)).toEqual({ kind: 'Y', exponent: (exponent + 2) % 3 });
      expect(g.classFromShintani(g.shintaniMark(mark))).toBe(c);
      expect(split.markedClass(g.splitMark(mark)).label).toBe(
        ['G2', 'G2_(zeta3)', 'G2_(zeta3^2)'][exponent],
      );
      expect(exact(g.almostValue('C-', c))).toEqual(exact(r.scale(omega.pow(-exponent))));
      expect(exact(g.almostValue('C+', c))).toEqual(exact(r.scale(omega.pow(exponent).neg())));
      expect(exact(g.shintaniValue('theta1', c))).toEqual(exact(d.scale([-1, 2, -1][exponent])));
      expect(exact(g.shintaniValue('theta12[1]', c))).toEqual(
        exact(d.scale(omega.pow(1 - exponent).neg())),
      );
      expect(exact(g.shintaniValue('theta12[-1]', c))).toEqual(
        exact(d.scale(omega.pow(exponent - 1).neg())),
      );
    }
    const xi6 = g.characterFamily('xi6');
    const value = xi6.expression(g.classFamily('T'));
    expect(exact(value.terms[0].coefficient)).toEqual(
      exact(d.mul(one.add(gauss)).scale(half.neg())),
    );
    expect(exact(g.shintaniValue('theta1', g.classFamily('1')))).toEqual(
      exact(d.shift(2).add(d.scale(-1))),
    );
    for (const c of g.classes) {
      expect(exact(g.shintaniValue('theta11', c))).toEqual(exact(g.almostValue('V2', c)));
    }
    const wrong = 3 ** (3 - 2 * mParity);
    expect(() => value.specialize(wrong)).toThrow(/parity/);
    expect(() => g.torus('W').orbit(wrong, [1])).toThrow(/parity/);
    expect(() =>
      g.characterFamily('etaR').expression(g.classFamily('V')).polynomialValue(wrong, [1], [1]),
    ).toThrow(/parity/);
  });
}

it('distinguishes the square class of B(1) from the generic column in the full group at Q=3', () => {
  const g = reeG2Catalog({ mParity: 0 });
  expect(g.tableClass('T')).toBe(g.classFamily('T^-1'));
  expect(g.tableClass('JT^-1')).toBe(g.classFamily('JT'));
  expect(
    g
      .characterFamily('xi6')
      .expression(g.classFamily('T'))
      .specialize(3)
      .a.equals(omega.conjugate()),
  ).toBe(true);
  const w = g.torus('W');
  expect(w.excludedStep.evaluate(3).toBigInt()).toBe(7n);
  expect(w.orbit(3, [1])).toHaveLength(6);
  expect(() => w.orbit(3, [0])).toThrow();
  expect(
    g.characterFamily('etaW').expression(g.classFamily('W')).specialize(3, [1], [1]).toBigInt(),
  ).toBe(1n);
});

// F27 = F3[x]/(x^3−x−1). Tr(1)=Tr(x)=0, Tr(x²)=2.
type Element = readonly [number, number, number];
const field: G2RootArithmetic<Element> = {
  zero: [0, 0, 0],
  one: [1, 0, 0],
  equal: (x, y) => x.every((v, j) => v === y[j]),
  add: ([a, b, c], [x, y, z]) => [(a + x) % 3, (b + y) % 3, (c + z) % 3],
  multiply: ([a, b, c], [x, y, z]) => {
    const t = b * z + c * y,
      u = c * z;
    return [(a * x + t) % 3, (a * y + b * x + t + u) % 3, (a * z + b * y + c * x + u) % 3];
  },
};
it('uses the normalized trace and the two square tests on actual root-group coordinates', () => {
  const g = reeG2Catalog({ mParity: 1 });
  const { one, zero } = field;
  const unipotent = (t: Element, u: Element, v: Element = zero) =>
    g.classFromRoots(27, field, { kind: 'unipotent', t, u, v }).label;
  expect(unipotent(zero, zero)).toBe('1');
  expect(unipotent(zero, zero, one)).toBe('X');
  expect(unipotent(zero, one, one)).toBe('T');
  expect(unipotent(zero, [2, 0, 0])).toBe('T^-1');
  expect(g.classFromRoots(27, field, { kind: 'involution', u: [2, 0, 0] }).label).toBe('JT^-1');
  expect(g.classFromRoots(27, field, { kind: 'involution', u: zero }).label).toBe('J');
  expect(unipotent(one, one)).toBe('Y');
  expect(unipotent(one, [2, 0, 0])).toBe('Y');
  expect(unipotent(one, [0, 0, 1])).toBe('YT^-1');
  // t=x gives t^10 = x²−x. Multiply this by −x² to obtain −x²+1.
  expect(unipotent([0, 1, 0], [1, 0, 2], one)).toBe('YT');
  const h = reeG2Catalog({ mParity: 0 });
  expect(
    h.classFromRoots(3, field, { kind: 'unipotent', t: one, u: [2, 0, 0], v: zero }).label,
  ).toBe('YT');
  expect(() => h.classFromRoots(3, field, { kind: 'involution', u: [0, 1, 0] })).toThrow();
  expect(() => g.classFromRoots(3, field, { kind: 'involution', u: one })).toThrow();
  expect(() => g.markedClass({ kind: 'T', sign: 0 as 1 })).toThrow();
  expect(() => g.shintaniMark({ kind: 'Y', exponent: 3 as 1 })).toThrow();
});
