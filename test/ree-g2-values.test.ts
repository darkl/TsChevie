import { expect, it } from 'vitest';
import {
  CyclotomicHalfPolynomial as P,
  CyclotomicNumber as C,
  Rational,
  reeG2Catalog,
  type ReeG2CharacterLabel,
  type ReeG2ClassLabel,
  type ReeG2TorusName,
} from '../src/index.js';

const one = new P([1]);
const Q = one.shift(1);
const root3 = C.rootOfUnity(12).add(C.rootOfUnity(12, -1));
const s = new P([root3], 0.5);
const t = s.scale(new Rational(1, 3));
const z = C.rootOfUnity(3);
const b = z.sub(z.conjugate());
const half = new Rational(1, 2);
const g = reeG2Catalog();
function exact(p: P) {
  return p.toCanonical(12);
}
function expression(row: ReeG2CharacterLabel, column: ReeG2ClassLabel) {
  return g.characterFamily(row).expression(g.classFamily(column));
}

// GenericCharacterTables.jl, data/Greenfunctions/2G2/2G2.jl at 7b4e6e01.
// SHA-256 8f31e5f1fb8e19a7ffc05a318f8da594f03d1fe6c996c370e7eb1ee5dfc670f6
// q there is √Q. Torus order T₁,T₂,T₃,T₄ is R,S,W,V.
it('recovers the four principal Green functions, with both irrational branches', () => {
  const names: ReeG2TorusName[] = ['R', 'S', 'W', 'V'];
  const square = one.shift(2).add(one.scale(-1));
  const d = one.shift(2).add(Q.scale(-1)).add(one);
  const u = Q.add(one).add(s),
    v = Q.add(one).add(s.scale(-1));
  const rows = [
    [Q.add(one).mul(d), one, one],
    [one.add(Q.scale(-1)).mul(d), one.add(Q.scale(-2)), one],
    [square.mul(v).scale(-1), v, one.add(s.scale(-1))],
    [square.mul(u).scale(-1), u, one.add(s)],
  ];
  for (const [i, name] of names.entries()) {
    const [degree, x, c] = rows[i];
    expect(
      (['1', 'X', 'T', 'T^-1', 'Y', 'YT', 'YT^-1'] as const).map((label) =>
        exact(g.greenValue(name, label)),
      ),
    ).toEqual([degree, x, c, c, one, one, one].map(exact));
  }
});

// GenericCharacterTables.jl data/Tables/2G2/2G2.jl, q₀=t.
// Check exact signed coefficients before any field is supplied.
it('orders Ward’s conjugate pairs on both unipotent and mixed classes', () => {
  const plus = t.scale(-1).add(t.mul(t).scale(b));
  const mixed = one.add(t.scale(b.neg())).scale(half);
  const omega = t.scale(z.conjugate());
  for (const [label, c, j, y] of [
    ['xi5', plus.scale(half), mixed, omega],
    ['xi6', plus.scale(half), mixed.scale(-1), omega],
    ['xi9', plus, new P([]), omega.scale(-1)],
  ] as const) {
    for (const [column, value] of [
      ['T', c],
      ['JT', j],
      ['YT', y],
    ] as const) {
      const terms = expression(label, column).terms;
      if (value.isZero) {
        expect(terms).toHaveLength(0);
      } else {
        expect(terms.map((term) => exact(term.coefficient))).toEqual([exact(value)]);
      }
    }
  }
  const xi = g.characterFamily('xi5');
  expect(xi.uniform).toBe(false);
  expect(exact(xi.uniformExpression(g.classFamily('T')).terms[0].coefficient)).toEqual(
    exact(t.scale(half.neg())),
  );
  expect(xi.uniformExpression(g.classFamily('YT')).terms).toHaveLength(0);
  expect(
    expression('xi5', 'T^-1').specialize(27).a.equals(expression('xi7', 'T').specialize(27).a),
  ).toBe(true);
});

it('keeps the signed cyclic Weyl sums and the two-coordinate exponents symbolic', () => {
  for (const [name, sign, roots] of [
    ['R', 1, [one]],
    ['V', -1, [one, s.add(one.scale(-1)), s.add(one.scale(-2))]],
    ['W', -1, [one, s.add(one), s.add(one.scale(2))]],
  ] as const) {
    const terms = expression(`eta${name}`, name).terms;
    const expected = roots
      .flatMap((p) => [p, p.scale(-1)])
      .map((p) => JSON.stringify(exact(p)))
      .sort();
    expect(terms.map((x) => JSON.stringify(exact(x.theta.numerator[0][0]))).sort()).toEqual(
      expected,
    );
    for (const term of terms) {
      expect(exact(term.coefficient)).toEqual(exact(one.scale(sign)));
      expect(exact(term.theta.denominator)).toEqual(exact(g.torus(name).order));
    }
  }
  const terms = expression('etaS', 'S').terms;
  expect(terms).toHaveLength(6);
  const sums = terms.map(({ theta }) =>
    theta.numerator
      .flat()
      .map((x) => ((x.evaluate(27).toBigInt() % 28n) + 28n) % 28n)
      .join(','),
  );
  expect(sums.sort()).toEqual(
    ['2,0,0,14', '26,0,0,14', '8,14,14,14', '20,14,14,14', '10,14,14,0', '18,14,14,0'].sort(),
  );
  expect(expression('etaS', 'J').terms).toHaveLength(3);
  expect(expression('xi4', 'S').terms).toHaveLength(3);
});

// ATLAS via CTblLib 1.3.11, ctoline1.tbl L2(8).3. Columns follow its
// power maps, with a simultaneous choice of conjugate generators.
it('recovers all eleven rows of the full fixed group at Q=3', () => {
  const labels: ReeG2ClassLabel[] = [
    '1',
    'J',
    'X',
    'W',
    'Y',
    'T',
    'T^-1',
    'JT',
    'JT^-1',
    'YT^-1',
    'YT',
  ];
  const rows = g.characters.filter((r) => r.multiplicity.evaluate(3).toBigInt() !== 0n);
  const table = rows.map((r) =>
    labels.map(
      (l) =>
        r
          .expression(g.classFamily(l))
          .specialize(3, r.domain?.moduli.map(() => 1) ?? [], l === 'W' ? [1] : []).a,
    ),
  );
  const powers = [0, 0, 0, 0, 0, 1, 2, 1, 2, 1, 2];
  const expected = [
    powers.map(() => 1),
    [7, -1, -2, 0, 1, 1, 1, -1, -1, 1, 1],
    [8, 0, -1, 1, -1, 2, 2, 0, 0, -1, -1],
  ].flatMap((base) => [0, 1, 2].map((k) => base.map((x, i) => z.pow(k * powers[i]).mul(x))));
  expected.push(
    [21, -3, 3, 0, 0, 0, 0, 0, 0, 0, 0].map(C.of),
    [27, 3, 0, -1, 0, 0, 0, 0, 0, 0, 0].map(C.of),
  );
  expect(table).toHaveLength(expected.length);
  const orders = [1512, 24, 27, 7, 9, 18, 18, 6, 6, 9, 9];
  expect(labels.map((l) => g.classFamily(l).centralizerOrder.evaluate(3).toBigInt())).toEqual(
    orders.map(BigInt),
  );
  for (const row of table) {
    expect(expected.filter((v) => v.every((a, i) => row[i].equals(a)))).toHaveLength(1);
    for (const other of table) {
      const product = row.reduce(
        (sum, a, i) => sum.add(a.mul(other[i].conjugate()).mul(new Rational(1, orders[i]))),
        C.of(0),
      );
      expect(product.equals(Number(row === other))).toBe(true);
    }
  }
});

// CTblLib 1.3.11 ctoatres.tbl, R(27), with T and JT tied by squaring.
// The generators of the order-37 classes are compared up to rational orbit.
it('checks both parts of the involution centralizer and the order-37 Gauss period at Q=27', () => {
  const value = (r: ReeG2CharacterLabel, c: ReeG2ClassLabel, k: number[] = [], j: number[] = []) =>
    expression(r, c).specialize(27, k, j).a;
  const x = z.mul(2).sub(z.conjugate());
  expect(value('xi6', '1').toBigInt()).toBe(741n);
  expect(value('xi6', 'T').equals(x.mul(3))).toBe(true);
  expect(value('xi6', 'JT').equals(x)).toBe(true);
  expect(value('xi6', 'YT^-1').equals(z.mul(3))).toBe(true);
  expect(value('xi9', 'T').equals(x.mul(6))).toBe(true);
  expect(value('xi9', 'Y').toBigInt()).toBe(-3n);
  for (const [k, j, jt] of [
    [1, -26, 1],
    [2, 78, -3],
  ]) {
    expect(value('etaS', 'J', [k, 0]).toBigInt()).toBe(BigInt(j));
    expect(value('etaS', 'JT', [k, 0]).toBigInt()).toBe(BigInt(jt));
  }
  const period = [1, 10, 11, 26, 27, 36].reduce((sum, i) => sum.sub(C.rootOfUnity(37, i)), C.of(0));
  expect(value('etaW', 'W', [1], [1]).equals(period)).toBe(true);
});

// Ordinary generic source, data/Tables/2G2/2G2.jl at q₀=3, columns
// 1,X,T,T⁻¹,Y,YT,YT⁻¹,J,JT,JT⁻¹,R,V,S,W. Use all parameters equal
// to one, including the binary indices. Conjugate rows share the fixture.
it('checks one representative of every generic row and column family at Q=27', () => {
  const period = (order: number, exponents: readonly number[]) =>
    exponents.reduce((a, n) => a.add(C.rootOfUnity(order, n)), C.of(0));
  const mixed = z.mul(2).sub(z.conjugate());
  const h = mixed.mul(3);
  const y = z.mul(3);
  const regular = [3, y.conjugate(), y];
  const fifth = [
    1443,
    -15,
    h,
    h.conjugate(),
    ...regular,
    -13,
    mixed.neg(),
    mixed.neg().conjugate(),
    0,
    -1,
    1,
    0,
  ].map(C.of);
  const sixth = [
    741,
    12,
    h,
    h.conjugate(),
    ...regular,
    13,
    mixed,
    mixed.conjugate(),
    0,
    0,
    -1,
    1,
  ].map(C.of);
  const ninth = [
    2184,
    -3,
    h.mul(2),
    h.mul(2).conjugate(),
    -3,
    y.neg().conjugate(),
    y.neg(),
    0,
    0,
    0,
    0,
    -1,
    0,
    1,
  ].map(C.of);
  const rows: Record<ReeG2CharacterLabel, readonly (number | C)[]> = {
    xi1: Array<number>(14).fill(1),
    xi2: [703, -26, 1, 1, 1, 1, 1, -1, -1, -1, -1, 0, -1, 0],
    xi3: [19683, 0, 0, 0, 0, 0, 0, 27, 0, 0, 1, -1, -1, -1],
    xi4: [18981, 27, 0, 0, 0, 0, 0, -27, 0, 0, -1, 0, 1, 0],
    xi5: fifth,
    xi6: sixth,
    xi7: fifth.map((c) => c.conjugate()),
    xi8: sixth.map((c) => c.conjugate()),
    xi9: ninth,
    xi10: ninth.map((c) => c.conjugate()),
    etaR: [19684, 1, 1, 1, 1, 1, 1, -28, -1, -1, period(26, [1, -1]), 0, 0, 0],
    etaV: [
      26936,
      -37,
      -10,
      -10,
      -1,
      -1,
      -1,
      0,
      0,
      0,
      0,
      period(19, [1, 8, 7, -1, -8, -7]).neg(),
      0,
      0,
    ],
    etaS: [
      18278,
      53,
      -1,
      -1,
      -1,
      -1,
      -1,
      -26,
      1,
      1,
      0,
      0,
      period(28, [16, 10, 22, 12, 18, 6]).neg(),
      0,
    ],
    etaW: [
      13832,
      -19,
      8,
      8,
      -1,
      -1,
      -1,
      0,
      0,
      0,
      0,
      0,
      0,
      period(37, [1, 11, 10, -1, -11, -10]).neg(),
    ],
  };
  for (const row of g.characters) {
    const k = row.domain?.moduli.map(() => 1) ?? [];
    for (const [i, column] of g.classes.entries()) {
      const j = column.domain?.moduli.map(() => 1) ?? [];
      const value = row.expression(column).specialize(27, k, j);
      expect(value.b.isZero).toBe(true);
      expect(value.a.equals(rows[row.label][i]), row.label + ' on ' + column.label).toBe(true);
    }
  }
});
