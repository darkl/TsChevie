import { expect, it } from 'vitest';
import * as a from '../src/index.js';

it('descends the two ordered O Steinberg extensions to the rational O image in both forms', () => {
  for (const form of ['split', 'nonsplit'] as const) {
    const group = form === 'split' ? a.rootdatum('so', 6) : a.rootdatum('so-', 6);
    const index = a
      .unipotentCharacters(group)
      .characters.findIndex((r) => r.degree.equals(a.q.pow(6)));
    for (const extension of [1, -1] as const) {
      const f = a.fullOrthogonalImageCharacterExpression(
        group,
        { factors: [], residual: { rank: 3, form, characterIndex: index } },
        {
          kind: 'odd-field',
          cycles: [],
          plusOne: { rank: 2 },
          minusOne: { rank: 0 },
          minusDiscriminant: 1,
        },
        extension,
      );
      expect(f.kind).toBe('o-image');
      expect(f.characterCoordinates).toEqual([]);
      expect(f.terms).toHaveLength(1);
      // A reflection has connected centralizer SO5 and p-part q^4.
      expect(f.terms[0].coefficient.equals(a.q.pow(4).mul(extension))).toBe(true);
      expect(f.terms[0].theta.argument).toEqual([]);
      expect(
        f
          .specialize({ fieldSize: 5, character: [], eigenvalues: {} })
          .value.equals(625 * extension),
      ).toBe(true);
    }
  }
});

it('descends the canonical nonsquare outer Steinberg and trivial GO traces through all scalars', () => {
  const multiplier = a.symbolicElement('mu', { fieldDegree: 1 });
  const scalarRoot = a.symbolicElement('c', { fieldDegree: 2 });
  const z = a.symbolicElement('z', { fieldDegree: 2, norm: multiplier });
  for (const form of ['split', 'nonsplit'] as const) {
    const group = form === 'split' ? a.rootdatum('pso', 4) : a.rootdatum('pso-', 4);
    for (const sign of [1, -1] as const) {
      for (const row of ['steinberg', 'trivial'] as const) {
        const f = a.projectiveOrthogonalOuterCharacterExpression(
          group,
          { row, extension: 1, multiplierCharacter: 'omega' },
          {
            multiplier,
            scalarRoot,
            exchanged: { rank: 0 },
            cycles: [
              { length: 1, sign, multiplicity: 1, element: sign === 1 ? a.symbolicConstant(1) : z },
            ],
          },
        );
        // Tensor contraction or Shintani gives St of a split or elliptic regular GL2 norm.
        const expected = row === 'steinberg' ? sign : 1;
        expect(f.terms[0].coefficient.equals(expected)).toBe(true);
        expect(f.characterConditions).toEqual([
          { kind: 'scalar-trivial', weights: [2], modulus: a.q.sub(1) },
        ]);
        expect(
          f
            .specialize({
              fieldSize: 5,
              character: [2],
              eigenvalues: {
                mu: new a.Rational(1, 4),
                c: new a.Rational(1, 8),
                ...(sign === -1 && { z: new a.Rational(1, 24) }),
              },
            })
            .value.equals(-expected),
        ).toBe(true);
        expect(() =>
          f.specialize({
            fieldSize: 5,
            character: [1],
            eigenvalues: {
              mu: new a.Rational(1, 4),
              c: new a.Rational(1, 8),
              ...(sign === -1 && { z: new a.Rational(1, 24) }),
            },
          }),
        ).toThrow(/scalar/);
      }
    }
  }
});
it('retains O Clifford induction and the central obstruction of a nonsplit spinor twist', () => {
  const G = a.rootdatum('so', 4);
  const row = { factors: [], residual: { rank: 2, characterIndex: 1 } } as const;
  const identity = {
    kind: 'even-orthogonal',
    stratum: 'semisimple-cycles',
    cycles: [],
    orientation: 'unique',
    plusOne: { rank: 2, form: 'split' },
  } as const;
  // Graph interchanges the two q-dimensional tensor axes. Clifford induction
  // adds their degrees on SO and has zero trace on its other component.
  const f = a.fullOrthogonalImageCharacterExpression(G, row, identity, 'induced');
  expect(f.degree.equals(a.q.mul(2))).toBe(true);
  expect(f.terms[0].coefficient.equals(a.q.mul(2))).toBe(true);
  const outer = a.fullOrthogonalImageCharacterExpression(
    G,
    row,
    {
      kind: 'odd-field',
      cycles: [],
      plusOne: { rank: 1 },
      minusOne: { rank: 0 },
      minusDiscriminant: 1,
    },
    'induced',
  );
  expect(outer.terms).toEqual([]);
  expect(outer.specialize({ fieldSize: 3, character: [], eigenvalues: {} }).value.equals(0)).toBe(
    true,
  );
  const spinor = a.orthogonalImageCharacterExpression(
    a.rootdatum('so-', 4),
    {
      factors: [],
      residual: { rank: 2, form: 'nonsplit', characterIndex: 1 },
      spinorTwist: true,
    },
    { ...identity, plusOne: { rank: 2, form: 'nonsplit' } },
  );
  // On -I the spinor norm is the nonsplit discriminant, hence -1.
  expect(spinor.characterConditions.at(-1)).toEqual({
    kind: 'scalar-trivial',
    weights: [],
    offset: new a.RationalLaurentPolynomial(a.q),
    modulus: a.LaurentPolynomial.of(2),
  });
  expect(() => spinor.specialize({ fieldSize: 5, character: [], eigenvalues: {} })).toThrow(
    /scalar/,
  );
});
