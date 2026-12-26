import { expect, it } from 'vitest';
import * as api from '../src/index.js';

const { CyclotomicHalfPolynomial: Polynomial, CyclotomicNumber, Rational, q } = api;
const i = CyclotomicNumber.rootOfUnity(4);
const zero = new Polynomial([]);
type Sign = 1 | -1;

function cuspidal(
  height: number,
  field: number,
  referenceLift: Sign = 1,
): api.CuspidalSpinCharacter {
  return api.cuspidalSpinCharacter(field, {
    height,
    multiplier: new Rational(1, field - 1),
    referenceLift,
  });
}

function mixed(
  plus: readonly number[],
  minus: readonly number[],
  sign: Sign = 1,
): api.CuspidalSpinPoint {
  const opposite = -sign as Sign;
  return {
    primary: [
      { eigenvalue: 1, partition: plus, signs: plus.map(() => sign) },
      { eigenvalue: -1, partition: minus, signs: minus.map(() => opposite) },
    ],
    spinor: 1,
    lift: 1,
  };
}

// Section 23. The two sign spaces change places at heights two and four.
const cases = [
  { h: 1, point: mixed([3], [5, 1]), delta: new Polynomial([i.mul(2)], 2) },
  { h: 2, point: mixed([9, 5, 1], [7, 3]), delta: new Polynomial([i.mul(4)], 10) },
  { h: 3, point: mixed([11, 7, 3], [13, 9, 5, 1]), delta: new Polynomial([8], 28) },
  { h: 4, point: mixed([17, 13, 9, 5, 1], [15, 11, 7, 3]), delta: new Polynomial([16], 60) },
];

it('selects the one-row symbol and evaluates the adjacent triangular support in either phase', () => {
  for (const { h, point, delta } of cases) {
    for (const field of [3, 5, 7, 9, 25, 27]) {
      const row = cuspidal(h, field);
      expect(row.fieldSize).toBe(BigInt(field));
      expect(row.dimension).toBe(4 * h * (h + 1) + 1);
      expect(row.coveringSign).toBe(-1);
      expect(row.symbol.rows).toEqual([Array.from({ length: 2 * h + 1 }, (_, j) => j), []]);
      expect(row.symbol).toEqual(row.ordinary.symbol);
      expect(row.reference).toEqual(point);
      expect(row.coefficient).toEqual(delta);
      const trace = row.trace(point);
      expect(trace.terms.map((t) => t.mark)).toEqual([1]);
      expect(trace.difference).toEqual(delta);
      expect(row.values(point)).toEqual([
        delta.scale(new Rational(1, 2)),
        delta.scale(new Rational(-1, 2)),
      ]);
      expect(row.trace({ ...point, primary: [...point.primary].reverse() }).difference).toEqual(
        delta,
      );
    }
  }
});

it('transports the volume and spinor marks together and changes order with the reference lift', () => {
  const point = mixed([9, 5, 1], [7, 3], -1);
  for (const referenceLift of [1, -1] as const) {
    const row = cuspidal(2, 9, referenceLift);
    expect(row.reference.lift).toBe(referenceLift);
    expect(row.trace(row.reference).difference).toEqual(row.coefficient);
    for (const spinor of [1, -1] as const) {
      for (const lift of [1, -1] as const) {
        const trace = row.trace({ ...point, spinor, lift });
        const sign = referenceLift * spinor * lift;
        expect(trace.difference).toEqual(new Polynomial([i.mul(4 * sign)], 10));
        expect(trace.column(row.trace(row.reference))).toEqual(new Polynomial([16 * sign], 20));
      }
    }
  }
});

it('excludes the other two triangular decompositions in dimension 81 and incompatible primitive marks', () => {
  const large = cuspidal(4, 5);
  for (const point of [
    mixed([9, 5, 1], [21, 17, 13, 9, 5, 1]),
    mixed([3], [23, 19, 15, 11, 7, 3]),
  ]) {
    expect(large.trace(point).terms).toEqual([]);
    expect(large.values(point)).toEqual([zero, zero]);
  }
  const row = cuspidal(2, 7);
  const off: api.SignedSpinFixed[] = [
    { eigenvalue: 1, partition: [9, 5, 1], signs: [1, -1, -1] },
    { eigenvalue: 1, partition: [9, 5, 1], signs: [-1, -1, -1] },
    { eigenvalue: 1, partition: [7, 5, 3], signs: [1, 1, 1] },
  ];
  for (const block of off) {
    const point = { ...row.reference, primary: [block, row.reference.primary[1]] };
    expect(row.trace(point).difference).toEqual(zero);
    expect(row.values(point)).toEqual([zero, zero]);
  }
  const free: api.SignedSpinPrimary = {
    phase: new Rational(1, 6),
    degree: 1,
    sign: 1,
    partition: [4],
  };
  const positive: api.SignedSpinFixed = { eigenvalue: 1, partition: [17], signs: [1] };
  expect(row.trace({ primary: [positive, free], spinor: 1, lift: 1 }).difference).toEqual(zero);
});

// CTblLib 1.3.9, 2.O9(3), the two rows of degree 838656. Columns 234 and
// 235 over projective column 162 square to 120, the negative lift of 119.
// A table pair alone does not select the orientation of the volume.
it('checks both covering columns and their common square against the faithful Spin₉ pair', () => {
  const row = cuspidal(1, 3);
  const [x, y] = row.values(row.reference);
  expect([x.evaluate(3).a, y.evaluate(3).a]).toEqual([i.mul(9), i.mul(-9)]);
  expect(row.values({ ...row.reference, lift: -1 })).toEqual([y, x]);
  const trace = row.trace(row.reference);
  expect(trace.column(trace).evaluate(3).toBigInt()).toBe(324n);
  const square: api.CuspidalSpinPoint = {
    primary: [{ eigenvalue: 1, partition: [5, 3, 1], signs: [-1, 1, -1] }],
    spinor: 1,
    lift: -1,
  };
  const [a, b] = row.values(square, '531(11,2)');
  expect(a).toEqual(b);
  expect(a.evaluate(3).toBigInt()).toBe(-27n);
  expect(a.add(b)).toEqual(row.ordinary.unipotent('531(11,2)', -1));
});

it('evaluates the two cuspidal degrees from a single covering mark', () => {
  const row = cuspidal(1, 3);
  const identity: api.CuspidalSpinPoint = {
    primary: [{ eigenvalue: 1, partition: Array.from({ length: 9 }, () => 1), signs: [1] }],
    spinor: 1,
    lift: 1,
  };
  let reads = 0;
  const [a, b] = row.values(
    {
      ...identity,
      get lift(): Sign {
        reads++;
        return identity.lift;
      },
    },
    '111111111',
  );
  expect(reads).toBe(1);
  expect(a).toEqual(b);
  expect(a.scale(2)).toEqual(row.ordinary.unipotent('111111111'));
  expect(a.evaluate(3).toBigInt()).toBe(838656n);
});

// For distinct odd chains the reductive factors are copies of O₁ with
// product determinant one. Recover the unipotent dimension by columns.
function vectorCentralizer(
  primary: readonly api.SignedSpinPrimary[],
): api.CyclotomicHalfPolynomial {
  let chains = 0;
  let squares = 0;
  for (const { partition } of primary) {
    chains += partition.length;
    for (let j = 1; j <= partition[0]; j++) {
      squares += partition.filter((length) => length >= j).length ** 2;
    }
  }
  return Polynomial.of(q.pow((squares - chains) / 2).mul(2n ** BigInt(chains - 1)));
}

it('has residual Gram matrix (δᵢⱼ−1/2) in the faithful sector after weighting both lifts', () => {
  for (const h of [1, 2, 3, 4, 6, 10]) {
    const row = cuspidal(h, 9);
    const centralizer = vectorCentralizer(row.reference.primary);
    for (const a of [0, 1] as const) {
      for (const b of [0, 1] as const) {
        let entry = zero;
        for (const lift of [1, -1] as const) {
          const pair = row.values({ ...row.reference, lift });
          const v = pair[b];
          const conjugate = new Polynomial(
            v.coefficients.map((c) => c.conjugate()),
            v.valuation,
          );
          entry = entry.add(pair[a].mul(conjugate));
        }
        let numerator = 1;
        if (a !== b) {
          numerator = -1;
        }
        expect(entry.scale(2).toCanonical(1)).toEqual(centralizer.scale(numerator).toCanonical(1));
      }
    }
  }
});

it('requires a pure nonsquare return, a vector in Ω and both rational signs', () => {
  for (const h of [0, 1.5, -1, Number.MAX_SAFE_INTEGER]) {
    expect(() => cuspidal(h, 3)).toThrow(RangeError);
  }
  expect(() => cuspidal(1, 4)).toThrow(RangeError);
  expect(() => cuspidal(1, 15)).toThrow(RangeError);
  expect(() =>
    api.cuspidalSpinCharacter(5n, { height: 1, multiplier: new Rational(1, 2) }),
  ).toThrow(/nonsquare/);
  const row = cuspidal(1, 3);
  const point = row.reference;
  expect(() => row.trace({ ...point, lift: 0 as Sign })).toThrow(/lift/);
  expect(() => row.trace({ ...point, spinor: 0 as Sign })).toThrow(/spinor/i);
  expect(() => row.trace(mixed([3], [7, 1]))).toThrow(/dimension/);
  expect(() =>
    row.trace({
      ...point,
      primary: [point.primary[0], { eigenvalue: -1, partition: [5, 1], signs: [1, -1] }],
    }),
  ).toThrow(/kernel/);
  expect(() =>
    row.values({ ...point, primary: [{ eigenvalue: 1, partition: [9], signs: [1] }] }),
  ).toThrow(/column/);
});
