import { expect, it } from 'vitest';
import * as api from '../src/index.js';
import { halfSpinVector } from '../src/unipotent/class-functions/irreducible/half-spin/HalfSpinPositions.js';
import { halfSpinStaircaseSource } from '../src/unipotent/class-functions/irreducible/half-spin/HalfSpinStaircase.js';
import { readFixture, requiredFixture } from './fixtures/FixtureIO.ts';
import { polynomial } from './fixtures/verify-spin-values.ts';

type Sign = 1 | -1;
const { Rational, q } = api;

function parameter(field: number, omega: Sign, rank: number = 0): api.HalfSpinParameter {
  let multiplier = new Rational(0);
  if (omega === -1) {
    multiplier = new Rational(1, field - 1);
  }
  return {
    dimension: 12 + 4 * rank,
    multiplier,
    end: 1,
    dualLift: 1,
    blocks: [],
    exceptional: {
      phase: multiplier.div(2).add(new Rational(1, 4)),
      partition: [3 + 2 * rank, 2, 1],
    },
  };
}

function marked(primitive: Sign, partition: readonly number[] = [5, 1]): api.HalfSpinPoint {
  const signs = [...new Set(partition.filter((n) => n % 2 !== 0))].map(() => primitive);
  return { fixed: { partition, signs }, free: [], lift: 1, spinor: 1 };
}

it('retains both half-spin dual lifts in the abelian order-eight multiplicity test', () => {
  for (const field of [3, 5, 7, 9]) {
    for (const omega of [1, -1] as const) {
      const input = parameter(field, omega);
      const first = api.halfSpinCharacter(field, input);
      const second = api.halfSpinCharacter(field, { ...input, dualLift: -1 });
      if (first.kind !== 'staircase' || second.kind !== 'staircase') {
        throw new Error('Expected the two extensions of the staircase pair');
      }
      const test = first.calibration;
      expect(test.quotientOrder).toBe(8n);
      expect(test.chains).toBe(2);
      expect(test.centralizerDimension).toBe(3);
      expect(second.calibration.sign).toBe(-test.sign);
      expect(first.ordinary.constituentCount).toBe(2);
      const x = marked(-omega as Sign);
      const a = first.nonlifting(x);
      const b = second.nonlifting(x);
      expect(b.difference).toEqual(a.difference.scale(-1));
      expect(a.difference.mul(a.difference).toCanonical(1)).toEqual([[12, [String(4 * omega)]]]);
      expect(a.column(a).toCanonical(1)).toEqual([[12, ['4']]]);
      expect(first.nonlifting({ ...x, spinor: -1 }).difference).toEqual(a.difference.scale(-1));
      expect(first.nonlifting({ ...x, lift: -1 }).difference).toEqual(a.difference.scale(omega));
      expect(first.nonlifting(marked(omega)).difference.isZero).toBe(true);
      expect(first.nonlifting(marked(-omega as Sign, [3, 3])).difference.isZero).toBe(true);
      // For the normalized coset measure count both kernel lifts
      // with divisor |C_O(W)(u)| = 2² q⁶, independently of ordering.
      for (const i of [0, 1] as const) {
        for (const j of [0, 1] as const) {
          let numerator = new api.CyclotomicHalfPolynomial([]);
          for (const lift of [1, -1] as const) {
            const residual = first.nonlifting({ ...x, lift }).constituents(q.mul(0));
            const conjugate = new api.CyclotomicHalfPolynomial(
              residual[j].coefficients.map((c) => c.conjugate()),
              residual[j].valuation,
            );
            numerator = numerator.add(residual[i].mul(conjugate));
          }
          const expected = 2 * Number(i === j) - 1;
          expect(numerator.toCanonical(1)).toEqual([[12, [String(expected * 2)]]]);
        }
      }
      const lift = first.lifting.reference;
      expect(first.lifting.trace(lift).difference).toEqual(second.lifting.trace(lift).difference);
      expect(test.multiplicity.denominator).toBe(1n);
      expect(test.rejectedMultiplicity.denominator).toBe(2n);
    }
  }
});

it('matches both stored Julia Spin₁₄ systems at q² for every even signed type in rank fourteen', () => {
  const { cases } = readFixture(
    'spin-values.json',
    new URL('./fixtures/oracles/spin-values.json', import.meta.url),
  );
  const c = requiredFixture(
    cases.find((x) => x.dimension === 14 && x.fieldBranch === 9 && x.faithfulRetained),
  );
  const r = api.halfSpinCharacter(3, parameter(3, -1, 4));
  if (r.kind !== 'staircase') {
    throw new Error('Expected a staircase');
  }
  const value = r.nonlifting({ ...marked(1, [5, 2, 2, 2, 2, 1]), transport: 1 });
  const coefficient = r.lifting.coefficient.scale(r.calibration.sign);
  let returns = 0;
  for (const { cycles, normalized } of value.terms) {
    if (cycles.flat().some((d) => d % 2 !== 0)) {
      expect(normalized.isZero).toBe(true);
      continue;
    }
    returns++;
    const name = cycles.map((parts) => parts.map((n) => n / 2).join(',')).join('|');
    for (const system of ['i', '-i']) {
      const row = requiredFixture(
        c.green[c.greenRowNames.indexOf('spin[' + system + ']:B2:' + name)],
      );
      const returned = (label: string): api.CyclotomicHalfPolynomial => {
        const f = polynomial(api, requiredFixture(row[c.columnNames.indexOf(label)]));
        return new api.CyclotomicHalfPolynomial(
          f.coefficients.flatMap((t) => [t, api.CyclotomicNumber.of(0)]),
          2 * f.valuation,
        );
      };
      const a = returned('(13,1)(1)');
      expect(a.isZero).toBe(false);
      const b = returned('522221(1)');
      // Two orientations per cycle. The regular twists in the
      // denominator and in the return have the same parity here.
      expect(normalized.mul(a).toCanonical(4)).toEqual(
        coefficient
          .mul(b)
          .scale(2 ** cycles.flat().length)
          .toCanonical(4),
      );
    }
  }
  expect(returns).toBe(5);
});

it('keeps the mixed determinant return, the quotient orientation and the reference lift separate', () => {
  const x: api.HalfSpinPoint = {
    ...marked(1),
    free: [{ degree: 1, sign: -1, phase: new Rational(1, 8), partition: [2] }],
  };
  for (const referenceLift of [1, -1] as const) {
    const r = api.halfSpinCharacter(3, {
      ...parameter(3, -1, 1),
      quotient: 1,
      end: -1,
      referenceLift,
    });
    if (r.kind !== 'staircase') {
      throw new Error('Expected a staircase');
    }
    expect(r.calibration.sign).toBe(-1);
    expect(() => r.nonlifting(x)).toThrow(/Transport/);
    const a = r.nonlifting({ ...x, transport: 1 });
    expect(a.difference.toCanonical(1)).toEqual([[7, [String(-2 * referenceLift)]]]);
    expect(r.nonlifting({ ...x, transport: -1 }).difference).toEqual(a.difference.scale(-1));
    expect(() => r.nonlifting({ ...x, free: [{ ...x.free[0], sign: 1 }] })).toThrow(/return/);
    expect(() => r.nonlifting({ ...x, fixed: { partition: [5, 1], signs: [1] } })).toThrow(
      /primitive/,
    );
  }
});

it('detects zero support before finite calibration for a height-seven staircase', () => {
  const input = parameter(5, 1);
  const r = api.halfSpinCharacter(5, {
    ...input,
    dimension: 56,
    exceptional: { phase: new Rational(1, 4), partition: [7, 6, 5, 4, 3, 2, 1] },
  });
  if (r.kind !== 'staircase') {
    throw new Error('Expected a staircase');
  }
  expect(r.lifting.core).toBe(7);
  expect(r.nonlifting(marked(-1, Array<number>(28).fill(1))).difference.isZero).toBe(true);
});

// At γ=+1 and q=3 the rotation torus is {1,z,τ,zτ}. The
// balanced character kills neither of the two central translates.
// The signed S₆ coefficients are obtained by removing odd hooks.
it('checks the order-eight multiplicity against the Julia D₆ column and the nonlifting A₅ return', () => {
  const { cases } = readFixture(
    'half-spin-values.json',
    new URL('./fixtures/oracles/half-spin-values.json', import.meta.url),
  );
  const c = requiredFixture(
    cases.find((x) => x.rank === 6 && x.orientation === 0 && x.characteristic === 0 && !x.twisted),
  );
  let S = new api.CyclotomicHalfPolynomial([]);
  for (const [cycle, weight] of [
    ['1,1,1,1,1,1', 1],
    ['3,1,1,1', -5],
    ['3,3', -5],
    ['5,1', 9],
  ] as const) {
    const green = requiredFixture(c.green[c.greenRowNames.indexOf('D6:' + cycle + '|')]);
    const v = polynomial(api, requiredFixture(green[c.columnNames.indexOf('5511(11)')]));
    S = S.add(v.scale(new Rational(weight, 45)));
  }
  expect(S.toCanonical(1)).toEqual([[8, ['2']]]);
  for (const dualLift of [1, -1] as const) {
    const r = api.halfSpinCharacter(3, { ...parameter(3, -1), dualLift });
    if (r.kind !== 'staircase') {
      throw new Error('Expected the D₆ staircase');
    }
    const group = r.ordinary.group;
    const semisimple = api.rationalSemisimpleClasses(
      group,
      api.ss(group, [new Rational(1, 2), 0, 0, 0, 0, 0]),
      3,
    );
    const point: api.HalfSpinPoint = {
      free: [{ degree: 1, phase: new Rational(1, 4), sign: 1, partition: [5, 1] }],
      spinor: 1,
      lift: 1,
    };
    const pair = r.values(point, { semisimple, selected: 0, unipotent: '51' });
    expect(pair[0].toCanonical(1)).toEqual([[2, [String(-dualLift)]]]);
    expect(pair[1]).toEqual(pair[0]);
    expect(r.calibration.rotationTrace).toBe(
      S.scale(new Rational(1, 2)).add(pair[0]).evaluate(3).toBigInt(),
    );
    expect(r.calibration.sign).toBe(dualLift);
  }
});

it('checks the negating component on the actual half-spin lattice', () => {
  const input = parameter(5, 1);
  const single = api.halfSpinCharacter(5, { ...input, end: -1 });
  expect(single.kind).toBe('individual');
  expect(single.ordinary.kind).toBe('individual');
  const other = api.halfSpinCharacter(5, { ...input, quotient: 1, end: -1 });
  expect(other.kind).toBe('staircase');
  expect(other.ordinary.kind).toBe('sum');
  expect(() => api.halfSpinCharacter(3, { ...parameter(3, -1), end: -1 })).toThrow(/rational/i);
});

it('uses one return over q² and the Section 25 denominator at positive relative rank', () => {
  for (const omega of [1, -1] as const) {
    const r = api.halfSpinCharacter(3, parameter(3, omega, 2));
    if (r.kind !== 'staircase') {
      throw new Error('Expected a staircase');
    }
    const x = marked(-omega as Sign, [5, 2, 2, 1]);
    const result = r.nonlifting({ ...x, transport: 1 });
    const coefficient = r.lifting.coefficient.scale(r.calibration.sign);
    for (const {
      cycles: [positive, negative],
      normalized,
    } of result.terms) {
      let expected = coefficient.scale(0);
      if (positive[0] === 2) {
        expected = coefficient.mul(q.pow(2).add(1)).shift(6).scale(-2);
      } else if (negative[0] === 2) {
        expected = coefficient.mul(q.pow(2).sub(1)).shift(6).scale(2);
      }
      expect(normalized.toCanonical(4)).toEqual(expected.toCanonical(4));
    }
    expect(result.difference.toCanonical(4)).toEqual(coefficient.shift(6).scale(-1).toCanonical(4));
  }
});

it('skips the multiplicity test when no scalar tuple can realize the refinement', () => {
  const row = api.halfSpinCharacter(9, parameter(9, 1));
  if (row.kind !== 'staircase') {
    throw new Error('Expected a staircase');
  }
  // Neither free orbit has room for both blocks of the positive two-cycle.
  const point: api.HalfSpinPoint = {
    ...marked(-1),
    free: [1, 3].map((n) => ({
      degree: 1,
      sign: 1 as const,
      phase: new Rational(n, 16),
      partition: [2],
    })),
  };
  const vector = halfSpinVector(9n, 10, 1, point);
  expect(vector.supported).toBe(true);
  const unexpected = (): never => {
    throw new Error('The refinement is empty');
  };
  const evaluate = halfSpinStaircaseSource(row.lifting, point, unexpected, vector, () => {});
  const trace = evaluate({ cycles: [2], at: unexpected });
  expect(trace.difference.isZero).toBe(true);
  expect(trace.terms).toHaveLength(1);
  const mixed = api.halfSpinForkCharacter(9, {
    partition: [1],
    dualLift: 1,
    exceptional: [3, 2, 1],
  });
  expect(mixed.nonlifting(point).difference).toEqual(trace.difference);
});
