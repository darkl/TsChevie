import { expect, it } from 'vitest';
import * as a from '../../src/index.js';
import { goOuterDatum as vector } from '../fixtures/OrthogonalSimilitudes.ts';
import { core, forms, one, x, y, reflection, regular, complement, wittSign } from './OuterRows.ts';
import { rationalValue } from '../../src/unipotent/green/factorization/GreenPolynomials.js';
import { polynomialCombination } from '../../src/unipotent/green/GreenKernel.js';

const outer = a.evenOrthogonalOuterCharacterExpression;

// A cyclic four-block has a singular fixed line. Add an identity
// plane to it. Its two isotropic lines or none give 2q+1 or 1 in
// the full kernel, including the cyclic radical.
it('retains the rational summands of a Dickson-odd (4,1,1) and counts fixed isotropic lines', () => {
  for (const form of forms) {
    const G = vector(3, form);
    const line = {
      characteristic: 2,
      factors: [{ degree: 1, sign: 1, partition: [1], character: 'lambda' }],
      residual: core(2, form),
    } as const;
    for (const plane of forms) {
      const p: a.EvenFieldOrthogonalOuterClass = {
        kind: 'even-field',
        cycles: [],
        fixed: [
          { kind: 'cyclic', length: 4, form: complement(form, wittSign(plane)) },
          { kind: 'paired', length: 1, form: plane },
        ],
      };
      const f = outer(G, line, p, 1);
      expect(f.parameter).toEqual(p);
      expect(f.terms).toHaveLength(1);
      let lineCount = a.q.pow(0);
      let expected = a.q.mul(2).sub(1);
      if (plane === 'split') {
        lineCount = a.q.mul(2).add(1);
        expected = a.q.pow(0).neg();
      }
      expect(f.terms[0].coefficient.equals(lineCount)).toBe(true);
      expect(
        outer(G, { characteristic: 2, factors: [], residual: core(3, form, true) }, p, -1).terms,
      ).toEqual([]);
      expect(
        outer(
          G,
          { characteristic: 2, factors: [], residual: core(3, form) },
          p,
          -1,
        ).terms[0].coefficient.equals(-1),
      ).toBe(true);
      const folded = {
        ...line,
        factors: [{ ...line.factors[0], sign: -1 as const }],
        residual: core(2, complement(form, -1)),
      };
      // On this column the signed anisotropic virtual induction is 1−q±q.
      // The positive extension has the opposite sign.

      for (const sign of [1, -1] as const) {
        const trace = outer(G, folded, p, sign);
        expect(trace.terms.map((t) => t.theta.argument)).toEqual([[one.expression]]);
        expect(trace.terms[0].coefficient.equals(expected.mul(sign))).toBe(true);
        expect(
          trace
            .specialize({ fieldSize: 2, eigenvalues: {}, character: [1] })
            .value.equals(sign * (1 - 2 * wittSign(plane))),
        ).toBe(true);
      }
    }
  }
});
it('validates the Witt sum, fixed dimension and Dickson parity before an induced zero', () => {
  const G = vector(3, 'split');
  const row = {
    characteristic: 2,
    factors: [{ degree: 1, sign: 1, partition: [3], character: 'rho' }],
  } as const;
  const v = { kind: 'cyclic', length: 2, form: 'split' } as const;
  const paired = { kind: 'paired', length: 2, form: 'split' } as const;
  expect(outer(G, row, { ...regular, fixed: [v, paired] }, 'induced').terms).toEqual([]);
  expect(() =>
    outer(G, row, { ...regular, fixed: [v, { ...paired, form: 'nonsplit' }] }, 'induced'),
  ).toThrow(/paired/);
  expect(() => outer(G, row, { ...regular, fixed: [v, { ...v, length: 4 }] }, 'induced')).toThrow(
    /Dickson/,
  );
  expect(() =>
    outer(G, row, { ...regular, fixed: [{ ...v, form: 'nonsplit' }, paired] }, 'induced'),
  ).toThrow(/Witt/);
  expect(() => outer(G, row, { ...regular, fixed: [v] }, 'induced')).toThrow(/dimension/);
});

// The q^(n−1) stable semisimple rows exhaust the cyclic column.
it('annihilates every nontrivial residual at a single cyclic block, even outside the folded series', () => {
  for (const form of forms) {
    const row = {
      characteristic: 2,
      factors: [],
      residual: { rank: 3, form, characterIndex: 2 },
    } as const;
    expect(outer(vector(3, form), row, regular, 1).terms).toEqual([]);
    const withLine = {
      ...row,
      factors: [{ degree: 1, sign: 1, partition: [1], character: 'xi' }],
    } as const;
    expect(outer(vector(4, form), withLine, regular, -1).terms).toEqual([]);
    const G = vector(5, form);
    const characterIndex = a
      .unipotentCharacters(vector(4, 'split'))
      .characters.findIndex((c) => c.name === 'D4');
    const cusp = {
      characteristic: 2,
      factors: [{ degree: 1, sign: wittSign(form), partition: [1], character: 'psi' }],
      residual: { rank: 4, characterIndex },
    } as const;
    expect(outer(G, cusp, regular, -1).terms).toEqual([]);
    // The marked singleton multiplies the symmetry trace by
    // the relative prime-to-p index in the folded group.
    const index = a.q
      .pow(8)
      .sub(1)
      .divExact(a.q.sub(wittSign(form)));
    const expected = new a.RationalLaurentPolynomial(
      a.q.pow(2).mul(a.q.sub(1).pow(2)).mul(a.q.pow(3).sub(1)).mul(index),
      2,
    );
    expect(expected.equals(outer(G, cusp, reflection, 1).terms[0].coefficient)).toBe(true);
  }
});

// The Klein quadric identifies singular lines with 2-spaces in 4-space.
// A symplectic polarity fixes (q+1)(q²+1) of these. The point/hyperplane
// incidence trace on the 31 constituent is q², leaving q³+q on 22.
it('orders the two singular-line constituents at a symmetry in O6', () => {
  for (const form of forms) {
    const G = vector(3, form);
    for (const [characterIndex, expected] of [
      [2, a.q.pow(3).add(a.q)],
      [3, a.q.pow(2)],
    ] as const) {
      const row = {
        characteristic: 2,
        factors: [],
        residual: { rank: 3, form, characterIndex },
      } as const;
      for (const extension of [1, -1] as const) {
        const f = outer(G, row, reflection, extension);
        if (characterIndex === 2) {
          expect(f.degree.equals(a.q.pow(4).add(a.q.pow(2)))).toBe(true);
        }
        expect(f.terms.map((t) => t.theta.argument)).toEqual([[]]);
        expect(f.terms[0].coefficient.equals(expected.mul(extension))).toBe(true);
      }
    }
  }
});

it('uses invariant line summands at higher rank and keeps the D4 forks separate', () => {
  const v = { kind: 'cyclic', length: 2, form: 'split' } as const;
  const w = { kind: 'paired', length: 1, form: 'split' } as const;
  for (const [form, first, second] of [
    ['split', 11, 10],
    ['nonsplit', 6, 4],
  ] as const) {
    const G = vector(4, form);
    const p = { ...reflection, fixed: [{ ...v, form }, v, v, w] };
    const row = {
      characteristic: 2,
      factors: [],
      residual: { rank: 4, form, characterIndex: first },
    } as const;
    // Three interchanges leave five fixed coordinates. For the opposite
    // relation the quadratic test is one nonzero linear form squared.
    expect(outer(G, row, p, 1).terms[0].coefficient.equals(a.q.pow(3).add(a.q))).toBe(true);
    const other = {
      ...row,
      residual: { ...row.residual, characterIndex: second },
    };
    expect(outer(G, other, p, 1).terms[0].coefficient.equals(a.q.pow(2))).toBe(true);
    if (form === 'split') {
      for (const characterIndex of [7, 8]) {
        expect(
          outer(G, { ...row, residual: { ...row.residual, characterIndex } }, p, 'induced').terms,
        ).toEqual([]);
      }
    }
  }
});

it('transports the negative singleton through arbitrary fixed summands and a mixed norm pair', () => {
  const row = {
    characteristic: 2,
    factors: [{ degree: 1, sign: -1, partition: [1], character: 'xi' }],
    residual: core(6, 'nonsplit'),
  } as const;
  const p = {
    ...reflection,
    cycles: [{ length: 1, sign: -1, multiplicity: 4, unipotentPartition: [3, 1], element: y }],
    fixed: [
      { kind: 'cyclic', length: 4, form: 'nonsplit' },
      { kind: 'paired', length: 1, form: 'nonsplit' },
    ],
  } as const;
  const f = outer(vector(7, 'split'), row, p, 1);
  // The U4(31) Green average for a distinguished negative singleton
  // gives q−1 for each of the two norm phases.
  expect(f.terms.map((t) => t.theta.argument)).toEqual([
    [one.expression],
    [y.expression],
    [{ kind: 'power', value: y.expression, exponent: -1 }],
  ]);
  expect(f.terms.map((t) => String(t.coefficient))).toEqual(['2q - 1', 'q - 1', 'q - 1']);
  expect(
    f
      .specialize({ fieldSize: 2, eigenvalues: { y: new a.Rational(1, 3) }, character: [1] })
      .value.equals(2),
  ).toBe(true);
});

it('identifies the two shorthands for a single fixed plane in a mixed class', () => {
  const G = vector(3, 'split');
  const cycles = [{ length: 1, sign: 1, multiplicity: 2, element: x }] as const;
  for (const [characterIndex, coefficient] of [
    [2, a.q.add(1)],
    [3, a.q],
  ] as const) {
    const row = { characteristic: 2, factors: [], residual: { rank: 3, characterIndex } } as const;
    for (const fixed of ['regular', 'reflection'] as const) {
      const f = outer(G, row, { kind: 'even-field', fixed, cycles }, 1);
      expect(f.terms[0].coefficient.equals(coefficient)).toBe(true);
    }
  }
});

// The signed singleton with Steinberg residual counts fixed singular lines
// whose perpendicular quotient carries a symmetry. On a cyclic four-block
// plus identity planes, only the bottom of the four-chain contributes.
it('counts the quotient symmetries in both Witt forms in every tested rank', () => {
  for (const n of [3, 4, 6]) {
    for (const form of forms) {
      const plane = { kind: 'paired', length: 1, form: 'split' } as const;
      const p = {
        ...reflection,
        fixed: [
          { kind: 'cyclic' as const, length: 4, form },
          ...Array.from({ length: n - 2 }, () => plane),
        ],
      };
      const row = {
        characteristic: 2,
        factors: [{ degree: 1, sign: 1, partition: [1], character: 'chi' }],
        residual: core(n - 1, form, true),
      } as const;
      const f = outer(vector(n, form), row, p, 1);
      expect(f.terms.map((t) => t.theta.argument)).toEqual([[one.expression]]);
      expect(f.terms[0].coefficient.equals(a.q.pow((n - 2) ** 2))).toBe(true);
    }
  }
});

it('recovers the two-cycle Green traces from flags and incidence in folded rank two', () => {
  for (const form of forms) {
    const G = vector(3, form);
    const v = { kind: 'cyclic', length: 2, form: 'split' } as const;
    const triple = { ...reflection, fixed: [{ ...v, form }, v, v] };
    const dual = {
      characteristic: 2,
      factors: [],
      residual: { rank: 3, characterIndex: 1, form },
    } as const;
    // q+1 possible quotient symmetries each have trace q. Remove q
    // from the self-dual 22 constituent and zero from Steinberg.
    expect(outer(G, dual, triple, 1).terms[0].coefficient.equals(a.q.pow(2))).toBe(true);
    expect(outer(G, dual, reflection, 1).terms[0].coefficient.equals(a.q.pow(2))).toBe(true);
    for (const sign of [1, -1] as const) {
      const row = {
        characteristic: 2,
        factors: [{ degree: 2, sign, partition: [1], character: 'chi' }],
        residual: {
          rank: 1,
          characterIndex: 0,
          form: complement(form, sign),
        },
      } as const;
      // Split induction has sign −, anisotropic induction sign +.
      // On three swaps Q_(+2)=1+q² and Q_(−2)=1−q².
      expect(outer(G, row, triple, 1).terms[0].coefficient.equals(a.q.pow(2).neg().sub(sign))).toBe(
        true,
      );
      for (const plane of forms) {
        const p: a.EvenFieldOrthogonalOuterClass = {
          ...reflection,
          fixed: [
            { kind: 'cyclic', length: 4, form: complement(form, wittSign(plane)) },
            { kind: 'paired', length: 1, form: plane },
          ],
        };
        expect(outer(G, dual, p, 1).terms).toEqual([]);
        const expected = a.q.mul(wittSign(plane)).sub(1).mul(sign);
        expect(outer(G, row, p, 1).terms[0].coefficient.equals(expected)).toBe(true);
      }
    }
  }
});

it('localizes the twisted line coefficients with a free GL factor and both reciprocal arguments', () => {
  const row = {
    characteristic: 2,
    factors: [{ degree: 1, sign: 1, partition: [1], character: 'xi' }],
    residual: { rank: 3, characterIndex: 2 },
  } as const;
  const G = vector(4, 'split');
  // At a symmetry the extensions have positive trace. Rational
  // parabolic induction multiplies by the mirror's line count.
  expect(
    outer(G, row, reflection, 1).terms[0].coefficient.equals(
      a.q
        .pow(3)
        .add(a.q)
        .mul(a.q.pow(6).sub(1).divExact(a.q.sub(1))),
    ),
  ).toBe(true);
  const p: a.EvenFieldOrthogonalOuterClass = {
    ...reflection,
    fixed: [
      { kind: 'cyclic', length: 4, form: 'split' },
      { kind: 'paired', length: 1, form: 'split' },
    ],
    cycles: [{ length: 1, sign: 1, element: x, multiplicity: 1 }],
  };
  const f = outer(G, row, p, 1);
  // The two eigenlines have the same 22 trace q on the quotient.
  for (const value of [x.expression, { kind: 'power', value: x.expression, exponent: -1 }]) {
    const t = f.terms.find((t) => JSON.stringify(t.theta.argument) === JSON.stringify([value]));
    expect(t?.coefficient.equals(a.q)).toBe(true);
  }
});

it('evaluates the negative three-cycle with its positive-at-a-symmetry extension', () => {
  const p: a.EvenFieldOrthogonalOuterClass = {
    ...reflection,
    fixed: [
      { kind: 'cyclic', length: 4, form: 'split' },
      { kind: 'paired', length: 1, form: 'split' },
      { kind: 'paired', length: 1, form: 'split' },
    ],
  };
  const row = {
    characteristic: 2,
    factors: [{ degree: 3, sign: -1, partition: [1], character: 'xi' }],
    residual: { rank: 1, form: 'nonsplit', characterIndex: 0 },
  } as const;
  const G = vector(4, 'split'),
    data = a.evenOrthogonalOuterSpringerData(G);
  const f = outer(G, row, p, 1);
  expect(f.terms).toHaveLength(1);
  expect(
    rationalValue(f.terms[0].coefficient).equals(
      polynomialCombination([[data.greenValue([[], [3]], p), -1]]),
    ),
  ).toBe(true);
});
