import { expect, it } from 'vitest';
import * as api from '../src/index.js';

const { Rational } = api;

type Sign = 1 | -1;
function row(n: number, dualLift: Sign = 1): api.HalfSpinParameter {
  return {
    dimension: 2 * n,
    multiplier: new Rational(1, 2),
    end: 1,
    dualLift,
    blocks: [],
    exceptional: { phase: new Rational(1, 2), partition: [n] },
  };
}

// Formula (21.3). The split scalar orbits exhaust the relative
// signed permutations. Their torus phase in the first lift is one.
it('retains all eight and forty-eight covering positions on the other coset', () => {
  for (const [field, m, count] of [
    [11, 2, 8],
    [19, 3, 48],
  ] as const) {
    const free = Array.from({ length: m }, (_, i) => ({
      phase: new Rational(2 * i + 1, 2 * (field - 1)),
      degree: 1,
      sign: 1 as const,
      partition: [2],
    }));
    for (const lift of [1, -1] as const) {
      const r = api.halfSpinCharacter(field, row(2 * m, lift));
      if (r.kind !== 'domino') {
        throw new Error('Expected two-block induction');
      }
      const seen = new Set<string>();
      const x: api.HalfSpinPoint = {
        free,
        spinor: 1,
        lift: 1,
        transportTuple({ scalars, opposite }: api.HalfSpinPosition): Sign {
          expect(opposite).toBe(false);
          seen.add(scalars.map((s) => s.phase.toString()).join(','));
          return 1;
        },
      };
      const a = r.nonlifting(x);
      expect(seen.size).toBe(count);
      expect(a.terms).toHaveLength(1);
      expect(a.terms[0].localSum.toCanonical(1)).toEqual([[0, [String(lift * count)]]]);
      expect(a.column(a).toCanonical(1)).toEqual([[2 * m, ['1']]]);
      expect(r.nonlifting({ ...x, lift: -1 }).difference).toEqual(a.difference.scale(-1));
    }
  }
});

// The logarithm (1/4)^4 pairs to 1/2 on the first root and h.
// Add the actual vector kernel to get the opposite lift. Both
// scalar directions in the regular frame have transport +1 here.
it('reconstructs both nonlifting entries at the two central translates of a regular A₃ return', () => {
  const half = new Rational(1, 2);
  for (const dualLift of [1, -1] as const) {
    const r = api.halfSpinCharacter(3, row(4, dualLift));
    if (r.kind !== 'domino') {
      throw new Error('Expected a domino pair');
    }
    const { group, kernel } = r.ordinary;
    const base = [half, new Rational(0), new Rational(0), half];
    for (const lift of [1, -1] as const) {
      const point: api.HalfSpinPoint = {
        free: [{ degree: 1, sign: 1, phase: new Rational(1, 4), partition: [4] }],
        lift,
        spinor: 1,
        transport: 1,
      };
      const coordinates = base.map((v, i) => v.add(kernel.coordinates[i].mul((1 - lift) / 2)));
      const semisimple = api.rationalSemisimpleClasses(group, api.ss(group, coordinates), 3);
      const column = { semisimple, selected: 0, unipotent: '4(11)' };
      const [a, b] = r.values(point, column);
      // The ordinary phase is -1. The two signed types contribute
      // -q/2 each, before the dual and central translates.
      const weight = -dualLift * lift;
      expect(a.scale(2).toRationalPolynomial()).toEqual(api.q.add(1).mul(weight));
      expect(b.scale(2).toRationalPolynomial()).toEqual(api.q.neg().add(1).mul(weight));
      expect(r.values({ ...point, spinor: -1 }, column)).toEqual([b, a]);
    }
  }
});

// CTblLib 1.3.9, 2.O8+(3), the cubes of 112, 114, 116 and 118.
// Compare unordered entries across the central quotients. The sign
// in our own frame uses the e₄−f direction at (3,2,2,1).
it('recovers the five partition pairs in the Spin₈ cube test on the lifting coset', () => {
  const cube: api.DominoSpinClass = {
    primary: [{ eigenvalue: 1, partition: [3, 2, 2, 1], signs: [1, 1] }],
    spinor: 1,
    lift: 1,
    complete({ columns }: api.DominoSpinFlag) {
      const directions = columns
        .flatMap((c) => c.second.map((t) => t.direction))
        .filter((x) => x !== 0);
      expect(directions).toHaveLength(1);
      if (directions[0] === -1) {
        return { spinor: 1, family: 1 };
      }
      return { spinor: 1, family: -1 };
    },
  };
  for (const [partition, degree, power, entries] of [
    [[4], 560n, 6, [-7, 20]],
    [[3, 1], 21840n, 0, [24, 24]],
    [[2, 2], 50400n, 8, [18, 99]],
    [[2, 1, 1], 196560n, 10, [-108, 135]],
    [[1, 1, 1, 1], 408240n, 0, [0, 0]],
  ] as const) {
    const r = api.halfSpinCharacter(3, {
      ...row(4),
      exceptional: { phase: new Rational(1, 2), partition },
    });
    if (r.kind !== 'domino') {
      throw new Error('Expected the split D₄ pair');
    }
    expect(r.ordinary.constituentDegree.evaluate(3).toBigInt()).toBe(degree);
    const trace = r.lifting.trace(cube);
    if (power === 0) {
      expect(trace.difference.isZero).toBe(true);
    } else {
      expect(trace.difference.toCanonical(1)).toEqual([[power, ['-1']]]);
    }
    const { columnNames, values } = r.ordinary.unipotent;
    const sum = values[columnNames.indexOf('3221(1)')];
    const pair = trace.constituents(sum).map((x) => Number(x.evaluate(3).toBigInt()));
    expect(pair.sort((a, b) => a - b)).toEqual(entries);
  }
});

it('uses the unreduced dual coordinates on free GL and GU slots over F₉', () => {
  for (const sign of [1, -1] as const) {
    const r = api.halfSpinCharacter(9, {
      dimension: 8,
      multiplier: new Rational(0),
      end: 1,
      dualLift: 1,
      blocks: [{ degree: 1, sign, phase: new Rational(1, 9 - sign), partition: [2] }],
    });
    if (r.kind !== 'domino') {
      throw new Error('Expected one exchanged four-set');
    }
    const order = 2 * (9 - sign);
    const x: api.HalfSpinPoint = {
      free: [1, 3].map((i) => ({ degree: 1, sign, phase: new Rational(i, order), partition: [2] })),
      lift: 1,
      spinor: 1,
      transport: 1,
    };
    // The two dual phases sum to 3/4 or 7/10. The two assignments
    // contribute equally, with independent inverse phases.
    let exponent = 6;
    if (sign === -1) {
      exponent = -7;
    }
    const z = api.CyclotomicNumber.rootOfUnity(order, exponent);
    const weight = z
      .add(z.conjugate())
      .mul(z.pow(3).add(z.pow(-3)))
      .mul(2);
    const pair = r.nonlifting(x);
    expect(pair.terms).toHaveLength(1);
    expect(pair.terms[0].localSum.toCanonical(order)).toEqual(
      new api.CyclotomicHalfPolynomial([weight]).toCanonical(order),
    );
    // One signed cycle of length two now visits 1/40 and 29/40.
    const longer = r.nonlifting({
      ...x,
      free: [{ degree: 2, sign: 1, phase: new Rational(1, 40), partition: [2] }],
    });
    expect(longer.terms).toHaveLength(1);
    const phase = api.CyclotomicNumber.rootOfUnity(40, exponent * (1 + sign * 29));
    expect(longer.terms[0].localSum.toCanonical(40)).toEqual(
      new api.CyclotomicHalfPolynomial([phase.add(phase.conjugate()).mul(2)]).toCanonical(40),
    );
  }
});

it('keeps both covering positions and transported ends on an exchanged four-space', () => {
  const r = api.halfSpinCharacter(3, row(4));
  if (r.kind !== 'domino') {
    throw new Error('Expected a minimal core');
  }
  const seen: string[] = [];
  const x: api.HalfSpinPoint = {
    fixed: { partition: [2, 2], signs: [] },
    free: [],
    spinor: 1,
    lift: 1,
    transport: 1,
    completeMaximal: () => ({ spinor: 1, family: 1 }),
    family({ scalars, opposite, cycles }: api.HalfSpinPosition): Sign {
      expect(scalars).toHaveLength(1);
      expect(scalars[0].primary).toBeNull();
      seen.push([cycles[1].length, Number(opposite), scalars[0].phase.toString()].join(':'));
      if (opposite) {
        return -1;
      }
      return 1;
    },
  };
  const trace = r.nonlifting(x);
  expect(new Set(seen).size).toBe(8);
  expect(trace.terms).toHaveLength(2);
  expect(trace.difference.isZero).toBe(false);
  expect(r.nonlifting({ ...x, transport: -1 }).difference).toEqual(trace.difference.scale(-1));
});

it('computes the paired ordinary projection on the two nonlifting A₃ columns', () => {
  const r = api.halfSpinCharacter(3, row(4));
  const group = r.ordinary.group;
  for (const [i, sign] of [
    [0, 1],
    [1, -1],
  ] as const) {
    const s = api.ss(
      group,
      Array.from({ length: 4 }, (_, j) => new Rational(Number(i === j), 2)),
    );
    const classes = api.rationalSemisimpleClasses(group, s, 3);
    for (const name of ['4(11)', '4(2)']) {
      expect(r.ordinary.connectedValue(classes, 0, name).toCanonical(1)).toEqual([
        [0, [String(sign)]],
      ]);
    }
  }
});
