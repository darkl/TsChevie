import { expect, it } from 'vitest';
import * as a from '../src/index.js';

const group = a.rootdatum('so', 8);
const symmetry = { kind: 'even-field', cycles: [], fixed: 'reflection' } as const;
const row = {
  characteristic: 2,
  factors: [{ degree: 3, sign: 1, partition: [1], character: 'xi' }],
  residual: { rank: 1, form: 'split', characterIndex: 0 },
} as const;
const point = {
  kind: 'even-field',
  cycles: [],
  fixed: [
    { kind: 'cyclic', length: 4, form: 'split' },
    { kind: 'paired', length: 1, form: 'split' },
    { kind: 'paired', length: 1, form: 'split' },
  ],
} as const;

// Independent inputs to rational parabolic descent. The individual outer
// coefficient is proved in the guide and is still guarded in the evaluator.
it('recovers the positive three-cycle coefficient from the two GL3 restrictions', () => {
  const x = a.symbolicElement('x', { fieldDegree: 1 });
  const on = (partition: readonly number[]) => {
    const f = a.generalLinearCharacterExpression(
      a.rootdatum('gl', 3),
      { factors: [{ degree: 3, partition: [1], character: 'xi' }] },
      [{ degree: 1, partition, element: x }],
    );
    expect(f.terms.map((t) => t.theta.argument)).toEqual([[x.expression]]);
    const value = f.terms[0].coefficient;
    if (value instanceof a.RationalLaurentPolynomial) {
      expect(value.denominator).toBe(1n);
      return value.numerator;
    }
    return value;
  };
  const fixed = on([1, 1, 1]);
  const moved = on([2, 1]);
  const { q } = a;
  expect(fixed.equals(q.sub(1).mul(q.pow(2).sub(1)))).toBe(true);
  expect(moved.equals(q.neg().add(1))).toBe(true);
  const planes = q.add(1).mul(2);
  const lifts = q.add(1).pow(2).mul(q.sub(1));
  const trace = planes.mul(fixed).add(lifts.mul(moved));
  expect(trace.equals(new a.LaurentPolynomial([1, 0, -2, 0, 1]))).toBe(true);
  // Direct GAP invariant-flag enumeration in scripts/oracles/outer-o8-positive-cycle.g.
  for (const [size, n0, n1, value] of [
    [2, 6, 9, 9],
    [4, 10, 75, 225],
    [8, 18, 567, 3969],
  ]) {
    expect([planes, lifts, trace].map((p) => p.evaluate(size).toBigInt())).toEqual(
      [n0, n1, value].map(BigInt),
    );
  }
});

// GAP CTblLib 1.3.11, O8+(2).2. Rows 8 and 10 plus the trivial row
// pin the two columns before testing the extension of degree 6075.
it('locates the symmetry and the marked order-four column by the point action', () => {
  let fixedPoints = 1n; // trivial constituent
  for (const [characterIndex, degree, atSymmetry, atPoint] of [
    [10, 50, 20, 8],
    [11, 84, 42, 10],
  ]) {
    const line = {
      characteristic: 2,
      factors: [],
      residual: { rank: 4, form: 'split', characterIndex },
    } as const;
    for (const [parameter, value] of [
      [symmetry, atSymmetry],
      [point, atPoint],
    ] as const) {
      const f = a.evenOrthogonalOuterCharacterExpression(group, line, parameter, 1);
      expect(f.degree.evaluate(2).toBigInt()).toBe(BigInt(degree));
      const trace = f.specialize({ fieldSize: 2, eigenvalues: {}, character: [] }).value;
      expect(trace.equals(value)).toBe(true);
      if (parameter === point) fixedPoints += trace.toBigInt();
    }
  }
  const orderFourCounts = [11, 19, 3, 7, 3]; // outer columns 43 through 47
  expect(orderFourCounts.flatMap((v, i) => (BigInt(v) === fixedPoints ? [43 + i] : []))).toEqual([
    44,
  ]);
});

it('orders the two extensions by their symbolic symmetry traces', () => {
  const { q } = a;
  const mirror = q.add(1).mul(q.pow(2).add(1)).mul(q.pow(3).add(1));
  const degree = q.sub(1).mul(q.pow(2).sub(1));
  for (const sign of [1, -1] as const) {
    const f = a.evenOrthogonalOuterCharacterExpression(group, row, symmetry, sign);
    expect(f.terms.map((t) => t.theta.argument)).toEqual([[{ kind: 'constant', value: 1 }]]);
    expect(f.terms[0].coefficient.equals(mirror.mul(degree).mul(sign))).toBe(true);
    expect(f.degree.evaluate(2).toBigInt()).toBe(6075n);
    const control = f.specialize({ fieldSize: 2, eigenvalues: {}, character: [1] });
    expect(control.value.equals(405 * sign)).toBe(true);
  }
});
