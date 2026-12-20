import { expect, it } from 'vitest';
import * as a from '../src/index.js';
import { rationalValue } from '../src/unipotent/class-functions/irreducible/even-symplectic/EvenPolynomials.js';
import { polynomialCombination } from '../src/unipotent/green/GreenKernel.js';

const forms = ['split', 'nonsplit'] as const;
const reflection = { kind: 'even-field', cycles: [], fixed: 'reflection' } as const;
const regular = { ...reflection, fixed: 'regular' } as const;
const odd = {
  kind: 'odd-field',
  cycles: [],
  plusOne: { rank: 1 },
  minusOne: { rank: 0 },
  minusDiscriminant: 1,
} as const;
const one = a.symbolicConstant(1);
const x = a.symbolicElement('x', { fieldDegree: 1 });
const y = a.symbolicElement('y', { fieldDegree: 2, norm: one });
const outer = a.evenOrthogonalOuterCharacterExpression;
function vector(n: number, form: (typeof forms)[number]) {
  return form === 'split' ? a.rootdatum('so', 2 * n) : a.rootdatum('so-', 2 * n);
}
function core(rank: number, form: (typeof forms)[number], st: boolean = false) {
  const G = vector(rank, form);
  const characterIndex = a
    .unipotentCharacters(G)
    .characters.findIndex((c) => c.degree.equals(st ? a.q.pow(rank * (rank - 1)) : 1));
  expect(characterIndex).toBeGreaterThanOrEqual(0);
  return { rank, form, characterIndex };
}

// In the split tensor model the twisted trace is tr(rho(A)rho(B)).
// In the nonsplit tensor model the Shintani norm gives the same SL2 row.
// Reflection, cyclic unipotent and marked pair give 1, J2, diag(x,1/x).
for (const form of forms) {
  it(
    'recovers the positive and negative SL2 extensions on ' + form + ' O4 in characteristic two',
    () => {
      const G = vector(2, form);
      for (const extension of [1, -1] as const) {
        for (const [sign, element] of [
          [1, x],
          [-1, y],
        ] as const) {
          const row = {
            characteristic: 2,
            factors: [{ degree: 1, sign, partition: [1], character: 'chi' }],
            residual: {
              rank: 1,
              form: (form === 'split') === (sign === 1) ? 'split' : 'nonsplit',
              characterIndex: 0,
            },
          } as const;
          const id = outer(G, row, reflection, extension);
          expect(
            id.degree.equals(form === 'split' ? a.q.add(sign).pow(2) : a.q.pow(2).add(1)),
          ).toBe(true);
          expect(id.terms).toHaveLength(1);
          expect(id.terms[0].coefficient.equals(a.q.add(sign).mul(extension))).toBe(true);
          expect(id.terms[0].theta.argument).toEqual([one.expression]);
          expect(
            outer(G, row, regular, extension).terms[0].coefficient.equals(extension * sign),
          ).toBe(true);
          const p = { ...reflection, cycles: [{ length: 1, sign, multiplicity: 1, element }] };
          const f = outer(G, row, p, extension);
          expect(f.terms.map((t) => t.theta.argument)).toEqual([
            [element.expression],
            [{ kind: 'power', value: element.expression, exponent: -1 }],
          ]);
          expect(f.terms.map((t) => String(t.coefficient))).toEqual([
            String(extension * sign),
            String(extension * sign),
          ]);
          expect(
            outer(
              G,
              row,
              {
                ...reflection,
                cycles: [
                  {
                    length: 1,
                    sign: sign === 1 ? -1 : 1,
                    multiplicity: 1,
                    element: sign === 1 ? y : x,
                  },
                ],
              },
              extension,
            ).terms,
          ).toEqual([]);
          expect(
            id
              .specialize({ fieldSize: 4, character: [1], eigenvalues: {} })
              .value.equals(extension * (4 + sign)),
          ).toBe(true);
        }
        const st = { characteristic: 2, factors: [], residual: core(2, form, true) } as const;
        expect(
          outer(G, st, reflection, extension).terms[0].coefficient.equals(a.q.mul(extension)),
        ).toBe(true);
        expect(outer(G, st, regular, extension).terms).toEqual([]);
      }
    },
  );

  it(
    'evaluates the folded Steinberg and free primary series above rank two in ' + form + ' O',
    () => {
      const G = vector(5, form);
      const st = { characteristic: 2, factors: [], residual: core(5, form, true) } as const;
      expect(outer(G, st, reflection, 1).terms[0].coefficient.equals(a.q.pow(16))).toBe(true);
      const cycle = { length: 1, sign: -1, multiplicity: 2, element: y } as const;
      const p = { ...reflection, cycles: [cycle] };
      // Sp4 x U2 has q-part q^5 and rational rank 3.
      expect(outer(G, st, p, 1).terms[0].coefficient.equals(a.q.pow(5).neg())).toBe(true);
      expect(
        outer(G, st, { ...p, cycles: [{ ...cycle, unipotentPartition: [2] }] }, 1).terms,
      ).toEqual([]);
      const line = {
        characteristic: 2,
        factors: [{ degree: 1, sign: 1, partition: [1], character: 'chi' }],
        residual: core(4, form),
      } as const;
      // Rational line induction counts every line in the symplectic quotient of the mirror.
      expect(
        outer(G, line, reflection, 1).terms[0].coefficient.equals(
          a.q.pow(8).sub(1).divExact(a.q.sub(1)),
        ),
      ).toBe(true);
      expect(outer(G, line, regular, 1).terms[0].coefficient.equals(1)).toBe(true);
    },
  );

  it('uses both odd discriminants and the spinor norm on ' + form + ' outer classes', () => {
    const G = vector(2, form);
    const residual = core(2, form);
    for (const beta of [1, -1] as const) {
      const p = { ...odd, minusDiscriminant: beta };
      const f = outer(G, { factors: [], residual, spinorTwist: true }, p, 1);
      expect(f.terms.map((t) => String(t.coefficient))).toEqual([String(beta)]);
      expect(
        f.specialize({ fieldSize: 3, eigenvalues: {}, character: [] }).value.equals(beta),
      ).toBe(true);
      const r = outer(
        G,
        { factors: [], residual, spinorTwist: true },
        { ...p, plusOne: { rank: 0 }, minusOne: { rank: 1, unipotentLabel: '2' } },
        -1,
      );
      expect(r.terms[0].quadraticMinusOne).toBe(true);
      expect(r.terms[0].coefficient.equals(-beta)).toBe(true);
      expect(
        r.specialize({ fieldSize: 5, eigenvalues: {}, character: [] }).value.equals(-beta),
      ).toBe(true);
    }
  });

  // Fourier projection onto the middle-chain sign eliminates every principal row.
  // The seed with defects (3,1) contributes eta*beta*q^4/4 per marked class.
  it('keeps the ordered cuspidal Fourier contribution on ' + form + ' O10', () => {
    const G = vector(5, form);
    const characterIndex = a
      .unipotentCharacters(vector(4, 'split'))
      .characters.findIndex((c) => c.name === 'D4');
    expect(characterIndex).toBeGreaterThanOrEqual(0);
    for (const constituent of ['+', '-'] as const)
      for (const beta of [1, -1] as const) {
        const row = {
          factors: [],
          residual: { rank: 4, characterIndex },
          negative: { rank: 1, form, characterIndex: 0 },
          constituent,
        };
        let sum = a.q.mul(0);
        for (const i of ['11', '2'])
          for (const j of ['11', '2']) {
            const p = {
              ...odd,
              minusDiscriminant: beta,
              plusOne: { rank: 4, unipotentLabel: '531(' + i + ',' + j + ')' },
            };
            const f = outer(G, row, p, 1);
            for (const t of f.terms) {
              expect(t.quadraticMinusOne).toBeUndefined();
              const c = t.coefficient;
              const scaled = 'denominator' in c ? c.numerator.mul(4n / c.denominator) : c.mul(4);
              sum = sum.add(scaled.mul(i === '11' ? 1 : -1));
            }
          }
        const sign = (form === 'split' ? 1 : -1) * beta * (constituent === '+' ? 1 : -1);
        expect(sum.equals(a.q.pow(4).mul(4 * sign))).toBe(true);
      }
  });
}

it('induces a noninvariant row and forbids a sign on it', () => {
  const G = vector(2, 'split');
  const row = { factors: [], residual: { rank: 2, characterIndex: 1 } };
  const even = { ...row, characteristic: 2 } as const;
  for (const f of [outer(G, row, odd, 'induced'), outer(G, even, regular, 'induced')]) {
    expect(f.terms).toEqual([]);
    expect(f.degree.equals(a.q.mul(2))).toBe(true);
  }
  expect(() => outer(G, row, odd, 1)).toThrow(/induc/i);
  expect(() => outer(G, even, regular, -1)).toThrow(/induc/i);
  expect(() => outer(G, { factors: [], residual: core(2, 'split') }, odd, 'induced')).toThrow(
    /extension/i,
  );
});

it('identifies the negative dual plane on the outer component by its quadratic character', () => {
  for (const form of forms) {
    const G = vector(2, form);
    const row = {
      factors: [{ degree: 1, sign: 1 as const, partition: [1], character: 'psi' }],
      negativePlane: { form },
    };
    for (const beta of [1, -1] as const) {
      const f = outer(G, row, { ...odd, minusDiscriminant: beta }, 1);
      const expected = beta;
      // This is line induction with spinor character on the residual plane.
      // Waldspurger 3.6(iv) exchanges the symbols in either Witt form.
      expect(f.terms[0].coefficient.equals(a.q.add(1).mul(expected))).toBe(true);
      const g = outer(
        G,
        row,
        {
          ...odd,
          minusDiscriminant: beta,
          plusOne: { rank: 0 },
          cycles: [{ length: 1, sign: 1, multiplicity: 1, element: x }],
        },
        1,
      );
      expect(g.terms.map((t) => t.theta.argument)).toEqual([
        [x.expression],
        [{ kind: 'power', value: x.expression, exponent: -1 }],
      ]);
      expect(g.terms.map((t) => String(t.coefficient))).toEqual([
        String(expected),
        String(expected),
      ]);
    }
  }
});

it('retains the dual orbit conditions for an induced row without fixed dual spaces', () => {
  const c = { degree: 1, sign: 1, partition: [1] } as const;
  const row = {
    factors: [
      { ...c, character: 'lambda' },
      { ...c, character: 'rho' },
    ],
  } as const;
  const F = outer(vector(2, 'split'), row, odd, 'induced');
  expect(F.terms).toEqual([]);
  expect(F.degree.equals(a.q.add(1).pow(2).mul(2))).toBe(true);
  expect(F.specialize({ fieldSize: 7, character: [1, 2], eigenvalues: {} }).value.equals(0)).toBe(
    true,
  );
  expect(() => F.specialize({ fieldSize: 7, character: [1, 5], eigenvalues: {} })).toThrow();
  expect(() => F.specialize({ fieldSize: 8, character: [1, 2], eigenvalues: {} })).toThrow();
});

it('rejects unproved folded rows and incompatible outer labels before evaluating', () => {
  const G = vector(3, 'split');
  const c = { characteristic: 2, factors: [], residual: { rank: 3, characterIndex: 2 } } as const;
  expect(() =>
    outer(vector(4, 'split'), { ...c, residual: { rank: 4, characterIndex: 4 } }, reflection, 1),
  ).toThrow(/Steinberg/);
  expect(() => outer(G, c, odd, 1)).toThrow(/characteristic/);
  expect(() => outer(G, { factors: [], residual: core(3, 'split') }, odd, 1)).toThrow(/rank/);
  expect(() =>
    outer(G, c, { ...regular, cycles: [{ length: 1, sign: 1, multiplicity: 3, element: x }] }, 1),
  ).toThrow(/fixed/);
  expect(() => outer(G, { ...c, residual: core(3, 'split') }, regular, 1, 1)).toThrow(
    /maximumTerms/,
  );
});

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
          { kind: 'cyclic', length: 4, form: plane === form ? 'split' : 'nonsplit' },
          { kind: 'paired', length: 1, form: plane },
        ],
      };
      const f = outer(G, line, p, 1);
      expect(f.parameter).toEqual(p);
      expect(f.terms).toHaveLength(1);
      expect(f.terms[0].coefficient.equals(plane === 'split' ? a.q.mul(2).add(1) : 1)).toBe(true);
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
        residual: core(2, form === 'split' ? 'nonsplit' : 'split'),
      };
      // On this column the signed anisotropic virtual induction is 1−q±q.
      // The positive extension has the opposite sign.
      const expected = plane === 'split' ? a.q.pow(0).neg() : a.q.mul(2).sub(1);
      for (const sign of [1, -1] as const) {
        const trace = outer(G, folded, p, sign);
        expect(trace.terms.map((t) => t.theta.argument)).toEqual([[one.expression]]);
        expect(trace.terms[0].coefficient.equals(expected.mul(sign))).toBe(true);
        expect(
          trace
            .specialize({ fieldSize: 2, eigenvalues: {}, character: [1] })
            .value.equals(sign * (plane === 'split' ? -1 : 3)),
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
      factors: [{ degree: 1, sign: form === 'split' ? 1 : -1, partition: [1], character: 'psi' }],
      residual: { rank: 4, characterIndex },
    } as const;
    expect(outer(G, cusp, regular, -1).terms).toEqual([]);
    // The marked singleton multiplies the symmetry trace by
    // the relative prime-to-p index in the folded group.
    const index = a.q
      .pow(8)
      .sub(1)
      .divExact(a.q.sub(form === 'split' ? 1 : -1));
    const expected = new a.RationalLaurentPolynomial(
      a.q.pow(2).mul(a.q.sub(1).pow(2)).mul(a.q.pow(3).sub(1)).mul(index),
      2,
    );
    expect(expected.equals(outer(G, cusp, reflection, 1).terms[0].coefficient)).toBe(true);
  }
});

// Digne–Michel, Prop. 2.13. The connected centralizers in odd
// characteristic are B2 and B1 x B1. In characteristic two three
// hyperbolic swaps square to one but are not quasi-semisimple.
it('checks the disconnected Steinberg sign and support independently of the square', () => {
  const G = vector(3, 'split');
  const row = { factors: [], residual: core(3, 'split', true) };
  for (const beta of [1, -1] as const) {
    for (const [r, s, power] of [
      [2, 0, 4],
      [1, 1, 2],
    ] as const) {
      const p = { ...odd, plusOne: { rank: r }, minusOne: { rank: s }, minusDiscriminant: beta };
      expect(outer(G, row, p, 1).terms[0].coefficient.equals(a.q.pow(power))).toBe(true);
      expect(outer(G, row, p, -1).terms[0].coefficient.equals(a.q.pow(power).neg())).toBe(true);
    }
  }
  const swap = { kind: 'cyclic', length: 2, form: 'split' } as const;
  const plane = { kind: 'paired', length: 1, form: 'split' } as const;
  for (const n of [3, 4, 6]) {
    const H = vector(n, 'split');
    const st = { characteristic: 2, factors: [], residual: core(n, 'split', true) } as const;
    const single = { ...reflection, fixed: [swap, ...Array<typeof plane>(n - 1).fill(plane)] };
    const triple = {
      ...reflection,
      fixed: [swap, swap, swap, ...Array<typeof plane>(n - 3).fill(plane)],
    };
    expect(outer(H, st, single, 1).terms[0].coefficient.equals(a.q.pow((n - 1) ** 2))).toBe(true);
    expect(outer(H, st, triple, 1).terms).toEqual([]);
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
        if (characterIndex === 2) expect(f.degree.equals(a.q.pow(4).add(a.q.pow(2)))).toBe(true);
        expect(f.terms.map((t) => t.theta.argument)).toEqual([[]]);
        expect(f.terms[0].coefficient.equals(expected.mul(extension))).toBe(true);
      }
    }
  }
});

it('uses invariant line summands at higher rank and keeps the D4 forks separate', () => {
  const v = { kind: 'cyclic', length: 2, form: 'split' } as const;
  const w = { kind: 'paired', length: 1, form: 'split' } as const;
  for (const form of forms) {
    const G = vector(4, form);
    const p = { ...reflection, fixed: [{ ...v, form }, v, v, w] };
    const row = {
      characteristic: 2,
      factors: [],
      residual: { rank: 4, form, characterIndex: form === 'split' ? 11 : 6 },
    } as const;
    // Three interchanges leave five fixed coordinates. For the opposite
    // relation the quadratic test is one nonzero linear form squared.
    expect(outer(G, row, p, 1).terms[0].coefficient.equals(a.q.pow(3).add(a.q))).toBe(true);
    const other = {
      ...row,
      residual: { ...row.residual, characterIndex: form === 'split' ? 10 : 4 },
    };
    expect(outer(G, other, p, 1).terms[0].coefficient.equals(a.q.pow(2))).toBe(true);
    if (form === 'split')
      for (const characterIndex of [7, 8]) {
        expect(
          outer(G, { ...row, residual: { ...row.residual, characterIndex } }, p, 'induced').terms,
        ).toEqual([]);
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
  for (const characterIndex of [2, 3]) {
    const row = { characteristic: 2, factors: [], residual: { rank: 3, characterIndex } } as const;
    for (const fixed of ['regular', 'reflection'] as const) {
      const f = outer(G, row, { kind: 'even-field', fixed, cycles }, 1);
      expect(f.terms[0].coefficient.equals(characterIndex === 2 ? a.q.add(1) : a.q)).toBe(true);
    }
  }
});

// The signed singleton with Steinberg residual counts fixed singular lines
// whose perpendicular quotient carries a symmetry. On a cyclic four-block
// plus identity planes, only the bottom of the four-chain contributes.
it('counts the quotient symmetries in both Witt forms in every tested rank', () => {
  for (const n of [3, 4, 6])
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
          form: (form === 'split') === (sign === 1) ? 'split' : 'nonsplit',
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
            { kind: 'cyclic', length: 4, form: plane === form ? 'split' : 'nonsplit' },
            { kind: 'paired', length: 1, form: plane },
          ],
        };
        expect(outer(G, dual, p, 1).terms).toEqual([]);
        const expected = a.q
          .mul(plane === 'split' ? 1 : -1)
          .sub(1)
          .mul(sign);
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
