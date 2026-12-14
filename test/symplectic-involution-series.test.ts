import { expect, it } from 'vitest';
import * as a from '../src/index.js';

const sp4 = a.rootdatum('sp', 4);
function mixed(label: string): a.SymplecticSemisimpleCycleParameter {
  return {
    kind: 'symplectic',
    stratum: 'semisimple-cycles',
    cycles: [
      { length: 1, sign: 1, multiplicity: 1, element: a.symbolicElement('a', { fieldDegree: 1 }) },
    ],
    selfDualBlocks: [
      { element: a.symbolicConstant(1), rank: 1, unipotentClass: { characteristic: 0, label } },
    ],
  };
}
function scalar(
  rank: number,
  label: string,
  sign: 1 | -1 = 1,
): a.SymplecticSemisimpleCycleParameter {
  return {
    kind: 'symplectic',
    stratum: 'semisimple-cycles',
    cycles: [],
    selfDualBlocks: [
      { element: a.symbolicConstant(sign), rank, unipotentClass: { characteristic: 0, label } },
    ],
  };
}
const orders: a.SymbolRows[] = [
  [[1], [0]],
  [[0], [1]],
];
const q9 = { fieldSize: 9, eigenvalues: { a: new a.Rational(1, 8) } };

// GAP CTblLib S4(9). Only rows 7/8 have degree 410, and only 35/36 have
// degree 3690. Use columns 4,5 to identify the rows before reading 49/51.
// Powers 8 and 9 distinguish transvection and semisimple labels as in the
// degree-41 test. Columns 50/52 give the same entries in these four rows.
it('keeps both ordered extensions of a dual plane with trivial and Steinberg positive factors', () => {
  const actual: string[] = [];
  for (const positive of [new a.ClassicalSymbol([[1], []]), new a.ClassicalSymbol([[0, 1], [1]])]) {
    for (const negative of orders) {
      const character = { positive, negative, factors: [], descent: 'psp' as const };
      const values = [scalar(2, '211(11)'), scalar(2, '211(2)'), mixed('2(11)'), mixed('2(2)')].map(
        (p) => {
          const f = a.symplecticInvolutionSeriesExpression(sp4, character, p);
          const v = f.specialize(p.cycles.length === 0 ? { fieldSize: 9, eigenvalues: {} } : q9);
          return [v.degree, v.value.toBigInt()];
        },
      );
      actual.push([values[0][0], ...values.map((x) => x[1])].join(','));
    }
  }
  expect(actual.sort()).toEqual(
    ['410,32,59,-2,1', '410,59,32,1,-2', '3690,126,-117,2,-1', '3690,-117,126,-1,2'].sort(),
  );
});

it('recovers the two exact even Weil rows as an ordered even-symbol family with no positive factor', () => {
  for (const [i, negative] of (
    [
      [[2], [0]],
      [[0], [2]],
    ] as const
  ).entries()) {
    for (const parameter of [
      mixed('2(11)'),
      mixed('2(2)'),
      scalar(2, '22(2)'),
      scalar(2, '211(11)', -1),
    ]) {
      const row = a.symplecticInvolutionSeriesExpression(sp4, { negative, factors: [] }, parameter);
      expect(String(row.degree)).toBe('(q^2 + 1)/2');
      for (const branch of row.branches) {
        const phase = (i === 0 ? 1 : -1) * (branch.qMod4 === 1 ? 1 : -1);
        const direct = a.symplecticWeilExpression(
          sp4,
          { phase: phase === 1 ? 1 : -1, parity: 'even' },
          parameter,
        );
        const check = direct.branches.find((b) => b.qMod4 === branch.qMod4)!;
        expect(branch.terms).toHaveLength(1);
        expect(branch.terms[0].coefficient.toCanonical(4)).toEqual(
          check.coefficient.toCanonical(4),
        );
        expect(branch.terms[0].orthogonalPhase?.map((t) => t.argument) ?? []).toEqual(
          direct.quadraticArguments.map((t) => t.eigenvalue),
        );
      }
    }
  }
});

it('induces an individual exceptional SL2 character with a free determinant phase', () => {
  // Line-parabolic induction. Only the two a-eigenlines have a nonzero
  // contribution for this decomposition after the fixed-line term is included
  // with the SL2 split semisimple trace zero for the odd Weil pair.
  const rows = (
    [
      [[0, 1], []],
      [[], [0, 1]],
    ] as const
  ).map((negative) =>
    a.symplecticInvolutionSeriesExpression(
      sp4,
      {
        negative,
        factors: [{ degree: 1, sign: 1, partition: [1], character: 'eta' }],
        descent: 'psp',
      },
      mixed('2(11)'),
    ),
  );
  for (const f of rows) {
    expect(f.qGreaterThan).toBe(0);
    expect(f.characterCoordinates.map((c) => String(c.modulus))).toEqual(['q - 1']);
    expect(f.branches[0].terms).toHaveLength(2);
    expect(f.specialize({ ...q9, character: [1] }).degree).toBe(3280n);
    expect(() => f.specialize({ ...q9, character: [2] })).toThrow(/descend/);
    expect(() => f.specialize({ ...q9, character: [4] })).toThrow(/orbit/);
  }
  // S4(9) rows 29..32, with a primitive eighth root calibrated on a.
  const root = a.CyclotomicNumber.rootOfUnity(8);
  const sum = root.add(a.CyclotomicNumber.rootOfUnity(8, -1));
  const values = rows.map((f) => f.specialize({ ...q9, character: [1] }).value.a);
  expect(values.some((v) => v.equals(sum))).toBe(true);
  expect(values.some((v) => v.equals(sum.mul(-2)))).toBe(true);
});

it('accepts small odd fields and still rejects even fields and malformed symbols', () => {
  const row = a.symplecticInvolutionSeriesExpression(
    sp4,
    { negative: [[2], [0]], factors: [] },
    scalar(2, '211(11)'),
  );
  expect(row.qGreaterThan).toBe(0);
  expect(row.specialize({ fieldSize: 3, eigenvalues: {} }).degree).toBe(5n);
  expect(() => row.specialize({ fieldSize: 4, eigenvalues: {} })).toThrow();
  expect(() =>
    a.symplecticInvolutionSeriesExpression(sp4, { negative: [[2], []], factors: [] }, mixed('11')),
  ).toThrow(/even defect/);
});

// Recover the unique cuspidal stalk on a (4,2) block using the two
// independent four-by-four Fourier rows in Waldspurger §§2.1 and 13.2.
// The stored C3 ICC reference gives the signs +,+,−,− in this order.
// At height two the split origin contributes κ(−1) to the multiplicity
// sign. This cancels the extra −1 from the triangular exponent at q = 3 mod 4.
it('recovers the one-sided cuspidal trace on all four rational (4,2) classes', () => {
  const g = a.rootdatum('sp', 6);
  const plus = [
    [[0, 2], [1]],
    [[1, 2], [0]],
    [[0, 1], [2]],
    [[0, 1, 2], []],
  ] as const;
  const minus = [
    [[1], [0]],
    [[0], [1]],
    [[0, 1], []],
    [[], [0, 1]],
  ] as const;
  for (const [k, label] of ['42(11,11)', '42(11,2)', '42(2,11)', '42(2,2)'].entries()) {
    const sums = [new a.CyclotomicHalfPolynomial([]), new a.CyclotomicHalfPolynomial([])];
    for (const [i, rows] of plus.entries()) {
      for (const [j, negative] of minus.entries()) {
        const f = a.symplecticInvolutionSeriesExpression(
          g,
          { positive: new a.ClassicalSymbol(rows), negative, factors: [] },
          scalar(3, label),
        );
        for (const [s, b] of f.branches.entries()) {
          for (const term of b.terms) {
            const sign = [1, -1, -1, 1][i] * [1, -1, 1, -1][j];
            sums[s] = sums[s].add(term.coefficient.scale(new a.Rational(sign, 4)));
          }
        }
      }
    }
    const sign = k < 2 ? 1 : -1;
    expect(sums[0].toCanonical(4)).toEqual([[5, [String(sign), '0']]]);
    expect(sums[1].toCanonical(4)).toEqual([[5, ['0', String(sign)]]]);
  }
});

it('preserves the order of the negative symbol under simultaneous beta-set shifts', () => {
  for (const negative of orders) {
    const evaluate = (v: a.SymbolRows) =>
      a.symplecticInvolutionSeriesExpression(
        sp4,
        {
          positive: new a.ClassicalSymbol([[1], []]),
          negative: v,
          factors: [],
        },
        mixed('2(11)'),
      );
    const shifted = (row: readonly number[]) => [0, ...row.map((x) => x + 1)];
    const expected = evaluate(negative);
    const actual = evaluate([shifted(negative[0]), shifted(negative[1])]);
    expect(actual.degree).toEqual(expected.degree);
    expect(actual.branches).toEqual(expected.branches);
  }
});

// GAP3 2.S6(3), pin 64365f30757f5374c86511b377d7d98eb15c1e02.
// In order 30, columns 134..137 have noncentral 15th power. This selects
// the two possible involution types. A primitive order-ten four-space
// and a positive transvection give one of them, with both transvection labels. Rows 49/50
// are the conjugate degree-5824 central-trivial pair. Their entries on
// these four columns are −E(3), −E(3), −E(3)^2, −E(3)^2 or the reverse.
it('matches the Sp6(3) pair on an anisotropic degree-two orbit beyond the core', () => {
  const g = a.rootdatum('sp', 6);
  const z = a.symbolicElement('z', {
    fieldDegree: 4,
    norm: a.symbolicConstant(1),
    normToDegree: 2,
  });
  for (const [j, negative] of (
    [
      [[0, 1], []],
      [[], [0, 1]],
    ] as const
  ).entries()) {
    for (const [k, label] of ['2(11)', '2(2)'].entries()) {
      const f = a.symplecticInvolutionSeriesExpression(
        g,
        {
          negative,
          factors: [{ degree: 2, sign: -1, partition: [1], character: 'eta' }],
          descent: 'psp',
        },
        { ...mixed(label), cycles: [{ length: 2, sign: -1, multiplicity: 1, element: z }] },
      );
      expect(f.qGreaterThan).toBe(0);
      expect(f.branches[1].terms).toHaveLength(4);
      expect(String(f.characterCoordinates[0].modulus)).toBe('q^2 + 1');
      for (const exponent of [1, 3]) {
        // The two markings are Frobenius conjugates.
        const { degree, value } = f.specialize({
          fieldSize: 3,
          eigenvalues: { z: new a.Rational(exponent, 10) },
          character: [2],
        });
        expect(degree).toBe(5824n);
        expect(value.a.equals(new a.Rational(1, 2))).toBe(true);
        expect(value.radicand).toBe(3n);
        expect(
          value.b.equals(
            a.CyclotomicNumber.rootOfUnity(4).mul(new a.Rational(j === k ? -1 : 1, 2)),
          ),
        ).toBe(true);
      }
    }
  }
});
