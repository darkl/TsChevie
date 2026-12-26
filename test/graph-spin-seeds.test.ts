import { expect, it } from 'vitest';
import * as api from '../src/index.js';

const { graphSpinCharacter, graphSpinCalibration } = api;

it('chooses the primitive orientation modulo four using both ordinary SO columns and the signed unipotent value', () => {
  for (const delta of [1, -1] as const) {
    const test = graphSpinCalibration(9, 4, delta);
    expect(test.mixed.toCanonical(1)).toEqual([
      [2, [String(delta) + '/4']],
      [4, [String(delta) + '/2']],
      [6, [String(delta) + '/4']],
    ]);
    expect(test.unipotent.toCanonical(1)).toEqual([
      [12, ['3/8']],
      [14, ['1/2']],
      [20, ['1/8']],
    ]);
    expect(test.mixed.evaluate(9).toBigInt()).toBe(225n * BigInt(delta));
    expect(test.unipotent.evaluate(9).toBigInt()).toBe(438438825n);
    expect(test.evenUnipotent.toCanonical(1)).toEqual([[16, ['-1']]]);
    expect(test.sign).toBe(-delta);
    expect(test.residue).toBe(0n);
    expect(test.rejectedResidue).toBe(2n);
    const row = graphSpinCharacter(9, { symbol: test.symbol.rows });
    const direct = row.even(test.reference);
    expect(direct.difference.toCanonical(1)).toEqual([[10, [String(-delta)]]]);
    const translated: api.GraphSpinPoint = {
      ...test.reference,
      primary: test.reference.primary.map((b) => ({
        ...b,
        eigenvalue: b.eigenvalue === 1 ? -1 : 1,
      })),
    };
    expect(row.even(translated).difference).toEqual(direct.difference.scale(delta));
    expect(row.even({ ...test.reference, spinor: -1 }).difference).toEqual(
      direct.difference.scale(-1),
    );
  }
}, 90000);

// Section 28.8. After removing the signed open value from each
// cycle, multiply the projective Gram matrix by q(q²−1). The lower
// partition on T_i also contributes a common q^i on each side.
it('gives norm two and zero cross product on the full relative rank-one support', () => {
  const { Rational, CyclotomicHalfPolynomial: Polynomial, q } = api;
  const D = q.mul(q.pow(2).sub(1));
  for (const symbol of [
    [[0, 1, 2, 4], []],
    [[1, 2, 4], [0]],
  ] as const) {
    const row = graphSpinCharacter(9, { symbol });
    const [big, small] = graphSpinCalibration(9, 4, row.delta).reference.primary;
    const gram = [
      [new Polynomial([]), new Polynomial([])],
      [new Polynomial([]), new Polynomial([])],
    ];
    function add(
      primary: api.GraphSpinPoint['primary'],
      degree: number,
      twiceWeight: api.LaurentPolynomial,
      expected: readonly [api.LaurentPolynomial, api.LaurentPolynomial],
    ): void {
      const point: api.GraphSpinPoint = { primary, spinor: 1, transport: 1, completeSeed: () => 1 };
      const direct = row.even(point);
      const translated = row.even({
        ...point,
        primary: primary.map((f) => {
          if ('eigenvalue' in f) {
            return { ...f, eigenvalue: -f.eigenvalue as 1 | -1 };
          }
          return { ...f, phase: f.phase.add(new Rational(1, 2)) };
        }),
      });
      expect(translated.difference.toCanonical(1)).toEqual(
        direct.difference.scale(row.centralSign).toCanonical(1),
      );
      const values = [new Polynomial([]), new Polynomial([])];
      for (const term of direct.terms) {
        const column = term.cycles[1].length;
        values[column] = term.induction.shift(-5.5 - degree).scale(new Rational(-term.seedSign, 2));
      }
      for (const [i, x] of values.entries()) {
        expect(x.toCanonical(1)).toEqual(Polynomial.of(expected[i]).toCanonical(1));
        for (const [j, y] of values.entries()) {
          gram[i][j] = gram[i][j].add(x.mul(y).mul(twiceWeight).scale(new Rational(1, 2)));
        }
      }
    }
    const one = q.pow(0),
      zero = q.sub(q);
    const upper = q.pow(2).sub(1);
    const lower = [q.add(1), one.sub(q)] as const;
    add([{ ...big, partition: [11, 3] }, small], 0, upper.mul(2), [one, one]);
    add([big, { ...small, partition: [9, 1] }], 0, upper.mul(2), [one, one]);
    add([{ ...big, partition: [7, 3, 2, 2] }, small], 4, one.mul(2), lower);
    add([big, { ...small, partition: [5, 2, 2, 1] }], 3, one.mul(2), lower);
    const free = { degree: 1, partition: [2] };
    // The two inverse scalars are distinct. At exponent one both
    // quadratic characters on the respective scalar circles are −1.
    add(
      [big, small, { ...free, sign: 1, phase: new Rational(1, 8) }],
      0,
      q.mul(q.sub(3)).mul(q.add(1)),
      [one.mul(-2), zero],
    );
    add(
      [big, small, { ...free, sign: -1, phase: new Rational(1, 10) }],
      0,
      q.mul(q.sub(1).pow(2)),
      [zero, one.mul(-2)],
    );
    expect(gram.map((cols) => cols.map((x) => x.toCanonical(1)))).toEqual([
      [Polynomial.of(D.mul(2)).toCanonical(1), []],
      [[], Polynomial.of(D.mul(2)).toCanonical(1)],
    ]);
  }
}, 90000);
