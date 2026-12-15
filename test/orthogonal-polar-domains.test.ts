import { expect, it } from 'vitest';
import * as a from '../src/index.js';
import { integerInverse, multiply, transpose } from '../src/algebra/Matrix.js';

function point(rank: number, label: string): a.SymplecticSemisimpleCycleParameter {
  return {
    kind: 'symplectic',
    stratum: 'semisimple-cycles',
    cycles: [],
    selfDualBlocks: [
      { rank, element: a.symbolicConstant(1), unipotentClass: { label, characteristic: 2 } },
    ],
  };
}
const trivial: a.OddOrthogonalPolarCharacter = {
  characteristic: 2,
  factors: [],
  residual: { rank: 1, characterIndex: 1 },
};

it('retains every existing B/C rational label and unipotent character index', () => {
  for (let rank = 1; rank <= 5; rank++) {
    const G = a.rootdatum('so', 2 * rank + 1),
      C = a.rootdatum('sp', 2 * rank);
    const so = a.unipotentClasses(G, 2),
      sp = a.unipotentClasses(C, 2);
    expect(so.classes).toEqual(sp.classes);
    expect(so.rationalClassesAt(2)).toEqual(sp.rationalClassesAt(2));
    const b = a.unipotentCharacters(G).characters,
      c = a.unipotentCharacters(C).characters;
    expect(b.map((x) => [x.name, x.parameter, x.degree])).toEqual(
      c.map((x) => [x.name, x.parameter, x.degree]),
    );
  }
});

it('keeps the input integral vector frame and identity Frobenius', () => {
  const G = a.rootdatum('so', 7),
    basis = [
      [1, 2, 0],
      [0, 1, -3],
      [0, 0, 1],
    ],
    inverse = integerInverse(basis),
    order = [2, 0, 1];
  const roots = multiply(G.simpleroots, basis),
    coroots = multiply(G.simplecoroots, transpose(inverse));
  const moved = new a.RootDatum(
    order.map((i) => roots[i]),
    order.map((i) => coroots[i]),
  );
  const coset = a.spets(moved);
  const parameter: a.OddOrthogonalPolarParameter = {
    kind: 'odd-orthogonal',
    stratum: 'polar-quotient',
    quotient: point(3, '6(2)'),
  };
  const row = { ...trivial, residual: { rank: 3, characterIndex: 3 } };
  const native = a.orthogonalCharacterExpression(G, row, parameter);
  const actual = new a.OddOrthogonalPolarExpression(coset, row, parameter);
  expect(actual.group).toBe(moved);
  expect(actual.coset).toBe(coset);
  expect(actual.polarClass.group).toBe(moved);
  expect(actual.degree).toEqual(native.degree);
  expect(actual.terms).toEqual(native.terms);
  expect(actual.parameter).toEqual(native.parameter);
  expect(actual.polarClass.oneEigenspace.partition).toEqual([6, 1]);
  expect(Object.isFrozen(actual.polarClass)).toBe(true);
});

it('includes the C1 boundary and validates the even field and dual orbit before evaluation', () => {
  const G = a.rootdatum('so', 3);
  const parameter: a.OddOrthogonalPolarParameter = {
    kind: 'odd-orthogonal',
    stratum: 'polar-quotient',
    quotient: {
      kind: 'symplectic',
      stratum: 'semisimple-cycles',
      cycles: [
        {
          length: 1,
          sign: 1,
          multiplicity: 1,
          element: a.symbolicElement('x', { fieldDegree: 1 }),
        },
      ],
    },
  };
  const f = a.orthogonalCharacterExpression(
    G,
    { characteristic: 2, factors: [{ degree: 1, sign: 1, partition: [1], character: 'eta' }] },
    parameter,
  );
  expect(f.degree.equals(a.q.add(1))).toBe(true);
  expect(f.terms.map((t) => t.coefficient.toString())).toEqual(['1', '1']);
  expect(f.terms.map((t) => t.theta.argument)).toEqual([
    [{ kind: 'eigenvalue', name: 'x', degree: 1 }],
    [{ kind: 'power', value: { kind: 'eigenvalue', name: 'x', degree: 1 }, exponent: -1 }],
  ]);
  expect(
    f
      .specialize({ fieldSize: 4, eigenvalues: { x: new a.Rational(1, 3) }, character: [1] })
      .value.equals(-1),
  ).toBe(true);
  expect(() =>
    f.specialize({ fieldSize: 4, eigenvalues: { x: new a.Rational(1, 3) }, character: [0] }),
  ).toThrow(/dual|orbit/);
  expect(() =>
    f.specialize({ fieldSize: 3, eigenvalues: { x: new a.Rational(1, 2) }, character: [1] }),
  ).toThrow(/characteristic/);
});

it('rejects incompatible lattices, multipliers, characteristics, odd options and invalid rational marks', () => {
  const G = a.rootdatum('so', 3),
    p = point(1, '2');
  for (const bad of [a.rootdatum('sp', 2), a.rootdatum('so', 4)]) {
    expect(() => a.oddOrthogonalPolarClass(bad, p)).toThrow(/lattice|split/);
  }
  expect(() =>
    a.oddOrthogonalPolarClass(G, { ...p, multiplier: a.symbolicElement('mu', { fieldDegree: 1 }) }),
  ).toThrow(/multiplier/);
  expect(() =>
    a.oddOrthogonalPolarClass(G, {
      ...p,
      selfDualBlocks: [
        {
          rank: 1,
          element: a.symbolicConstant(1),
          unipotentClass: { label: '2', characteristic: 0 },
        },
      ],
    }),
  ).toThrow(/characteristic|branch/);
  expect(() => a.oddOrthogonalPolarClass(G, point(1, 'not-a-label'))).toThrow(/rational.*label/);
  const polar = a.oddOrthogonalPolarClass(G, p).parameter;
  for (const row of [
    { ...trivial, spinorTwist: true },
    { ...trivial, negative: { rank: 1, characterIndex: 1 } },
    { ...trivial, multiplierCharacter: 'omega' },
    { ...trivial, descent: 'psp' },
  ]) {
    expect(() => a.orthogonalCharacterExpression(G, row, polar)).toThrow(/polar|symplectic/);
  }
  expect(() => a.orthogonalCharacterExpression(G, trivial, polar, 0)).toThrow(/maximumTerms/);
  expect(() =>
    a
      .orthogonalCharacterExpression(
        G,
        { factors: [], residual: { rank: 1, characterIndex: 1 } },
        {
          kind: 'odd-orthogonal',
          stratum: 'semisimple-cycles',
          cycles: [],
          plusOne: { rank: 1 },
        },
      )
      .specialize({ fieldSize: 2, eigenvalues: {} }),
  ).toThrow(/characteristic/);
});
