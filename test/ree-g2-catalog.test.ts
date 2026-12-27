import { expect, it } from 'vitest';
import {
  CyclotomicHalfPolynomial as Poly,
  CyclotomicNumber as C,
  Frobenius,
  q,
  Rational,
  reeG2Catalog,
  ReeG2Frobenius,
  rootdatum,
  type ReeG2TorusName,
} from '../src/index.js';

const one = new Poly([1]);
const Q = Poly.of(q);
const root3 = C.rootOfUnity(12).add(C.rootOfUnity(12, -1));
const r = new Poly([root3], 0.5);
const t = r.scale(new Rational(1, 3));
const plus = Q.add(one);
const minus = Q.add(new Poly([-1]));
const D = Poly.of(q.pow(2).sub(q).add(1));
const order = Poly.of(q.pow(3).mul(q.pow(3).add(1)).mul(q.sub(1)));
function exact(value: Poly) {
  return value.toCanonical(12);
}

it('uses the integral characteristic-three isogeny in the supplied paired basis', () => {
  const f = rootdatum('2G2');
  expect(f).toBeInstanceOf(ReeG2Frobenius);
  expect(f.J).toEqual([
    [0, 3],
    [1, 0],
  ]);
  expect(f.pullback(27)).toEqual([
    [0n, 9n],
    [3n, 0n],
  ]);
  expect(f.pullback(3n ** 71n)[0][1]).toBe(3n ** 36n);
  expect(f.groupOrder(3)).toBe(1512n);
  expect(f.groupOrder(27)).toBe(10073444472n);
  for (const bad of [0, 1, 2, 9, 18, 81]) {
    expect(() => f.pullback(bad)).toThrow();
  }
  expect(() => new ReeG2Frobenius(rootdatum('sl', 3))).toThrow();
  for (const [i, a] of f.W.roots.entries()) {
    const image = f.W.roots[Frobenius(f)(i)];
    expect(image.map((x) => x * f.rootMultipliers[i] + 0)).toEqual([a[1], 3 * a[0] + 0]);
    expect(Frobenius(f)(i, -2)).toBe(i);
  }
  const W = rootdatum(
    [
      [1, 1],
      [0, 1],
    ],
    [
      [3, -1],
      [-5, 2],
    ],
  );
  const shifted = new ReeG2Frobenius(W);
  expect(shifted.J).toEqual([
    [-1, 2],
    [1, 1],
  ]);
  expect(reeG2Catalog(shifted).group.W).toBe(W);
});

// Ward, Brunat Table 15, and GenericCharacterTables.jl data/Tables/2G2/2G2.jl
// at 406ba0d0bc69f8738a03e81a145b96335608d47f. The input parameter there
// is t=3^m. Check exact coefficients in sqrt(Q), Q=3t².
it('matches the individual symbolic degrees and centralizers and both mass identities', () => {
  const g = reeG2Catalog();
  expect(exact(g.order)).toEqual(exact(order));
  expect(exact(g.sqrt3Q)).toEqual(exact(r));
  const u = plus.add(r),
    v = plus.add(r.scale(-1));
  const square = minus.mul(plus);
  const half = t.mul(minus).scale(new Rational(1, 2));
  const degrees = [
    one,
    D,
    Poly.of(q.pow(3)),
    Q.mul(D),
    half.mul(u),
    half.mul(v),
    half.mul(u),
    half.mul(v),
    t.mul(square),
    t.mul(square),
    plus.mul(D),
    square.mul(u),
    minus.mul(D),
    square.mul(v),
  ];
  const centralizers = [
    order,
    Poly.of(q.pow(3)),
    Poly.of(q.pow(2).mul(2)),
    Poly.of(q.pow(2).mul(2)),
    Q.scale(3),
    Q.scale(3),
    Q.scale(3),
    Q.mul(square),
    Q.scale(2),
    Q.scale(2),
    minus,
    v,
    plus,
    u,
  ];
  expect(g.characters.map((f) => exact(f.degree))).toEqual(degrees.map(exact));
  expect(g.classes.map((f) => exact(f.centralizerOrder))).toEqual(centralizers.map(exact));
  for (const families of [g.characters, g.classes]) {
    let total = new Poly([]),
      mass = new Poly([]);
    for (const f of families) {
      total = total.add(f.multiplicity);
      if ('degree' in f) {
        mass = mass.add(f.multiplicity.mul(f.degree).mul(f.degree));
        expect(exact(f.expression(g.classFamily('1')).terms[0].coefficient)).toEqual(
          exact(f.degree),
        );
      } else {
        expect(exact(f.centralizerOrder.mul(f.classSize))).toEqual(exact(order));
        mass = mass.add(f.multiplicity.mul(f.classSize));
      }
    }
    expect(exact(total)).toEqual(exact(Poly.of(q.add(8))));
    expect(exact(mass)).toEqual(exact(order));
  }
});

it('keeps the full small fixed group and all four field-dependent torus domains', () => {
  const g = reeG2Catalog();
  const names: ReeG2TorusName[] = ['R', 'V', 'S', 'W'];
  for (const [size, counts, orders] of [
    [3, [0, 0, 0, 1], [2, 1, 4, 7]],
    [27, [12, 3, 4, 6], [26, 19, 28, 37]],
    [243, [120, 36, 40, 45], [242, 217, 244, 271]],
  ] as const) {
    expect(names.map((n) => g.torus(n).multiplicity.evaluate(size).toBigInt())).toEqual(
      counts.map(BigInt),
    );
    expect(names.map((n) => g.torus(n).order.evaluate(size).toBigInt())).toEqual(
      orders.map(BigInt),
    );
  }
  expect(g.torus('S').moduli.map((x) => x.evaluate(27).toBigInt())).toEqual([14n, 2n]);
  expect(() => g.torus('S').orbit(27, [7, 1])).toThrow();
  expect(() => g.torus('R').orbit(27, [13])).toThrow();
  expect(() => g.torus('V').orbit(3, [0])).toThrow();
  expect(() => g.torus('W').orbit(27, [37])).toThrow();
  expect(() => g.torus('S').orbit(27, [1, 2])).toThrow();
  const zero = g.characterFamily('etaV').expression(g.classFamily('W'));
  expect(zero.terms).toHaveLength(0);
  expect(() => zero.specialize(3, [0], [1])).toThrow();
  expect(() => zero.specialize(9, [1], [1])).toThrow();
  expect(zero.specialize(27, [1], [19]).toBigInt()).toBe(0n);
});

it('pairs the marked lattice lifts with every Weyl translate in either residue of t modulo four', () => {
  const other = new ReeG2Frobenius(
    rootdatum(
      [
        [0, 1],
        [1, 1],
      ],
      [
        [-5, 2],
        [3, -1],
      ],
    ),
  );
  const groups = [reeG2Catalog(), reeG2Catalog(other)];
  for (const g of groups) {
    for (const [size, fieldRoot] of [
      [27, 3],
      [243, 9],
    ]) {
      for (const name of ['R', 'V', 'S', 'W'] as const) {
        const torus = g.torus(name);
        const j = [2],
          k = [3];
        if (name === 'S') {
          j.push(1);
          k.push(1);
        }
        const x = torus.point(size, j);
        const weight = torus.weight(size, k);
        const classes = torus.orbit(size, j);
        const M = torus.order.evaluate(size).toBigInt();
        const dot = (row: readonly number[]) =>
          x.reduce((sum, v, i) => sum.add(v.mul(row[i])), new Rational(0));
        for (const [i, row] of torus.returnMatrix.entries()) {
          expect(dot(row).mul(fieldRoot).sub(x[i]).denominator).toBe(1n);
        }
        expect(new Set(classes.map((v) => v.join(','))).size).toBe(torus.actions.length);
        for (const [index, action] of torus.actions.entries()) {
          const image = action.weyl.map(dot);
          const expected = torus.point(size, classes[index]);
          const pairing = image.reduce((sum, v, i) => sum.add(v.mul(weight[i])), new Rational(0));
          const numerator = action.numerator.reduce(
            (total, row, i) =>
              total +
              row.reduce((n, p, l) => n + p.evaluate(size).toBigInt() * BigInt(k[i] * j[l]), 0n),
            0n,
          );
          expect(pairing.sub(new Rational(numerator, M)).denominator).toBe(1n);
          expect(image.map((v, i) => v.sub(expected[i]).denominator)).toEqual([1n, 1n]);
        }
      }
    }
  }
  expect(() => groups[0].characterFamily('xi1').expression(groups[1].classFamily('J'))).toThrow();
  expect(() =>
    groups[0].characterFamily('xi1').expression(groups[0].classFamily('J')).specialize(3, [1]),
  ).toThrow();
});
