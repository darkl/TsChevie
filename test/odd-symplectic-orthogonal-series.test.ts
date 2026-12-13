import { expect, it } from 'vitest';
import * as a from '../src/index.js';

const mu = a.symbolicElement('mu', { fieldDegree: 1 });
const rho = a.symbolicElement('rho', { fieldDegree: 2 });
const outer = {
  fieldSize: 3,
  eigenvalues: { mu: new a.Rational(1, 2), rho: new a.Rational(1, 4) },
};
const inner = { fieldSize: 3, eigenvalues: {} };

function dual(rank: number, sign: 1 | -1, characterIndex: number): a.SymplecticJordanCharacter {
  return { characteristic: 0, orthogonal: { rank, sign, characterIndex }, factors: [] };
}

function fixed(rank: number, label?: string): a.SymplecticSemisimpleCycleParameter {
  return {
    kind: 'symplectic',
    stratum: 'semisimple-cycles',
    cycles: [],
    selfDualBlocks: [
      {
        rank,
        element: a.symbolicConstant(1),
        ...(label ? { unipotentClass: { characteristic: 0, label } } : {}),
      },
    ],
  };
}

function exchange(label: string): a.SymplecticSemisimpleCycleParameter {
  return {
    kind: 'symplectic',
    stratum: 'semisimple-cycles',
    cycles: [],
    multiplier: mu,
    selfDualBlocks: [{ rank: 1, element: rho, unipotentClass: { characteristic: 0, label } }],
  };
}

// GAP3 gap3-jm 64365f30757f5374c86511b377d7d98eb15c1e02.
// U4(2).2 row 3. The independent even Wall trace on the two
// rational multiplicity forms is 1 ± q. Centralizers at q=3 are 108,216.
it('recovers the projective Weil row from the split orthogonal trivial label', () => {
  const g = a.rootdatum('psp', 4);
  for (const [label, sign] of [
    ['22(11)', 1],
    ['22(2)', -1],
  ] as const) {
    const f = a.symplecticCharacterExpression(g, dual(2, 1, 3), fixed(2, label));
    expect(String(f.degree)).toBe('q^2 + 1');
    expect(f.terms).toHaveLength(1);
    expect(f.terms[0].coefficient.equals(a.q.mul(sign).add(1))).toBe(true);
    expect(f.specialize(inner).value.equals(1 + 3 * sign)).toBe(true);
  }
});

// The A1 x A1 pair of degree q has opposite signs on the
// positive two-cycle. The ordinary swap is the second simple root.
// One allocation per conjugate in the exchanged Sp2(q²), with
// weights ±1/2. GAP3 rows 15 and 16, columns 16,20,21.
it.each([
  [1, 1],
  [2, -1],
] as const)('separates the two split D2 labels on the nonsquare coset, index %i', (index, sign) => {
  const g = a.rootdatum('psp', 4);
  for (const label of ['11', '2(11)', '2(2)']) {
    const f = a.symplecticCharacterExpression(g, dual(2, 1, index), exchange(label));
    expect(String(f.degree)).toBe('q^3 + q');
    const Q = label === '11' ? a.q.pow(2).add(1) : a.q.pow(0);
    expect(f.specialize(outer).value.equals(Q.evaluate(3).mul(sign))).toBe(true);
    const twisted = a.symplecticCharacterExpression(
      g,
      { ...dual(2, 1, index), multiplierCharacter: 'omega' },
      exchange(label),
    );
    expect(
      twisted.specialize({ ...outer, character: [1] }).value.equals(Q.evaluate(3).mul(-sign)),
    ).toBe(true);
  }
});

it('keeps the nonsplit form and the actual shared central character', () => {
  const d = dual(2, -1, 1);
  const f = a.symplecticCharacterExpression(a.rootdatum('csp', 4), d, fixed(2));
  expect(String(f.degree)).toBe('q^2 - 1');
  expect(f.specialize(inner).value.equals(8)).toBe(true);
  const projective = a.symplecticCharacterExpression(a.rootdatum('psp', 4), d, fixed(2));
  expect(() => projective.specialize(inner)).toThrow(/scalar/);
  expect(() => a.symplecticCharacterExpression(a.rootdatum('sp', 4), d, fixed(2))).toThrow(
    /similitude|GSp/,
  );
});

// In the nonsplit D3 series, the trivial label has degree q^3−1.
// S6(3).2 row 3 on the two distinct transvection positions, cols 13,14.
it('matches the rank-three negative series on both involution sections', () => {
  const g = a.rootdatum('psp', 6);
  for (const [i, label, m, expected] of [
    [0, '2(11)', '1111', -9],
    [1, '11', '211(11)', 3],
  ] as const) {
    const f = a.symplecticCharacterExpression(g, dual(3, -1, 4), {
      kind: 'symplectic',
      stratum: 'semisimple-cycles',
      cycles: [],
      selfDualBlocks: [
        { rank: 1, element: a.symbolicConstant(-1), unipotentClass: { label, characteristic: 0 } },
        {
          rank: 2,
          element: a.symbolicConstant(1),
          unipotentClass: { label: m, characteristic: 0 },
        },
      ],
    });
    expect(String(f.degree)).toBe('q^3 - 1');
    expect(f.specialize(inner).value.equals(expected), String(i)).toBe(true);
    expect(() => f.specialize({ fieldSize: 5, eigenvalues: {} })).toThrow(/scalar/);
  }
});
