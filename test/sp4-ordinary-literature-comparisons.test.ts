import { expect, it } from 'vitest';
import * as a from '../src/index.js';

const group = a.rootdatum('sp', 4);
function marked(...labels: string[]): a.SymplecticSemisimpleCycleParameter {
  return {
    kind: 'symplectic',
    stratum: 'semisimple-cycles',
    cycles: [],
    selfDualBlocks: labels.map((label, index) => ({
      rank: labels.length === 1 ? 2 : 1,
      element: a.symbolicConstant(index === 0 ? 1 : -1),
      unipotentClass: { characteristic: 0, label },
    })),
  };
}

// An–Hiss, Restricting unipotent characters in finite symplectic groups,
// §4 and Remark 5.2. C1 and C2 use square and nonsquare upper entries.
// Exponents in toCanonical(4) count half-powers of q, with basis (1, i).
it('matches the ordered theta_3 column on C1 and C2, including the imaginary Gauss root', () => {
  for (const [label, real, imaginary] of [
    ['211(11)', '-1/2', '1/2'],
    ['211(2)', '1/2', '-1/2'],
  ] as const) {
    const row = a.symplecticInvolutionSeriesExpression(
      group,
      { negative: [[0], [2]], factors: [] },
      marked(label),
    );
    expect(row.degree).toEqual(new a.RationalLaurentPolynomial(a.q.pow(2).add(1), 2));
    expect(
      row.branches.map(({ qMod4, terms }) => {
        expect(terms).toHaveLength(1);
        expect(terms[0].theta.argument).toEqual([]);
        return [qMod4, terms[0].coefficient.toCanonical(4)];
      }),
    ).toEqual([
      [
        1,
        [
          [0, ['1/2', '0']],
          [3, [real, '0']],
        ],
      ],
      [
        3,
        [
          [0, ['1/2', '0']],
          [3, ['0', imaginary]],
        ],
      ],
    ]);
  }
});

// Derived from Deshpande, arXiv:0804.2722v2, (11), Props. 4.5, 4.11 and
// 6.4. See the guide for the two Weil traces in the sign projection.
it('separates theta_10 on t_b perpendicular to -t_d by the square class of bd', () => {
  for (const [b, d, sign] of [
    ['2(11)', '2(11)', 1],
    ['2(11)', '2(2)', -1],
    ['2(2)', '2(11)', -1],
    ['2(2)', '2(2)', 1],
  ] as const) {
    const parameter = marked(b, d);
    const rows = a.unipotentCharacterValues(group, parameter, { scope: 'all' });
    const index = rows.characters.findIndex(({ name }) => name === 'B2');
    expect(index).toBeGreaterThanOrEqual(0);
    const row = a.symplecticCharacterExpression(
      group,
      {
        characteristic: 0,
        residual: { rank: 2, characterIndex: rows.characterIndices[index] },
        factors: [],
      },
      parameter,
    );
    const expected = new a.RationalLaurentPolynomial(a.q.mul(sign).sub(1), 2);
    expect(row.degree).toEqual(new a.RationalLaurentPolynomial(a.q.mul(a.q.sub(1).pow(2)), 2));
    expect(rows.scalar[index]).toEqual(expected);
    expect(row.terms).toEqual([{ coefficient: expected, theta: { kind: 'theta', argument: [] } }]);
  }
});
