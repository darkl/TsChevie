import { expect, it } from 'vitest';
import * as api from '../src/index.js';

const { q, Rational, CyclotomicNumber, CyclotomicHalfPolynomial: Polynomial } = api;
type Sign = 1 | -1;
const one = q.pow(0),
  zero = new Polynomial([]);

function axes(field: number, omega: Sign): readonly api.MixedSpinPair[] {
  const multiplier = new Rational((1 - omega) / 2, field - 1);
  const phase = multiplier.div(2).add(new Rational(1, 4));
  return (
    [
      [
        [[1], []],
        [3, 2, 1],
      ],
      [
        [[0], []],
        [5, 2, 1],
      ],
    ] as const
  ).map(([symbol, partition]) => {
    const row = api.mixedSpinCharacter(field, {
      symbol,
      multiplier,
      exceptional: { phase, partition },
    });
    if (row.kind !== 'spinor') {
      throw new Error('Expected symplectic factors');
    }
    return row;
  });
}

// The two J^c and two J^x insertions at i=4,j=2. Remove the
// common source coefficient and g_q before comparing the four
// columns. Keep q indeterminate in the centralizer weights.
it('gives 2I₄ in the projective class norm for both covering signs, including the free returns', () => {
  for (const field of [3, 5, 9, 27]) {
    const minus = (-1) ** ((field - 1) / 2);
    for (const omega of [1, -1] as const) {
      const rows = axes(field, omega);
      const exponent = Number(omega === -1) + Number(minus === -1);
      const unit = CyclotomicNumber.rootOfUnity(4, -exponent).div(2);
      const gram = Array.from({ length: 4 }, () =>
        Array<api.CyclotomicHalfPolynomial>(4).fill(zero),
      );
      function columns(
        plus: readonly number[],
        negative: readonly number[],
        degree: number,
        free?: api.SignedSpinFree,
      ): api.CyclotomicHalfPolynomial[] {
        const primary: api.SignedSpinPrimary[] = [
          { eigenvalue: 1, partition: plus, signs: [1] },
          { eigenvalue: -1, partition: negative, signs: [omega, omega] },
        ];
        if (free !== undefined) {
          primary.push(free);
        }
        const point: api.MixedSpinPoint = {
          primary,
          spinor: 1,
          lift: 1,
          transport: 1,
          complete: () => 1,
        };
        const values = [zero, zero, zero, zero];
        for (const [k, row] of rows.entries()) {
          const trace = row.trace(point);
          expect(row.trace({ ...point, lift: -1 }).difference).toEqual(
            trace.difference.scale(omega),
          );
          expect(row.trace({ ...point, transport: -1 }).difference).toEqual(
            trace.difference.scale(-1),
          );
          for (const term of trace.terms) {
            const pos = 2 * k + term.c[1].length + term.x[1].length;
            values[pos] = term.induction.scale(unit).shift(-4.5 - degree);
          }
        }
        return values;
      }
      function accumulate(v: api.CyclotomicHalfPolynomial[], weight: api.LaurentPolynomial): void {
        for (const [i, a] of v.entries()) {
          for (const [j, b] of v.entries()) {
            gram[i][j] = gram[i][j].add(a.mul(b).mul(weight));
          }
        }
      }
      const open = q.pow(2).sub(1);
      accumulate(columns([7], [7, 3], 0), open);
      accumulate(columns([3, 2, 2], [7, 3], 2), one);
      accumulate(columns([3], [11, 3], 0), open);
      accumulate(columns([3], [7, 3, 2, 2], 4), one);
      for (const tau of [1, -1] as const) {
        // At q=3 the split free locus has zero points. The symbolic
        // count still uses the coefficient at a primitive scalar.
        if (field - tau > 2) {
          const v = columns([3], [7, 3], 0, {
            degree: 1,
            sign: tau,
            phase: new Rational(1, field - tau),
            partition: [2],
          });
          const placements = Number(tau === -1);
          const predicted = [0n, 0n, 0n, 0n];
          predicted[placements] = -2n;
          predicted[placements + 2] = 2n;
          expect(v.map((x) => x.evaluate(field).toBigInt())).toEqual(predicted);
        }
        const index = Number(tau === -1);
        const scale = q.mul(q.add(tau)).mul(2);
        // Inverse-pair count (q−τ−2)/2 and sum of the quadratic
        // characters −(1+τκ(−1))/2. Each free value has magnitude 2.
        const norm = Polynomial.of(scale.mul(q.sub(tau + 2)));
        const cross = Polynomial.of(scale.mul(-1 - tau * minus));
        for (const j of [index, index + 2]) {
          gram[j][j] = gram[j][j].add(norm);
          const k = 2 + 2 * index - j;
          gram[j][k] = gram[j][k].add(cross);
        }
      }
      const expected = Polynomial.of(open.mul(q).mul(2));
      for (const [i, row] of gram.entries()) {
        for (const [j, x] of row.entries()) {
          if (i === j) {
            expect(x.toCanonical(1)).toEqual(expected.toCanonical(1));
          } else {
            expect(x.isZero).toBe(true);
          }
        }
      }
    }
  }
}, 30000);
