import { expect, it } from 'vitest';
import * as api from '../src/index.js';

const { Rational, spinPacket, halfSpinOrbitValue, CyclotomicHalfPolynomial } = api;
const half = new Rational(1, 2);
const zero = new Rational(0);
const one = new CyclotomicHalfPolynomial([1]);
const q = new CyclotomicHalfPolynomial([1], 1);
const regular = {
  primary: [{ eigenvalue: 1, partition: [7, 1], signs: [1, 1] }],
  lift: 1,
  spinor: 1,
} as const;

// The four degree-1456 projective rows over O8+(3) have centralizer-81
// columns with entries 1,1,1,-2. Order by the marked reference.
it('keeps the diagonal pairs together before inducing the half-spin orbits', () => {
  const row = spinPacket(3, { kind: 'paired', symbol: [[2], [0]], multiplier: half });
  expect(row.rowCount).toBe(4);
  const identity: api.SpinPacketPoint = {
    primary: [{ eigenvalue: 1, partition: Array<number>(8).fill(1), signs: [1] }],
    lift: 1,
    spinor: 1,
  };
  expect(row.values(identity).map((v) => v.evaluate(3).toBigInt())).toEqual(
    Array<bigint>(4).fill(1456n),
  );
  const a = one.add(q).scale(new Rational(1, 4));
  const b = a.add(q.scale(-1));
  expect(row.values(regular)).toEqual([b, a, a, a]);
  expect(row.values({ ...regular, spinor: -1 })).toEqual([a, b, a, a]);
  expect(halfSpinOrbitValue(row, [0, 2], { volume: 0, point: regular })).toEqual(a.add(b));
  const nonlifting = {
    free: [{ phase: new Rational(1, 4), degree: 1, sign: 1, partition: [4] }],
    spinor: 1,
    lift: 1,
  } as const;
  expect(halfSpinOrbitValue(row, [1, 3], { volume: 1, point: nonlifting }).isZero).toBe(true);
  expect(() => halfSpinOrbitValue(row, [1, 1], { volume: 0, point: regular })).toThrow(/distinct/);
});

// O7(3) and 2.O7(3) regular degree-910 and degree-1456 pairs.
it('recovers the ordered regular Spin7 pair in both covering sectors', () => {
  for (const multiplier of [zero, half]) {
    const row = spinPacket(3, { kind: 'paired', symbol: [[1], []], multiplier, exceptional: [1] });
    const point = {
      primary: [{ eigenvalue: 1, partition: [7], signs: [1] }],
      spinor: 1,
      lift: 1,
      column: { plusOne: '7' },
    } as const;
    const [a, b] = row.values(point);
    expect(a.add(b.scale(-1))).toEqual(q.scale(-1));
    expect([a, b].map((v) => v.evaluate(3).toBigInt())).toEqual([-2n, 1n]);
    expect(row.values({ ...point, lift: -1 })).toEqual(
      [a, b].map((v) => v.scale(row.coveringSign)),
    );
  }
});

it('selects individual restrictions and requires the involution marks for a split row', () => {
  for (const field of [5, 7, 9, 27]) {
    const multiplier = new Rational(1, field - 1);
    const spin = spinPacket(field, {
      kind: 'faithful',
      symbol: [[0], []],
      multiplier,
      factors: [{ phase: multiplier, degree: 1, sign: 1, partition: [1] }],
    });
    expect(spin.rowCount).toBe(1);
    const point = {
      primary: [{ eigenvalue: 1, partition: [3], signs: [1] }],
      spinor: 1,
      lift: 1,
      column: { plusOne: '2' },
    } as const;
    expect(spin.values(point)).toEqual([one]);
  }
  expect(() =>
    spinPacket(3, { kind: 'faithful', symbol: [[2], [0]], multiplier: half, factors: [] }),
  ).toThrow(/paired/);
});

it('orders a purely exchanged Levi, minimal core and higher staircase on their native columns', () => {
  const cases = [
    {
      multiplier: half,
      blocks: [{ phase: new Rational(1, 8), sign: -1, degree: 1, partition: [1] }],
    },
    { multiplier: zero, exceptional: [2] },
    { multiplier: zero, exceptional: [2, 1] },
  ] as const;
  for (const label of cases) {
    const row = spinPacket(3, { kind: 'paired', symbol: [[0], []], ...label });
    const point: api.SpinPacketPoint = {
      primary: [{ eigenvalue: 1, partition: Array<number>(row.dimension).fill(1), signs: [1] }],
      spinor: 1,
      lift: 1,
      coveringColumn: '1'.repeat(row.dimension),
      free: { cut: () => 1, transport: () => ({ sign: 1 }), complete: () => ({ spinor: 1 }) },
      domino: { complete: () => ({ spinor: 1 }) },
    };
    const [a, b] = row.values(point);
    expect(a).toEqual(b);
    if ('blocks' in label) {
      expect(a.evaluate(3).toBigInt()).toBe(20n);
    }
    expect(row.values({ ...point, lift: -1 })).toEqual(
      [a, b].map((v) => v.scale(row.coveringSign)),
    );
  }
});

// On the split 2-plane the two embeddings give ζ+ζ⁻¹. The remaining
// Spin₉ coefficient at 22221 is q²(1−q²)³/2, before the kernel translate.
it('keeps the cuspidal coefficient and the actual split-plane pairing on a mixed class', () => {
  const d = one.add(q.mul(q).scale(-1));
  const coefficient = q.mul(q).mul(d).mul(d).mul(d).scale(new Rational(1, 2));
  for (const field of [7, 9, 27]) {
    const mu = new Rational(1, field - 1);
    const row = spinPacket(field, {
      kind: 'faithful',
      symbol: [[0, 1, 2], []],
      multiplier: mu,
      factors: [{ phase: zero, degree: 1, sign: 1, partition: [1] }],
    });
    const point: api.SpinPacketPoint = {
      primary: [
        { eigenvalue: 1, partition: [2, 2, 2, 2, 1], signs: [1] },
        { degree: 1, sign: 1, phase: mu.mul(2), partition: [1] },
      ],
      spinor: 1,
      lift: 1,
      column: { plusOne: '22221' },
    };
    const t = api.CyclotomicNumber.rootOfUnity(field - 1);
    const expected = coefficient.scale(t.add(t.conjugate()));
    expect(row.values(point)[0].toCanonical(field - 1)).toEqual(expected.toCanonical(field - 1));
    expect(row.values({ ...point, lift: -1 })[0].toCanonical(field - 1)).toEqual(
      expected.scale(-1).toCanonical(field - 1),
    );
  }
});

// The native 71 component for positive primitive signs switches with
// κ(2). The sign in the paired value itself is instead κ(−1).
it('retains the distinct Cayley and central signs of the vector graph sector', () => {
  for (const [field, plusOne, minus] of [
    [3, '71(2)', -1],
    [5, '71(2)', 1],
    [7, '71(11)', -1],
    [9, '71(11)', 1],
  ] as const) {
    const row = spinPacket(field, { kind: 'paired', symbol: [[2], [0]], multiplier: zero });
    const p = { ...regular, column: { plusOne } };
    const a = one.add(q.scale(-minus)).scale(new Rational(1, 4));
    const b = a.add(q.scale(minus));
    expect(row.values(p)).toEqual([b, a, a, a]);
    expect(row.values({ ...p, lift: -1 })).toEqual([b, a, a, a]);
  }
});
