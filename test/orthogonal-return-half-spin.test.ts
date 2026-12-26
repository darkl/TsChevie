import { expect, it } from 'vitest';
import * as api from '../src/index.js';

const { Rational, orthogonalSpinReturn, ClassicalSymbol } = api;
type Sign = 1 | -1;

function fork(
  q: number,
  quotient: 0 | 1,
  partition: readonly number[],
  exceptional: readonly number[] = [],
): api.OrthogonalReturnFork {
  const a = exceptional.reduce((x, n) => x + n, 0);
  const symbol = ClassicalSymbol.fromBipartition([partition, partition], 0).rows;
  const volume = ((quotient + a / 2) % 2) as 0 | 1;
  const orientation = ((-1) ** quotient) as Sign;
  const row = orthogonalSpinReturn(q, { symbol, exceptional, volume, orientation });
  if (row.kind !== 'fork') {
    throw new Error('Expected one pair');
  }
  expect(row.beta.toBigInt()).toBe(1n);
  return row;
}

function free(q: number, n: number): api.HalfSpinPoint {
  return {
    free: [{ phase: new Rational(1, 2 * (q - 1)), degree: 1, sign: 1, partition: [n] }],
    lift: 1,
    spinor: 1,
    transport: 1,
  };
}

it('tests signed support before expanding either torus sum', () => {
  const row = orthogonalSpinReturn(3, { symbol: [[1], [1]], maximumTerms: 1 });
  if (row.kind !== 'fork') {
    throw new Error('Expected one pair');
  }
  const trace = row.trace({
    primary: [{ eigenvalue: 1, partition: [1, 1, 1, 1, 1, 1, 1, 1], signs: [1] }],
    spinor: 1,
    lift: 1,
  });
  expect(trace.difference.isZero).toBe(true);
  expect(() => row.ordinary).toThrow(/torus expansion exceeds maximumTerms/);
});

it('inverts the single return pairing in the distinguished parabolic order on both lattices', () => {
  for (const q of [3, 5, 9]) {
    for (const quotient of [0, 1] as const) {
      const r = fork(q, quotient, [1]);
      const point = free(q, 4);
      const row = r.halfSpin({ dualLift: 1 });
      expect(row.quotient).toBe(quotient);
      expect(row.coveringSign).toBe(-1);
      expect(row.branching.matrix).toEqual([[1n]]);
      const first = row.nonlifting(point);
      expect(first.difference.toCanonical(1)).toEqual([[2, [String(-((-1) ** ((q - 1) / 2)))]]]);
      for (const other of [r.halfSpin({ dualLift: -1 }), r.halfSpin({ dualLift: 1, fork: -1 })]) {
        expect(other.nonlifting(point).difference).toEqual(first.difference.scale(-1));
      }
      expect(row.nonlifting({ ...point, lift: -1 }).difference).toEqual(first.difference.scale(-1));
      expect(row.nonlifting({ ...point, spinor: -1, lift: -1 }).difference).toEqual(
        first.difference,
      );
      const larger = fork(q, quotient, [2, 1]).halfSpin({ dualLift: 1 });
      expect(larger.branching.matrix).toEqual([
        [1n, 0n, 0n],
        [1n, 1n, 0n],
        [0n, 1n, 1n],
      ]);
      expect(larger.nonlifting(free(q, 12)).difference.isZero).toBe(true);
    }
  }
});

it('uses one D factor over the quadratic field for the ordinary sum and both extensions', () => {
  for (const quotient of [0, 1] as const) {
    const r = fork(3, quotient, [1]);
    const row = r.halfSpin({ dualLift: 1 });
    expect(r.ordinary.constituentCount).toBe(2);
    expect(r.ordinary.componentOrder).toBe(4);
    expect(r.ordinary.orbitNorm.toString()).toBe('2');
    expect(row.ordinary.componentOrder).toBe(2);
    expect(row.ordinary.constituentCount).toBe(2);
    expect(row.ordinary.constituentDegree).toEqual(r.ordinary.constituentDegree);
    expect(row.ordinary.constituentDegree.evaluate(3).toBigInt()).toBe(26208n);

    // CTblLib 1.3.11 ctoorth2.tbl, projective degree-26208 rows over
    // O8+(3), columns 13–16. On 3221 the projective centralizer is
    // 3^9 |SL2(3)|. All four columns give the same unordered pair.
    const spin = r.ordinary.group;
    const identity = api.rationalSemisimpleClasses(spin, api.ss(spin, [0, 0, 0, 0]), 3);
    const unipotent = r.values(
      {
        primary: [{ eigenvalue: 1, partition: [3, 2, 2, 1], signs: [1, 1] }],
        spinor: 1,
        lift: 1,
      },
      { semisimple: identity, selected: 0, unipotent: '3221(1)' },
    );
    expect(unipotent.map((x) => x.toCanonical(1))).toEqual([
      [
        [4, ['1/2']],
        [8, ['-1/2']],
      ],
      [
        [4, ['1/2']],
        [8, ['1/2']],
      ],
    ]);
    expect(unipotent.map((x) => x.evaluate(3).toBigInt()).sort((a, b) => Number(a - b))).toEqual([
      -36n,
      45n,
    ]);

    const group = row.ordinary.group;
    const half = new Rational(-1, 2);
    const column = api.rationalSemisimpleClasses(group, api.ss(group, [half, 0, 0, half]), 3);
    const point = free(3, 4);
    const values = row.values(point, { semisimple: column, selected: 0, unipotent: '4(2)' });
    expect(values[0].add(values[1].scale(-1))).toEqual(row.nonlifting(point).difference);
    for (const reverse of [r.halfSpin({ dualLift: -1 }), r.halfSpin({ dualLift: 1, fork: -1 })]) {
      const otherGroup = reverse.ordinary.group;
      const otherColumn = api.rationalSemisimpleClasses(
        otherGroup,
        api.ss(otherGroup, [half, 0, 0, half]),
        3,
      );
      const other = reverse.values(point, {
        semisimple: otherColumn,
        selected: 0,
        unipotent: '4(2)',
      });
      expect(values.map((x) => x.toCanonical(1))).toEqual([
        [
          [0, ['-1/2']],
          [2, ['1/2']],
        ],
        [
          [0, ['-1/2']],
          [2, ['-1/2']],
        ],
      ]);
      expect(other).toEqual(values.map((x) => x.scale(-1)));
    }
  }
}, 30000);

it('keeps the faithful kernel and removes exactly one scalar extension on a mixed return', () => {
  for (const q of [3, 5, 9]) {
    for (const lambda of [[2], [5, 2, 1]]) {
      const r = fork(q, 0, [1], lambda);
      let point = free(q, 6);
      if (lambda.length > 1) {
        point = { ...point, fixed: { partition: [5, 1], signs: [1, 1] } };
      }
      const row = r.halfSpin({ dualLift: 1, scalarExtension: 1 });
      const reversed = r.halfSpin({ dualLift: 1, scalarExtension: -1 });
      const trace = row.nonlifting(point);
      let power = 3;
      let phase = ['-1', '0'];
      if (q === 3) {
        phase = ['0', '1'];
      }
      if (lambda.length > 1) {
        power = 9;
        phase = ['0', '-2'];
        if (q === 3) {
          phase = ['-2', '0'];
        }
      }
      expect(trace.difference.toCanonical(4)).toEqual([[power, phase]]);
      expect(reversed.nonlifting(point).difference).toEqual(trace.difference);
      expect(row.nonlifting({ ...point, lift: -1 }).difference).toEqual(trace.difference.scale(-1));
    }
  }
}, 30000);

it('descends the two-pair packet with the actual h_v pullback and the supplied four-row total', () => {
  const symbol = [[3], [0]] as const;
  const r = orthogonalSpinReturn(5, { symbol });
  const other = orthogonalSpinReturn(5, { symbol, orientation: -1 });
  const cyclic = orthogonalSpinReturn(3, { symbol: [[0, 1], []], exceptional: [1] });
  if (r.kind !== 'ordered' || other.kind !== 'ordered' || cyclic.kind !== 'ordered') {
    throw new Error('Expected two pairs');
  }
  expect(() => other.halfSpin()).toThrow(/volume/);
  expect(() => cyclic.halfSpin()).toThrow(/even/);
  const descended = r.halfSpin();
  expect(descended.quotient).toBe(1);
  const p: api.OrthogonalReturnPoint = {
    primary: [{ degree: 1, sign: 1, phase: new Rational(1, 4), partition: [6] }],
    orientation: 'even',
    spinor: 1,
    lift: 1,
    transport: 1,
  };
  const delta = r.trace(p).first.difference;
  // A formal total checks the reconstruction independently of the ordinary return formula.
  const total = new api.CyclotomicHalfPolynomial([2, 4, 6]);
  const comparison = { lift: 1, spinor: 1, transport: 1 } as const;
  const values = descended.lifting(p, comparison, total);
  expect(values[0].add(values[1])).toEqual(total);
  expect(values[0].add(values[1].scale(-1))).toEqual(delta.scale(2));
  const swapped = descended.lifting(p, { ...comparison, spinor: -1 }, total);
  expect(swapped[0]).toEqual(swapped[1]);
  expect(descended.nonlifting(free(5, 6)).every((value) => value.isZero)).toBe(true);
});
