import { expect, it } from 'vitest';
import * as a from '../src/index.js';

function mixed(large: string, small: string): a.SymplecticSemisimpleCycleParameter {
  return {
    kind: 'symplectic',
    stratum: 'semisimple-cycles',
    cycles: [],
    selfDualBlocks: [
      {
        rank: 3,
        element: a.symbolicConstant(1),
        unipotentClass: { characteristic: 0, label: large },
      },
      {
        rank: 1,
        element: a.symbolicConstant(-1),
        unipotentClass: { characteristic: 0, label: small },
      },
    ],
  };
}

// GAP CTblLib 1.3.11, S8(3). Fix the transvection mark by column 5.
// On columns 169..176 the sixth power records the four-chain mark (5 or 6).
// The square has centralizer 157464 (equal two-chain signs, 169..172)
// or 78732 (opposite signs, 173..176). In the split IC frame the two
// primitive signs of 42(11,11) in ascending part order are −,+ at q=3.
// Entries below are twice the coefficients of 1 and sqrt(−3).
const pairs = [
  // rows, ordered symbol, degree, transvection, equal, opposite
  [[32, 33], [[0, 1, 2, 3], []], 115128, [2808, -12636], [15, -3], [-12, 0]],
  [
    [54, 53],
    [
      [0, 1],
      [2, 3],
    ],
    387450,
    [9450, 34020],
    [-12, 0],
    [15, 3],
  ],
  [
    [68, 69],
    [
      [0, 3],
      [1, 2],
    ],
    719550,
    [17550, -31590],
    [-15, 3],
    [12, 0],
  ],
  [
    [83, 82],
    [
      [0, 2],
      [1, 3],
    ],
    991872,
    [24192, 54432],
    [12, 0],
    [-15, -3],
  ],
] as const;

it('matches the individual PSp8(3) rows on the transvection and both mixed cuts', () => {
  const sp = a.rootdatum('sp', 8);
  const imaginary = a.CyclotomicNumber.rootOfUnity(4);
  for (const [rows, symbol, degree, anchor, equal, opposite] of pairs) {
    for (const [j, index] of rows.entries()) {
      const negative: a.SymbolRows = [symbol[j], symbol[1 - j]];
      const read = (
        point: a.SymplecticSemisimpleCycleParameter,
        [x, y]: readonly [number, number],
        sign: number,
      ) => {
        const row = a.symplecticInvolutionSeriesExpression(
          sp,
          { negative, factors: [], descent: 'psp' },
          point,
        );
        const value = row.specialize({ fieldSize: 3, eigenvalues: {} });
        expect(value.degree).toEqual(BigInt(degree));
        expect(value.value.a.equals(new a.Rational(x, 2)), 'real row ' + index).toBe(true);
        expect(
          value.value.b.equals(imaginary.mul(new a.Rational((1 - 2 * j) * sign * y, 2))),
          'imaginary row ' + index,
        ).toBe(true);
        if (y !== 0) {
          expect(value.value.radicand).toBe(3n);
        }
      };
      read(
        {
          kind: 'symplectic',
          stratum: 'semisimple-cycles',
          cycles: [],
          selfDualBlocks: [
            {
              rank: 4,
              element: a.symbolicConstant(1),
              unipotentClass: { characteristic: 0, label: '2111111(11)' },
            },
          ],
        },
        anchor,
        1,
      );
      for (const [mark, sign] of [
        ['11', 1],
        ['2', -1],
      ] as const) {
        read(mixed('42(11,' + mark + ')', '2(11)'), opposite, sign);
        read(mixed('42(11,' + mark + ')', '2(2)'), equal, sign);
        read(mixed('42(2,' + mark + ')', '2(11)'), equal, sign);
        read(mixed('42(2,' + mark + ')', '2(2)'), opposite, sign);
      }
    }
  }
});

// For q=9 both constituents take rational integer values. The even
// Weil trace at t_b ⊕ (−I₈) is (q⁴ + κ(b)√q)/2 for the first extension.
it('pins the two integer-valued extensions on a square field below twice the rank', () => {
  const group = a.rootdatum('sp', 10);
  for (const [j, negative] of (
    [
      [[5], [0]],
      [[0], [5]],
    ] as const
  ).entries()) {
    for (const [k, label] of ['2(11)', '2(2)'].entries()) {
      const row = a.symplecticInvolutionSeriesExpression(
        group,
        { negative, factors: [], descent: 'psp' },
        {
          kind: 'symplectic',
          stratum: 'semisimple-cycles',
          cycles: [],
          selfDualBlocks: [
            {
              rank: 1,
              element: a.symbolicConstant(1),
              unipotentClass: { characteristic: 0, label },
            },
            { rank: 4, element: a.symbolicConstant(-1) },
          ],
        },
      );
      expect(row.qGreaterThan).toBe(0);
      expect(row.specialize({ fieldSize: 9, eigenvalues: {} }).value.toBigInt()).toBe(
        j === k ? 3282n : 3279n,
      );
      expect(() => row.specialize({ fieldSize: 3, eigenvalues: {} })).toThrow(/descend/);
    }
  }
});

// The pair sums only detect the square. Check the full marking on the
// same columns with independent unipotent rows, which also detect the
// relative sign inside the larger block. The sixth power fixes the last bit.
it('uses one S8(3) column alignment for ordinary and unipotent traces', () => {
  const sp = a.rootdatum('sp', 8);
  const columns = [
    // column, (4,2) label, (2) label, four unipotent values, twice the row 32 value
    [169, '42(2,11)', '2(11)', [6, -3, -6, 3], [15, -3]],
    [170, '42(11,2)', '2(2)', [6, -3, -6, 3], [15, 3]],
    [171, '42(2,2)', '2(11)', [-6, 3, 6, -3], [15, 3]],
    [172, '42(11,11)', '2(2)', [-6, 3, 6, -3], [15, -3]],
    [173, '42(11,11)', '2(11)', [3, -6, -3, 6], [-12, 0]],
    [174, '42(2,2)', '2(2)', [3, -6, -3, 6], [-12, 0]],
    [175, '42(2,11)', '2(2)', [-3, 6, 3, -6], [-12, 0]],
    [176, '42(11,2)', '2(11)', [-3, 6, 3, -6], [-12, 0]],
  ] as const;
  for (const [column, large, small, expected, [x, y]] of columns) {
    const mark = mixed(large, small);
    const values = a.unipotentCharacterValues(sp, mark, { scope: 'all' });
    const indices = [20, 11, 15, 12];
    expect(indices.map((i) => Number(values.characters[i].degree.evaluate(3)))).toEqual([
      19188, 25830, 41328, 47970,
    ]);
    expect(
      indices.map((i) => Number(values.scalar[i].evaluate(3))),
      'column ' + column,
    ).toEqual(expected);
    const row = a.symplecticInvolutionSeriesExpression(
      sp,
      { negative: [[0, 1, 2, 3], []], factors: [], descent: 'psp' },
      mark,
    );
    const coefficient = row.branches[1].terms[0].coefficient;
    expect(coefficient.toCanonical(4)).toEqual([
      [2, ['1/4', '0']],
      ...(y === 0 ? [] : [[3, ['0', y === 3 ? '1/2' : '-1/2']]]),
      [6, [x === 15 ? '1/4' : '-1/4', '0']],
    ]);
  }
});
