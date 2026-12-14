import { expect, it } from 'vitest';
import * as a from '../src/index.js';

const mu = a.symbolicElement('mu', { fieldDegree: 1 });
const rho = a.symbolicElement('rho', { fieldDegree: 2 });
const csp = a.rootdatum('csp', 8);
const pgsp = a.rootdatum('psp', 8);
const plus = a.symbolicConstant(1);
const minus = a.symbolicConstant(-1);

function dual(index: number, sign: 1 | -1 = 1): a.SymplecticJordanCharacter {
  return { characteristic: 0, orthogonal: { rank: 4, sign, characterIndex: index }, factors: [] };
}
function prescribed(
  large: string = '42(11,11)',
  small: string = '2(11)',
): a.SymplecticSemisimpleCycleParameter {
  return {
    kind: 'symplectic',
    stratum: 'semisimple-cycles',
    cycles: [],
    selfDualBlocks: [
      { rank: 3, element: plus, unipotentClass: { characteristic: 0, label: large } },
      { rank: 1, element: minus, unipotentClass: { characteristic: 0, label: small } },
    ],
  };
}
const exchanged: a.SymplecticSemisimpleCycleParameter = {
  kind: 'symplectic',
  stratum: 'semisimple-cycles',
  cycles: [],
  multiplier: mu,
  selfDualBlocks: [
    { rank: 2, element: rho, unipotentClass: { characteristic: 0, label: '4(11)' } },
  ],
};
const q3 = { fieldSize: 3, eigenvalues: { mu: new a.Rational(1, 2), rho: new a.Rational(1, 4) } };

// Li, arXiv:2005.03916, Remark 2.4(2a). A nondegenerate D symbol
// fixes the quadratic multiplier twist, including below the IC comparison range.
it('vanishes on the nonsquare coset for both Witt signs after checking the marks and descent', () => {
  for (const [sign, indices] of [
    [1, [4, 5, 9, 13]],
    [-1, [0, 1, 5, 9]],
  ] as const) {
    for (const i of indices) {
      const row = a.symplecticCharacterExpression(csp, dual(i, sign), exchanged);
      expect(row.squareRestriction?.multiplierSquareClass).toBe('nonsquare');
      expect(row.terms).toEqual([]);
      expect(row.specialize(q3).value.equals(0)).toBe(true);
    }
  }
  const marked = a.projectiveSymplecticClassTypes(pgsp, { scope: 'all' }).classInfo({
    primary: [],
    selfDual: [{ root: 'exchanged', rank: 2, unipotentLabel: '4(11)' }],
    multiplierSquareClass: 'nonsquare',
    scalarOrder: 2,
  });
  const row = a.symplecticCharacterExpression(pgsp, dual(13), marked.parameter);
  expect(row.specialize(q3).value.equals(0)).toBe(true);
  expect(() => row.specialize({ fieldSize: 3, eigenvalues: { mu: 0, rho: 0 } })).toThrow();
  const invalid = a.symplecticCharacterExpression(pgsp, dual(0, -1), exchanged);
  expect(() => invalid.specialize(q3)).toThrow(/scalar/);
});

// Waldspurger §13.6 with (m1,m2)=(0,2). For q=1 mod 4 all the prescribed
// multiplicity forms have square determinant. The ordered pair sum
// retains just the q and q^3 columns, with independent signs from §2.1.
it('matches the four labeled split SO8 rows over the (4,2) and (2) column', () => {
  const expected = [
    [13, 'D4', 1, -1, 1092],
    [5, '1.21', 1, 1, 1105],
    [9, '.22', -1, -1, -1105],
    [4, '11.2', -1, 1, -1092],
  ] as const;
  const rows = a.unipotentCharacters(a.rootdatum('so', 8)).characters;
  for (const [i, name, cubic, linear, value] of expected) {
    expect(rows[i].name).toBe(name);
    const row = a.symplecticCharacterExpression(pgsp, dual(i), prescribed());
    expect(row.squareRestriction?.qGreaterThan).toBe(0);
    const terms = row.terms.filter((t) => t.qMod4 === 1);
    expect(terms).toHaveLength(1);
    const polynomial = new a.RationalLaurentPolynomial(
      a.q.pow(3).mul(cubic).add(a.q.mul(linear)),
      2,
    );
    expect(polynomial.equals(terms[0].coefficient)).toBe(true);
    expect(terms[0].theta.argument).toEqual([]);
    // For q = 3 mod 4 the split origin for (4,2) has signs −,+ on
    // lengths 2,4. Mark +,− there and − on the rank-one block (§13.6).
    const other = a.symplecticCharacterExpression(pgsp, dual(i), prescribed('42(2,2)', '2(2)'));
    const conjugate = other.terms.filter((t) => t.qMod4 === 3);
    expect(conjugate).toHaveLength(1);
    const opposite = new a.RationalLaurentPolynomial(
      polynomial.numerator.neg(),
      polynomial.denominator,
    );
    expect(opposite.equals(conjugate[0].coefficient)).toBe(true);
    expect(
      other.specialize({ fieldSize: 11, eigenvalues: {} }).value.equals(opposite.evaluate(11)),
    ).toBe(true);
    expect(row.specialize({ fieldSize: 13, eigenvalues: {} }).value.equals(value)).toBe(true);
    expect(
      row.specialize({ fieldSize: 5, eigenvalues: {} }).value.equals(polynomial.evaluate(5)),
    ).toBe(true);
    expect(
      other.specialize({ fieldSize: 7, eigenvalues: {} }).value.equals(opposite.evaluate(7)),
    ).toBe(true);
  }
});

// CTblLib 1.3.11, S8(3). These are sums of ordinary constituents on
// PSp8(3), the square subgroup of PGSp8(3). Columns 169–176 have order
// 18, centralizer 2916 and ninth power 2 (the 6+2 involution). Squaring
// joins the two size-two chains. The anisotropic plane has |O₂⁻|=8
// versus |O₂⁺|=4 for the split plane, identifying the two rational cuts.
it('matches ordinary constituent sums on both rational cuts in PSp8(3)', () => {
  // SO index, constituent degree, columns 169–172 and 173–176.
  const cases = [
    [13, 115128, 15, -12], // rows 32 + 33
    [9, 387450, -12, 15], // rows 53 + 54
    [4, 719550, -15, 12], // rows 68 + 69
    [5, 991872, 12, -15], // rows 82 + 83
  ] as const;
  for (const [index, degree, anisotropic, split] of cases) {
    for (const [small, expected] of [
      ['2(11)', anisotropic],
      ['2(2)', split],
    ] as const) {
      const row = a.symplecticCharacterExpression(pgsp, dual(index), prescribed('42(2,2)', small));
      expect(row.degree.evaluate(3).equals(2 * degree)).toBe(true);
      expect(row.specialize({ fieldSize: 3, eigenvalues: {} }).value.equals(expected)).toBe(true);
    }
  }
});

// Six singles, defect six. Removing the unique 5-cohook of ^2D9 gives
// D4 with cohook sign −1 and type-D correction −1 (Lübeck–Malle,
// Thm 3.2). The negative cycle reverses the relative split-rank sign.
// Its quadratic character on the element remains a separate phase.
it('retains the cuspidal label and a quadratic torus phase on the nonsplit D9 series', () => {
  const x = a.symbolicElement('x', { fieldDegree: 10, norm: plus, normToDegree: 5 });
  const group = a.rootdatum('csp', 18);
  const index = 185;
  expect(a.unipotentCharacters(a.rootdatum('so-', 18)).characters[index].name).toBe('^2D9');
  const marked = (large: string) =>
    a.symplecticCharacterExpression(
      group,
      { characteristic: 0, factors: [], orthogonal: { rank: 9, sign: -1, characterIndex: index } },
      {
        ...prescribed(large),
        cycles: [{ length: 5, sign: -1, multiplicity: 1, element: x }],
      },
    );
  // Hold the primitive sign at length two fixed as κ(−1) changes.
  const rows = [marked('42(11,11)'), marked('42(2,2)')];
  for (const [i, linear] of [1, -1].entries()) {
    expect(rows[i].terms.map((term) => term.qMod4)).toEqual([1, 3]);
    const term = rows[i].terms[i];
    const expected = new a.RationalLaurentPolynomial(a.q.mul(linear).sub(a.q.pow(3)), 2);
    expect(expected.equals(term.coefficient)).toBe(true);
    expect(term.orthogonalPhase).toEqual([
      {
        argument: x.expression,
        exponent: new a.RationalLaurentPolynomial(a.q.pow(5).add(1), 2),
      },
    ]);
  }
  // A generator and its square both have full reciprocal orbit.
  for (const [k, expected] of [
    [1, 15],
    [2, -15],
  ] as const) {
    const marks = { fieldSize: 3, eigenvalues: { x: new a.Rational(k, 244) } };
    expect(rows[1].specialize(marks).value.equals(expected)).toBe(true);
  }
});

it('preserves simultaneous similitude and detects a single label change in the two residues', () => {
  const value = (p: a.SymplecticSemisimpleCycleParameter, q: number) =>
    a.symplecticCharacterExpression(pgsp, dual(13), p).specialize({ fieldSize: q, eigenvalues: {} })
      .value;
  expect(value(prescribed('42(2,2)'), 11).equals(671)).toBe(true);
  expect(value(prescribed('42(2,2)', '2(2)'), 13).equals(1092)).toBe(true);
  expect(value(prescribed('42(11,11)', '2(2)'), 13).equals(-1105)).toBe(true);
  const p = prescribed();
  expect(value({ ...p, selfDualBlocks: [...p.selfDualBlocks!].reverse() }, 13).equals(1092)).toBe(
    true,
  );
});

// A multiplier twist b contributes μ^b. The common scalar offset for
// nonsplit D4 is 2(q−1)+1, giving central character z on zI.
it('keeps the central scalar and multiplier phases for a nonsplit dual label', () => {
  const x = a.symbolicElement('x', { fieldDegree: 1 });
  const row = a.symplecticCharacterExpression(
    csp,
    { ...dual(0, -1), multiplierCharacter: 'omega' },
    {
      kind: 'symplectic',
      stratum: 'semisimple-cycles',
      cycles: [],
      multiplier: mu,
      selfDualBlocks: [{ rank: 4, element: x }],
    },
  );
  const degree = row.degree.evaluate(13);
  const expected = a.CyclotomicNumber.rootOfUnity(12, 3).mul(degree);
  const marks = {
    fieldSize: 13,
    eigenvalues: { mu: new a.Rational(1, 6), x: new a.Rational(1, 12) },
  };
  expect(row.specialize({ ...marks, character: [1] }).value.equals(expected)).toBe(true);
  expect(row.specialize({ ...marks, character: [7] }).value.equals(expected)).toBe(true);
  expect(row.terms[0].theta.argument).toEqual([mu.expression]);
  expect(row.terms[0].orthogonalPhase?.[0].argument).toEqual(x.expression);
});

// A length-three positive cycle and a singleton in the two D4 cosets.
// The Weyl centralizer in B4 has twice its order in D4. On a regular
// primary the actual value therefore uses twice the signed SO torus entry.
it('matches the two rational SO8 torus columns and removes the unmarked square root of μ', () => {
  const x = a.symbolicElement('x', { fieldDegree: 3 });
  for (const [sign, group, indices, s] of [
    [1, a.rootdatum('so', 8), [4, 5, 9, 13], a.symbolicElement('s', { fieldDegree: 1 })],
    [-1, a.rootdatum('so-', 8), [0, 1, 5, 9], a.symbolicElement('s', { fieldDegree: 2, norm: mu })],
  ] as const) {
    const column = a.lusztigInduction(group, [], [2, 3]).scalar[0];
    for (const i of indices) {
      const row = a.symplecticCharacterExpression(csp, dual(i, sign), {
        kind: 'symplectic',
        stratum: 'semisimple-cycles',
        multiplier: mu,
        cycles: [
          { length: 1, sign, multiplicity: 1, element: s },
          { length: 3, sign: 1, multiplicity: 1, element: x },
        ],
      });
      expect(row.squareRestriction?.multiplierSquareClass).toBe('either');
      const weight = 2n * BigInt(sign) * column[i];
      if (weight === 0n) {
        expect(row.terms).toHaveLength(0);
        continue;
      }
      expect(row.terms.map((t) => t.qMod4)).toEqual([1, 3]);
      for (const t of row.terms) {
        expect(t.coefficient.equals(weight)).toBe(true);
        expect(t.orthogonalPhase?.map((p) => p.argument)).toEqual([
          s.expression,
          x.expression,
          mu.expression,
        ]);
        // ((4(q−1)+1−sign)−(q−sign)−(q³−1))/4
        const correction = new a.RationalLaurentPolynomial(a.q.mul(3).sub(2).sub(a.q.pow(3)), 4);
        expect(correction.equals(t.orthogonalPhase![2].exponent)).toBe(true);
      }
      if (sign === 1) {
        // The q=3 multiplier is nonsquare. At q=5 the multiplier is 1
        // and both primary coordinates have quadratic sign −1.
        const marks = {
          fieldSize: 3,
          eigenvalues: { mu: new a.Rational(1, 2), s: 0, x: new a.Rational(1, 26) },
        };
        expect(row.specialize(marks).value.equals(0)).toBe(true);
        expect(
          row
            .specialize({
              fieldSize: 5,
              eigenvalues: { mu: 0, s: new a.Rational(1, 4), x: new a.Rational(1, 124) },
            })
            .value.equals(weight),
        ).toBe(true);
        // At q=13 normalize by c with exponent 1/12. Both normalized
        // primary coordinates are primitive, hence the quadratic product is +1.
        const at13 = {
          fieldSize: 13,
          eigenvalues: {
            mu: new a.Rational(1, 6),
            s: new a.Rational(1, 6),
            x: new a.Rational(1, 12).add(new a.Rational(1, 2196)),
          },
        };
        expect(row.specialize(at13).value.equals(weight)).toBe(true);
      }
    }
  }
});

it('adds the two actual Sp10 constituents, retaining the outer determinant and scalar descent', () => {
  const group = a.rootdatum('psp', 10);
  const x = a.symbolicElement('x', { fieldDegree: 1 });
  const c = a.symbolicElement('c', { fieldDegree: 1 });
  const m = a.symbolicElement('m', { fieldDegree: 1 });
  const cycles = [{ length: 1, sign: 1, multiplicity: 1, element: x }] as const;
  const factors = [{ degree: 1, sign: 1, partition: [1], character: 'd' }] as const;
  const character = { ...dual(5), factors, multiplierCharacter: 'omega' };
  const marks = {
    fieldSize: 13,
    character: [2, -1],
    eigenvalues: {
      mu: new a.Rational(1, 6),
      c: new a.Rational(1, 12),
      m: new a.Rational(7, 12),
      x: new a.Rational(1, 6),
    },
  };
  const ordered = (
    [
      [
        [0, 2],
        [1, 3],
      ],
      [
        [1, 3],
        [0, 2],
      ],
    ] as const
  ).map(
    (negative) =>
      a
        .symplecticInvolutionSeriesExpression(
          a.rootdatum('sp', 10),
          { negative, factors },
          { ...prescribed(), cycles },
        )
        .specialize({ fieldSize: 13, character: [2], eigenvalues: { x: new a.Rational(1, 12) } })
        .value,
  );
  expect(ordered[0].b.isZero).toBe(false);
  expect(ordered[0].b.add(ordered[1].b).isZero).toBe(true);
  const sum = ordered[0].a.add(ordered[1].a);
  expect(sum.equals(1039)).toBe(true);
  const sample = prescribed();
  const fixed = sample.selfDualBlocks!.map((b, i) => ({ ...b, element: [c, m][i] }));
  for (const selfDualBlocks of [fixed, [...fixed].reverse()]) {
    const row = a.symplecticCharacterExpression(group, character, {
      ...sample,
      cycles,
      multiplier: mu,
      selfDualBlocks,
    });
    expect(row.squareRestriction?.qGreaterThan).toBe(0);
    expect(row.terms.every((t) => t.theta.argument[1].kind === 'eigenvalue')).toBe(true);
    expect(row.specialize(marks).value.equals(sum)).toBe(true);
    expect(() => row.specialize({ ...marks, character: [1, -1] })).toThrow(/scalar/);
  }
});

it('checks the full symbolic identity degree with a positive A1 factor and a larger negative factor', () => {
  const g = a.rootdatum('csp', 10);
  const identity: a.SymplecticSemisimpleCycleParameter = {
    kind: 'symplectic',
    stratum: 'semisimple-cycles',
    cycles: [],
    selfDualBlocks: [{ rank: 5, element: plus }],
  };
  for (const character of [
    { ...dual(13), residual: { rank: 1, characterIndex: 0 } },
    { characteristic: 0, factors: [], orthogonal: { rank: 5, sign: -1, characterIndex: 2 } },
  ] as const) {
    const row = a.symplecticCharacterExpression(g, character, identity);
    expect(row.squareRestriction?.qGreaterThan).toBe(0);
    expect(
      row.specialize({ fieldSize: 3, eigenvalues: {} }).value.equals(row.degree.evaluate(3)),
    ).toBe(true);
    expect(row.terms.map((t) => t.qMod4)).toEqual([1, 3]);
    for (const term of row.terms) {
      expect(term.coefficient).toEqual(row.degree);
    }
  }
});
