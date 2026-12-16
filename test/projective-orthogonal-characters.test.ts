import { expect, it } from 'vitest';
import * as a from '../src/index.js';

const multiplier = a.symbolicElement('mu', { fieldDegree: 1 });
const scalarRoot = a.symbolicElement('c', { fieldDegree: 2 });
type Form = 'split' | 'nonsplit';
function adjoint(n: number, form: Form) {
  return form === 'split' ? a.rootdatum('pso', 2 * n) : a.rootdatum('pso-', 2 * n);
}
function exchanged(form: Form, orientation: 'even' | 'odd' = 'even') {
  return {
    kind: 'nonsquare',
    multiplier,
    scalarRoot,
    orientation,
    cycles: [],
    exchanged: { rank: 1, form },
  } as const;
}
function row(rank: number, form: Form, characterIndex: number) {
  return {
    orthogonal: { factors: [], residual: { rank, form, characterIndex } },
    multiplierCharacter: 'omega',
    extension: 1,
  } as const;
}

it('evaluates both adjoint PSO4 orientations by the two PGL2 tensor axes', () => {
  // A has eigenvalues c,-c and B has 1,-1. Thus St(A)=-1 and St(B)=1.
  // The determinant square classes differ, so neither orientation is in the SO image.
  const G = adjoint(2, 'split');
  for (const [orientation, expected] of [
    ['even', [-1, 1, -1, 1]],
    ['odd', [-1, -1, 1, 1]],
  ] as const) {
    for (const [i, value] of expected.entries()) {
      const f = a.projectiveOrthogonalCharacterExpression(
        G,
        row(2, 'split', i),
        exchanged('split', orientation),
      );
      expect(f.group).toBe(G);
      expect(f.kind).toBe('adjoint');
      expect(f.multiplierClass).toBe('nonsquare');
      expect(f.terms.map((t) => [String(t.coefficient), t.theta.argument])).toEqual([
        [String(value), [multiplier.expression]],
      ]);
      const condition = f.characterConditions.find((c) => c.kind === 'scalar-trivial');
      expect(condition).toEqual({
        kind: 'scalar-trivial',
        weights: [2],
        offset: new a.RationalLaurentPolynomial(0),
        modulus: a.q.sub(1),
      });
      expect(
        f
          .specialize({
            fieldSize: 5,
            character: [2],
            eigenvalues: { mu: new a.Rational(1, 4), c: new a.Rational(1, 8) },
          })
          .value.equals(-value),
      ).toBe(true);
      expect(() =>
        f.specialize({
          fieldSize: 5,
          character: [1],
          eigenvalues: { mu: new a.Rational(1, 4), c: new a.Rational(1, 8) },
        }),
      ).toThrow(/scalar/);
    }
  }
});

it('uses PGL2(q²) for nonsplit adjoint PSO4 with no scalar-lift multiplicity', () => {
  for (const orientation of ['even', 'odd'] as const) {
    const f = a.projectiveOrthogonalCharacterExpression(
      adjoint(2, 'nonsplit'),
      row(2, 'nonsplit', 0),
      exchanged('nonsplit', orientation),
    );
    // In the Hermitian model a regular elliptic matrix over F_(q²) fixes no line.
    // Its Steinberg value is the fixed-line count minus one.
    expect(f.degree.equals(a.q.pow(2))).toBe(true);
    expect(f.terms.map((t) => String(t.coefficient))).toEqual(['-1']);
    for (const shift of [0, 1]) {
      expect(
        f
          .specialize({
            fieldSize: 5,
            character: [2],
            eigenvalues: {
              mu: new a.Rational(1 + 2 * shift, 4),
              c: new a.Rational(1 + 2 * shift, 8),
            },
          })
          .value.equals(1),
      ).toBe(true);
    }
  }
});

it('retains both nonuniform rational return labels in either Witt form', () => {
  for (const form of ['split', 'nonsplit'] as const) {
    const n = a.rootdatum(form === 'split' ? 'so' : 'so-', 8);
    const i = a
      .unipotentCharacters(n)
      .characters.findIndex((r) => r.name === (form === 'split' ? 'D4' : '.3'));
    for (const [unipotentLabel, mark] of [
      ['2,2(11)', 1],
      ['2,2(2)', -1],
    ] as const) {
      const f = a.projectiveOrthogonalCharacterExpression(adjoint(4, form), row(4, form, i), {
        ...exchanged(form),
        exchanged: { rank: 2, form, unipotentLabel },
      });
      expect(f.terms.map((t) => t.coefficient)).toEqual([
        new a.RationalLaurentPolynomial(-1, 2),
        new a.RationalLaurentPolynomial(a.q.pow(2).mul((form === 'split' ? -1 : 1) * mark), 2),
      ]);
      expect(f.terms[1].quadraticMinusOne).toBe(true);
      expect(f.parameter.kind === 'nonsquare' && f.parameter.exchanged?.unipotentLabel).toBe(
        unipotentLabel,
      );
    }
  }
});

it('uses only the order-two scalar condition on the rational image of SO', () => {
  const G = a.rootdatum('so', 4);
  const parameter = {
    kind: 'even-orthogonal',
    stratum: 'semisimple-cycles',
    cycles: [],
    orientation: 'unique',
    plusOne: { rank: 2, form: 'split' },
  } as const;
  const f = a.orthogonalImageCharacterExpression(
    G,
    { factors: [], residual: { rank: 2, characterIndex: 1 } },
    parameter,
  );
  expect(f.kind).toBe('so-image');
  expect(f.degree.equals(a.q)).toBe(true);
  expect(f.terms.map((t) => String(t.coefficient))).toEqual(['q']);
  expect(f.characterConditions.at(-1)).toEqual({
    kind: 'scalar-trivial',
    weights: [],
    offset: new a.RationalLaurentPolynomial(0),
    modulus: a.LaurentPolynomial.of(2),
  });
  const conditional = a.orthogonalImageCharacterExpression(
    G,
    {
      factors: [],
      residual: { rank: 1, characterIndex: 0 },
      negativePlane: { form: 'split' },
      constituent: '+',
    },
    parameter,
  );
  const condition = conditional.characterConditions.at(-1);
  expect(
    condition?.kind === 'scalar-trivial' &&
      new a.RationalLaurentPolynomial(a.q.sub(1), 2).equals(condition.offset ?? 0),
  ).toBe(true);
  expect(() => conditional.specialize({ fieldSize: 3, character: [], eigenvalues: {} })).toThrow(
    /scalar/,
  );
  expect(() =>
    a.orthogonalImageCharacterExpression(adjoint(2, 'split'), f.character, parameter),
  ).toThrow(/vector/);
});

it('certifies the original adjoint root lattice and rejects other isogenies', () => {
  for (const form of ['split', 'nonsplit'] as const) {
    const G = adjoint(3, form);
    const f = a.projectiveOrthogonalCharacterExpression(G, row(3, form, 0), {
      ...exchanged(form),
      cycles: [{ length: 1, sign: 1, multiplicity: 1, element: a.symbolicConstant(1) }],
    });
    expect(f.coveringWeights).toHaveLength(3);
    expect(f.coveringWeights.every((row) => row.every(Number.isSafeInteger))).toBe(true);
    for (const source of [a.rootdatum('so', 6), a.rootdatum('spin', 6)]) {
      expect(() =>
        a.projectiveOrthogonalCharacterExpression(source, row(3, 'split', 0), f.parameter),
      ).toThrow(/adjoint/);
    }
  }
});
