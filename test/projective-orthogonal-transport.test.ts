import { expect, it } from 'vitest';
import * as a from '../src/index.js';
import { integerInverse, multiply, transpose } from '../src/algebra/Matrix.js';
import { IntegerLattice } from '../src/algebra/IntegerLattice.js';

const mu = a.symbolicElement('mu', { fieldDegree: 1 });
const c = a.symbolicElement('c', { fieldDegree: 2 });
const x = a.symbolicElement('x', { fieldDegree: 1 });

it('keeps a coupled determinant and multiplier character on mixed PSO10 classes', () => {
  for (const form of ['split', 'nonsplit'] as const) {
    const G = form === 'split' ? a.rootdatum('pso', 10) : a.rootdatum('pso-', 10);
    const S = form === 'split' ? a.rootdatum('so', 8) : a.rootdatum('so-', 8);
    const characterIndex = a.unipotentCharacters(S).characters.findIndex((r) => r.degree.equals(1));
    const f = a.projectiveOrthogonalCharacterExpression(
      G,
      {
        orthogonal: {
          factors: [{ degree: 1, sign: 1, partition: [1], character: 'eta' }],
          residual: { rank: 4, form, characterIndex },
        },
        extension: 1,
        multiplierCharacter: 'omega',
      },
      {
        kind: 'nonsquare',
        multiplier: mu,
        scalarRoot: c,
        orientation: 'even',
        cycles: [{ length: 1, sign: 1, multiplicity: 3, unipotentPartition: [2, 1], element: x }],
        exchanged: { rank: 1, form },
      },
    );
    // Parabolic induction counts a projective line in the fixed space of each
    // GL3 Jordan (2,1) primary. Each of the two reciprocal choices contributes q+1.
    expect(f.terms).toHaveLength(2);
    for (const t of f.terms) {
      expect(t.coefficient.equals(a.q.add(1))).toBe(true);
    }
    expect(f.terms.map((t) => t.theta.argument)).toEqual([
      [x.expression, mu.expression],
      [
        {
          kind: 'product',
          factors: [mu.expression, { kind: 'power', value: x.expression, exponent: -1 }],
        },
        mu.expression,
      ],
    ]);
    expect(f.characterConditions.at(-1)).toEqual({
      kind: 'scalar-trivial',
      weights: [1, 2],
      offset: new a.RationalLaurentPolynomial(0),
      modulus: a.q.sub(1),
    });
    const values = [0, 1].map(
      (shift) =>
        f.specialize({
          fieldSize: 7,
          character: [2, 2],
          eigenvalues: {
            mu: new a.Rational(1 + 2 * shift, 6),
            c: new a.Rational(1 + 2 * shift, 12),
            x: new a.Rational(2 + shift, 6),
          },
        }).value,
    );
    expect(values[0].equals(values[1])).toBe(true);
    expect(() =>
      f.specialize({
        fieldSize: 7,
        character: [2, 0],
        eigenvalues: {
          mu: new a.Rational(1, 6),
          c: new a.Rational(1, 12),
          x: new a.Rational(2, 6),
        },
      }),
    ).toThrow(/scalar/);
  }
});

it('makes square-lift independence explicit on the full adjoint group', () => {
  for (const form of ['split', 'nonsplit'] as const) {
    const G = form === 'split' ? a.rootdatum('pso', 4) : a.rootdatum('pso-', 4);
    const S = form === 'split' ? a.rootdatum('so', 4) : a.rootdatum('so-', 4);
    const i = a.unipotentCharacters(S).characters.findIndex((r) => r.degree.equals(1));
    const b = a.symbolicElement('b', { fieldDegree: 1 });
    const f = a.projectiveOrthogonalCharacterExpression(
      G,
      {
        orthogonal: { factors: [], residual: { rank: 2, form, characterIndex: i } },
        extension: 1,
        multiplierCharacter: 'omega',
      },
      {
        kind: 'square',
        multiplier: mu,
        scalarRoot: b,
        orthogonal: {
          kind: 'even-orthogonal',
          stratum: 'semisimple-cycles',
          cycles: [],
          orientation: 'unique',
          plusOne: { rank: 2, form },
        },
      },
    );
    expect(f.multiplierClass).toBe('square');
    expect(f.terms).toHaveLength(1);
    expect(f.terms[0].coefficient.equals(1)).toBe(true);
    for (const phase of [0, 1, 2])
      expect(
        f
          .specialize({
            fieldSize: 7,
            character: [3],
            eigenvalues: { mu: new a.Rational(2 * phase, 6), b: new a.Rational(phase, 6) },
          })
          .value.equals(1),
      ).toBe(true);
  }
});

it('checks class and scalar conditions even on Clifford-induction zeros', () => {
  const f = a.projectiveOrthogonalCharacterExpression(
    a.rootdatum('pso', 4),
    {
      orthogonal: {
        factors: [],
        residual: { rank: 1, characterIndex: 0 },
        negativePlane: { form: 'split' },
        constituent: '+',
      },
      extension: 'induced',
      multiplierCharacter: 'omega',
    },
    {
      kind: 'nonsquare',
      multiplier: mu,
      scalarRoot: c,
      orientation: 'even',
      cycles: [],
      exchanged: { rank: 1, form: 'split' },
    },
  );
  expect(f.terms).toEqual([]);
  // The scalar exponent is (q-1)/2 + 2b. At q=5 precisely odd b works.
  expect(f.characterConditions.at(-1)).toEqual({
    kind: 'scalar-trivial',
    weights: [2],
    offset: new a.RationalLaurentPolynomial(a.q.sub(1), 2),
    modulus: a.q.sub(1),
  });
  const eigenvalues = { mu: new a.Rational(1, 4), c: new a.Rational(1, 8) };
  expect(f.specialize({ fieldSize: 5, character: [1], eigenvalues }).value.equals(0)).toBe(true);
  expect(() => f.specialize({ fieldSize: 5, character: [0], eigenvalues })).toThrow(/scalar/);
  expect(() =>
    f.specialize({ fieldSize: 5, character: [1], eigenvalues: { mu: 0, c: 0 } }),
  ).toThrow();
});

it('transports the full adjoint lattice and Frobenius under a basis shear and paired-root reorder', () => {
  for (const form of ['split', 'nonsplit'] as const) {
    const input = form === 'split' ? a.rootdatum('pso', 6) : a.rootdatum('pso-', 6);
    const G = input instanceof a.RootDatumCoset ? input.W : input;
    const basis = [
        [1, 2, 0],
        [0, 1, -3],
        [0, 0, 1],
      ],
      inverse = integerInverse(basis),
      order = [2, 0, 1];
    const roots = multiply(G.simpleroots, basis),
      coroots = multiply(G.simplecoroots, transpose(inverse));
    const datum = new a.RootDatum(
      order.map((i) => roots[i]),
      order.map((i) => coroots[i]),
    );
    let moved: a.RootDatum | a.RootDatumCoset = datum;
    if (input instanceof a.RootDatumCoset)
      moved = a.spets(datum, multiply(multiply(inverse, input.F), basis));
    const row = {
      orthogonal: { factors: [], residual: { rank: 3, form, characterIndex: 0 } },
      extension: 1,
      multiplierCharacter: 'omega',
    } as const;
    const point = {
      kind: 'nonsquare',
      multiplier: mu,
      scalarRoot: c,
      orientation: 'even',
      cycles: [{ length: 1, sign: 1, multiplicity: 1, element: x }],
      exchanged: { rank: 1, form },
    } as const;
    const first = a.projectiveOrthogonalCharacterExpression(input, row, point);
    const second = a.projectiveOrthogonalCharacterExpression(moved, row, point);
    expect(second.group).toBe(datum);
    expect(second.terms).toEqual(first.terms);
    expect(new IntegerLattice(second.coveringWeights, 3).quotient.torsion).toEqual([2n]);
    const targetF =
      second.specialOrthogonal instanceof a.RootDatumCoset
        ? second.specialOrthogonal.F
        : [
            [1, 0, 0],
            [0, 1, 0],
            [0, 0, 1],
          ];
    expect(
      multiply(
        moved instanceof a.RootDatumCoset
          ? moved.F
          : [
              [1, 0, 0],
              [0, 1, 0],
              [0, 0, 1],
            ],
        second.coveringWeights,
      ),
    ).toEqual(multiply(second.coveringWeights, targetF));
  }
});
