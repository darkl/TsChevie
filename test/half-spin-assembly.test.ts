import { expect, it } from 'vitest';
import * as api from '../src/index.js';

const {
  Rational,
  CyclotomicNumber,
  CyclotomicHalfPolynomial,
  halfSpinCharacter,
  halfSpinForkCharacter,
  orthogonalSpinReturn,
  halfSpinLeviValues,
} = api;
type Sign = 1 | -1;
const one = new CyclotomicHalfPolynomial([1]);
const zero = one.scale(0);

it('computes the two independent obstruction bits, with Gram I on each fixed volume coset', () => {
  const gamma = CyclotomicNumber.rootOfUnity(4);
  const base = [
    [one, zero],
    [zero, one],
  ] as const;
  for (const volume of [0, 1] as const) {
    const gram = [
      [0, 0],
      [0, 0],
    ];
    for (const free of base) {
      for (const residual of base) {
        for (const kernel of [0, 1] as const) {
          const pair = halfSpinLeviValues({ kernel, volume }, free, residual, gamma);
          if (kernel === 1) {
            expect(pair).toEqual([zero, zero]);
          } else {
            let phase = CyclotomicNumber.of(1);
            if (volume === 1) {
              phase = gamma;
            }
            const active = Number(free !== residual);
            expect(pair[active]).toEqual(one.scale(phase));
            expect(pair[1 - active].isZero).toBe(true);
          }
          for (const [i, x] of pair.entries()) {
            for (const [j, y] of pair.entries()) {
              gram[i][j] +=
                Number(x.coefficient(0).mul(y.coefficient(0).conjugate()).toBigInt()) / 2;
            }
          }
        }
      }
    }
    expect(gram).toEqual([
      [1, 0],
      [0, 1],
    ]);
  }
});

function data(q: number, omega: Sign) {
  let multiplier = new Rational(0),
    phase = new Rational(1, 8);
  if (omega === -1) {
    multiplier = new Rational(1, q - 1);
    phase = new Rational(0);
  }
  return { multiplier, blocks: [{ degree: 1, sign: 1, phase, partition: [1] }] } as const;
}

// The fixed return contributes 4q^6 to the square norm. On the
// additional line the two starts ±u with (q−1)u=1/2 give
// |ζ^w + ζ^(−w)|²=2 at q=9, and 1 at q=7.
it('allocates an actual negative-Frobenius primary with the nonminimal staircase', () => {
  for (const [q, omega, norm] of [
    [9, 1, 8],
    [7, -1, 4],
  ] as const) {
    const input = data(q, omega);
    const label = {
      ...input,
      dimension: 16,
      quotient: 1,
      end: 1,
      dualLift: 1,
      exceptional: { phase: input.multiplier.div(2).add(new Rational(1, 4)), partition: [3, 2, 1] },
    } as const;
    const row = halfSpinCharacter(q, label);
    const mate = halfSpinCharacter(q, { ...label, dualLift: -1 });
    if (row.kind !== 'staircase' || mate.kind !== 'staircase') {
      throw new Error('Expected a stable staircase');
    }
    expect(row.ordinary.constituentCount).toBe(2);
    const sign = -omega as Sign;
    const point: api.HalfSpinPoint = {
      fixed: { partition: [5, 1], signs: [sign, sign] },
      free: [{ degree: 1, sign: 1, phase: new Rational(1, 2 * (q - 1)), partition: [2] }],
      lift: 1,
      spinor: 1,
      transport: 1,
      cut: () => 1,
    };
    const t = row.nonlifting(point);
    expect(t.column(t).toCanonical(8)).toEqual([[14, [String(norm), '0', '0', '0']]]);
    expect(mate.nonlifting(point).difference).toEqual(t.difference.scale(-1));
    expect(row.nonlifting({ ...point, cut: () => -1 }).difference).toEqual(t.difference.scale(-1));
    expect(row.nonlifting({ ...point, lift: -1 }).difference).toEqual(t.difference.scale(omega));
    expect(
      row.nonlifting({ ...point, free: [{ ...point.free[0], partition: [1, 1] }] }).difference
        .isZero,
    ).toBe(true);
  }
});

it('keeps the additional dual orbits on the actual quotient torus at both matching forks', () => {
  const square = halfSpinForkCharacter(9, {
    ...data(9, 1),
    partition: [1],
    quotient: 1,
    dualLift: 1,
  });
  const ns = orthogonalSpinReturn(7, { ...data(7, -1), symbol: [[1], [1]] });
  if (ns.kind !== 'fork') {
    throw new Error('Expected a quadratic return fork');
  }
  const nonsquare = ns.halfSpin({ dualLift: 1 });
  for (const row of [square, nonsquare]) {
    expect(row.rank).toBe(6);
    expect(row.quotient).toBe(1);
    expect(row.ordinary.constituentCount).toBe(2);
    const q = Number(row.fieldSize);
    const p: api.HalfSpinPoint = {
      free: [{ degree: 1, sign: 1, phase: new Rational(1, 2 * (q - 1)), partition: [6] }],
      spinor: 1,
      lift: 1,
      transport: 1,
      cut: () => 1,
    };
    const trace = row.nonlifting(p);
    expect(trace.difference.isZero).toBe(false);
    expect(row.nonlifting({ ...p, spinor: -1 }).difference).toEqual(trace.difference.scale(-1));
  }
  expect(ns.ordinary.constituentCount).toBe(2);
  expect(ns.ordinary.degree).toEqual(nonsquare.ordinary.degree);
}, 30000);

// The free weight is 14 for GL₂(25) and −6 for GU₂(7). At the four
// degree-two starts the character sum is −2 at 1/6 and zero at 1/24.
// At the two unitary starts removing d gives 0 and 1/8, of sum 1+i.
it('uses every start of a higher-degree orbit and the shifted Hermitian cut', () => {
  for (const [q, degree, returnSign, denominator, quotient, phase, starts, rational, norm] of [
    [5, 2, 1, 24, 0, 6, ['1/6', '5/6', '1/3', '2/3'], ['1/6', '5/6', '1/3', '2/3'], 16],
    [5, 2, 1, 24, 0, 24, ['1/24', '23/24', '17/24', '7/24'], ['1/24', '23/24', '17/24', '7/24'], 0],
    [7, 1, -1, 8, 1, 16, ['1/16', '15/16'], ['1/8', '0'], 8],
  ] as const) {
    const row = halfSpinCharacter(q, {
      dimension: 12 + 4 * degree,
      multiplier: new Rational(0),
      end: 1,
      quotient,
      dualLift: 1,
      exceptional: { phase: new Rational(1, 4), partition: [3, 2, 1] },
      blocks: [{ degree, sign: returnSign, phase: new Rational(1, denominator), partition: [1] }],
    });
    if (row.kind !== 'staircase') {
      throw new Error('Expected a nonminimal staircase');
    }
    const positions: string[] = [],
      reduced: string[] = [];
    const trace = row.nonlifting({
      fixed: { partition: [5, 1], signs: [-1, -1] },
      free: [{ degree, sign: returnSign, phase: new Rational(1, phase), partition: [2] }],
      lift: 1,
      spinor: 1,
      cut: () => 1,
      transportTuple({ paired }: api.HalfSpinPosition): Sign {
        if (paired === undefined) {
          throw new Error('Missing free return');
        }
        positions.push(String(paired.primaries[0].phase));
        reduced.push(String(paired.rational[0].phase));
        return 1;
      },
    });
    expect(positions).toEqual(starts);
    expect(reduced).toEqual(rational);
    const expected = new CyclotomicHalfPolynomial([norm], 6 + degree);
    expect(trace.column(trace).toCanonical(24)).toEqual(expected.toCanonical(24));
  }
});
