import { expect, it } from 'vitest';
import * as api from '../src/index.js';

const { Rational, halfSpinForkCharacter } = api;
function split(q: number, size: number): api.HalfSpinPoint {
  return {
    free: [{ degree: 1, sign: 1, phase: new Rational(1, 2 * (q - 1)), partition: [size] }],
    lift: 1,
    spinor: 1,
    transport: 1,
  };
}

// r=2, π=(2). The two reciprocal positions have θ'=-1,
// the linear regular correction is -1 and d_(1)=-1.
it('uses the actual two quotient lattices on the pure graph boundary', () => {
  for (const q of [3, 5, 7, 9, 27]) {
    for (const quotient of [0, 1] as const) {
      for (const dualLift of [1, -1] as const) {
        const row = halfSpinForkCharacter(q, { partition: [1], dualLift, quotient });
        expect(row.kind).toBe('graph');
        expect(row.rank).toBe(4);
        expect(row.lifting.matchingSign).toBe((-1) ** quotient);
        const point = split(q, 4);
        const trace = row.nonlifting(point);
        expect(trace.difference.toCanonical(1)).toEqual([
          [2, [String(dualLift * (-1) ** ((q - 1) / 2))]],
        ]);
        expect(row.nonlifting({ ...point, lift: -1 }).difference).toEqual(trace.difference);
        expect(row.nonlifting({ ...point, spinor: -1 }).difference).toEqual(
          trace.difference.scale(-1),
        );
        const other = halfSpinForkCharacter(q, { partition: [1], dualLift, quotient, fork: -1 });
        expect(other.nonlifting(point).difference).toEqual(trace.difference.scale(-1));
        expect(
          row.nonlifting({ ...point, free: [{ ...point.free[0], partition: [3, 1] }] }).difference
            .isZero,
        ).toBe(true);
      }
    }
  }
});

it('combines a calibrated staircase with both colours in one free primary', () => {
  for (const q of [3, 5, 9]) {
    for (const scalarExtension of [1, -1] as const) {
      const label = {
        partition: [1],
        exceptional: [5, 2, 1],
        dualLift: 1 as const,
        scalarExtension,
      };
      const row = halfSpinForkCharacter(q, label);
      const point: api.HalfSpinPoint = {
        ...split(q, 6),
        fixed: { partition: [5, 1], signs: [-1, -1] },
      };
      const t = row.nonlifting(point);
      let phase = ['2', '0'];
      if (q === 3) {
        phase = ['0', '-2'];
      }
      expect(t.difference.toCanonical(4)).toEqual([[9, phase]]);
      expect(t.column(t).toCanonical(1)).toEqual([[18, ['4']]]);
      expect(
        row.nonlifting({ ...point, fixed: { partition: [5, 1], signs: [1, 1] } }).difference.isZero,
      ).toBe(true);
    }
  }
}, 30000);

// On one split regular primary each π=2σ gives the same value
// after dividing out the 2^ℓ(σ) reciprocal choices. Symmetric
// orthogonality therefore leaves only the one-row label.
it('cancels the other labels on a single regular primary at higher rank', () => {
  for (const q of [3, 9]) {
    for (const partition of [[3], [2, 1], [1, 1, 1]]) {
      const row = halfSpinForkCharacter(q, { partition, dualLift: 1 });
      const point = split(q, 12);
      const t = row.nonlifting(point);
      expect(t.terms.length).toBeGreaterThan(1);
      if (partition.length === 1) {
        expect(t.difference.toCanonical(1)).toEqual([[6, [String((-1) ** ((q - 1) / 2))]]]);
      } else {
        expect(t.difference.isZero).toBe(true);
      }
    }
  }
});

it('uses the actual quotient to select the stable spinor pair on the image', () => {
  for (const quotient of [0, 1] as const) {
    const row = halfSpinForkCharacter(7, {
      partition: [1],
      exceptional: [2],
      dualLift: 1,
      quotient,
    });
    if (row.kind !== 'mixed') {
      throw new Error('Expected the two exceptional slots');
    }
    const group = row.ordinary.group;
    const p: api.MixedSpinPoint = {
      primary: [{ degree: 1, sign: 1, phase: new Rational(1, 6), partition: [6] }],
      orientation: 'odd',
      lift: 1,
      spinor: 1,
      conjugateSpinor: -1,
      transport: 1,
    };
    const sums = row.lifting.sums(p, {});
    expect(sums[quotient].toCanonical(1)).toEqual([[0, ['-1']]]);
    expect(sums[1 - quotient].isZero).toBe(true);
    // The same odd-oriented vector phases (-1,1,1,1,1,1)/6 in X_η dual coordinates.
    const physical = Array.from({ length: 6 }, (_, i) => {
      if (quotient === 1 && i === 5) {
        return new Rational(-1, 2);
      }
      if (i === 1 - quotient || i === 5) {
        return new Rational(-1, 3);
      }
      return new Rational(0);
    });
    const classes = api.rationalSemisimpleClasses(group, api.ss(group, physical), 7);
    let name = '6(2)';
    if (quotient === 1) {
      name = '6';
    }
    expect(row.ordinary.connectedValue(classes, 0, name)).toEqual(sums[0]);
  }
}, 30000);

// At a=2 the residual group has type D₂. At q=3 on one linear
// primary the c and x two-blocks give four scalar tuples together.
it('cancels the change of scalar extension against the residual lift in a mixed return', () => {
  for (const scalarExtension of [1, -1] as const) {
    for (const dualLift of [1, -1] as const) {
      const row = halfSpinForkCharacter(3, {
        partition: [1],
        exceptional: [2],
        dualLift,
        scalarExtension,
      });
      expect(row.kind).toBe('mixed');
      expect(row.lifting.matchingSign).toBe(-1);
      const seen = new Set<string>();
      const point: api.HalfSpinPoint = {
        ...split(3, 6),
        transportTuple({ scalars, refinement, cycles }: api.HalfSpinPosition) {
          expect(cycles).toEqual([[1], []]);
          expect(refinement?.cycles).toEqual([2]);
          expect(refinement?.theta).toBe(-scalarExtension);
          expect(refinement?.residualLift).toBe(dualLift * scalarExtension);
          seen.add(scalars.map((x) => x.phase.toString()).join());
          return 1;
        },
      };
      const t = row.nonlifting(point);
      expect(t.difference.toCanonical(4)).toEqual([[3, ['0', String(-dualLift)]]]);
      expect(seen.size).toBe(4);
    }
  }
});

it('checks the fork domain and requires actual transporter marks on support', () => {
  expect(() => halfSpinForkCharacter(3, { partition: [], dualLift: 1 })).toThrow(/partition/);
  expect(() => halfSpinForkCharacter(3, { partition: [1], exceptional: [3], dualLift: 1 })).toThrow(
    /even/,
  );
  expect(() => halfSpinForkCharacter(4, { partition: [1], dualLift: 1 })).toThrow(/odd/);
  const { transport, ...point } = split(3, 4);
  expect(() => halfSpinForkCharacter(3, { partition: [1], dualLift: 1 }).nonlifting(point)).toThrow(
    /ransport/,
  );
});
