import { expect, it } from 'vitest';
import * as a from '../../src/index.js';
import { goOuterDatum as vector } from '../fixtures/OrthogonalSimilitudes.ts';
import { core, forms, one, x, y, reflection, regular, complement, wittSign } from './OuterRows.ts';
import { rationalValue } from '../../src/unipotent/green/factorization/GreenPolynomials.js';

const outer = a.evenOrthogonalOuterCharacterExpression;

const odd = {
  kind: 'odd-field',
  cycles: [],
  plusOne: { rank: 1 },
  minusOne: { rank: 0 },
  minusDiscriminant: 1,
} as const;

// In the split tensor model the twisted trace is tr(rho(A)rho(B)).
// In the nonsplit tensor model the Shintani norm gives the same SL2 row.
// Reflection, cyclic unipotent and marked pair give 1, J2, diag(x,1/x).
for (const form of forms) {
  it(
    'recovers the positive and negative SL2 extensions on ' + form + ' O4 in characteristic two',
    () => {
      const G = vector(2, form);
      for (const extension of [1, -1] as const) {
        for (const [sign, element, oppositeSign, opposite] of [
          [1, x, -1, y],
          [-1, y, 1, x],
        ] as const) {
          const row = {
            characteristic: 2,
            factors: [{ degree: 1, sign, partition: [1], character: 'chi' }],
            residual: {
              rank: 1,
              form: complement(form, sign),
              characterIndex: 0,
            },
          } as const;
          const id = outer(G, row, reflection, extension);
          let degree = a.q.pow(2).add(1);
          if (form === 'split') {
            degree = a.q.add(sign).pow(2);
          }
          expect(id.degree.equals(degree)).toBe(true);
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
                    sign: oppositeSign,
                    multiplicity: 1,
                    element: opposite,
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
    for (const [constituent, orderSign] of [
      ['+', 1],
      ['-', -1],
    ] as const) {
      for (const beta of [1, -1] as const) {
        const row = {
          factors: [],
          residual: { rank: 4, characterIndex },
          negative: { rank: 1, form, characterIndex: 0 },
          constituent,
        };
        let sum = a.q.mul(0);
        for (const i of ['11', '2']) {
          for (const j of ['11', '2']) {
            const p = {
              ...odd,
              minusDiscriminant: beta,
              plusOne: { rank: 4, unipotentLabel: '531(' + i + ',' + j + ')' },
            };
            const f = outer(G, row, p, 1);
            for (const t of f.terms) {
              expect(t.quadraticMinusOne).toBeUndefined();
              const c = rationalValue(t.coefficient);
              const scaled = c.numerator.mul(4n / c.denominator);
              if (i === '11') {
                sum = sum.add(scaled);
              } else {
                sum = sum.sub(scaled);
              }
            }
          }
        }
        const sign = wittSign(form) * beta * orderSign;
        expect(sum.equals(a.q.pow(4).mul(4 * sign))).toBe(true);
      }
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

it('rejects incompatible outer labels before evaluating', () => {
  const G = vector(3, 'split');
  const c = { characteristic: 2, factors: [], residual: { rank: 3, characterIndex: 2 } } as const;
  expect(() => outer(G, c, odd, 1)).toThrow(/characteristic/);
  expect(() => outer(G, { factors: [], residual: core(3, 'split') }, odd, 1)).toThrow(/rank/);
  expect(() =>
    outer(G, c, { ...regular, cycles: [{ length: 1, sign: 1, multiplicity: 3, element: x }] }, 1),
  ).toThrow(/fixed/);
  expect(() => outer(G, { ...c, residual: core(3, 'split') }, regular, 1, 1)).toThrow(
    /maximumTerms/,
  );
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
