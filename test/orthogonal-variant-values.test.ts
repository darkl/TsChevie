import { expect, it } from 'vitest';
import * as a from '../src/index.js';
import {
  identity,
  integerInverse,
  multiply,
  transpose,
  rationalMultiply,
  fractions,
} from '../src/algebra/Matrix.js';

const unit = a.symbolicConstant(1);
const scalar = a.symbolicElement('c', { fieldDegree: 1 });

function oddMixed(label: string): a.OddOrthogonalJordanParameter {
  return a.oddOrthogonalClassTypes(a.rootdatum('so', 5), { scope: 'all' }).classInfo({
    primary: [],
    plusOne: { rank: 0 },
    minusOne: { rank: 2, form: 'split', unipotentLabel: label },
  }).parameter;
}
const cusp = a
  .unipotentCharacters(a.rootdatum('so', 5))
  .characters.findIndex((c) => c.name === 'B2');
const cuspidal: a.OrthogonalJordanCharacter = {
  factors: [],
  residual: { rank: 2, characterIndex: cusp },
};

it('extends each SO5 cuspidal row to odd O with both exact central signs', () => {
  const S = a.rootdatum('so', 5);
  for (const [label, sign] of [
    ['2,2(11)', 1],
    ['2,2(2)', -1],
  ] as const) {
    for (const centralSign of [1, -1] as const) {
      const f = a.orthogonalVariantCharacterExpression(
        { kind: 'o', specialOrthogonal: S },
        { orthogonal: cuspidal, centralSign },
        { orthogonal: oddMixed(label), scalars: [a.symbolicConstant(-1)] },
      );
      const expected = new a.RationalLaurentPolynomial(a.q.mul(sign).sub(1), 2);
      expect(f.degree.toString()).toBe(
        a.orthogonalCharacterExpression(S, cuspidal, oddMixed(label)).degree.toString(),
      );
      expect(f.terms).toHaveLength(1);
      expect(expected.equals(f.terms[0].coefficient)).toBe(true);
      expect(f.terms[0].theta.argument).toEqual([]);
      expect(f.terms[0].orthogonalPhase ?? []).toEqual(
        centralSign === 1
          ? []
          : [
              {
                argument: { kind: 'constant', value: -1 },
                exponent: new a.RationalLaurentPolynomial(a.q.pow(0)),
              },
            ],
      );
      expect(
        f
          .specialize({ fieldSize: 7, eigenvalues: {} })
          .value.equals(expected.evaluate(7).mul(centralSign)),
      ).toBe(true);
      expect(f.parameter.orthogonal).toEqual(oddMixed(label));
    }
  }
});

it('keeps the GO scalar character formal and independent of the SO spinor twist', () => {
  const S = a.rootdatum('so', 3);
  const p: a.OddOrthogonalRegularCycleParameter = {
    kind: 'odd-orthogonal',
    stratum: 'regular-cycles',
    minusOne: 'absent',
    cycles: [{ length: 1, sign: 1, element: a.symbolicElement('x', { fieldDegree: 1 }) }],
  };
  const f = a.orthogonalVariantCharacterExpression(
    { kind: 'go', specialOrthogonal: S },
    {
      orthogonal: { factors: [], residual: { rank: 1, characterIndex: 1 }, spinorTwist: true },
      scalarCharacters: ['sigma'],
    },
    { orthogonal: p, scalars: [scalar] },
  );
  expect(f.terms[0].coefficient.equals(1)).toBe(true);
  expect(f.terms[0].theta.argument).toEqual([scalar.expression]);
  expect(f.terms[0].orthogonalPhase?.[0].argument).toEqual(p.cycles[0].element.expression);
  expect(f.characterCoordinates).toMatchObject([{ name: 'sigma', degree: 1, sign: 1 }]);
  expect(f.characterCoordinates[0].modulus.equals(a.q.sub(1))).toBe(true);
  expect(
    f
      .specialize({
        fieldSize: 5,
        eigenvalues: { c: new a.Rational(1, 4), x: new a.Rational(1, 4) },
        character: [1],
      })
      .value.equals(a.CyclotomicNumber.rootOfUnity(4).neg()),
  ).toBe(true);
  expect(() =>
    f.specialize({
      fieldSize: 4,
      eigenvalues: { c: new a.Rational(1, 3), x: new a.Rational(1, 3) },
      character: [1],
    }),
  ).toThrow(/characteristic/);
});

function evenPoint(
  form: 'split' | 'nonsplit',
  label: string,
): a.EvenOrthogonalCharacteristicTwoParameter {
  const S = form === 'split' ? a.rootdatum('so', 8) : a.rootdatum('so-', 8);
  return a.evenOrthogonalClassTypes(S, { characteristic: 2, scope: 'all' }).classInfo({
    primary: [],
    plusOne: { rank: 4, form, unipotentLabel: label },
  }).parameter;
}

it.each(['spin', 'pso', 'halfspin'] as const)(
  'transports every tested SO8 coefficient to %s without relabeling',
  (kind) => {
    const S = a.rootdatum('so', 8),
      G = a.rootdatum(kind, 8);
    for (const label of ['62(11)', '62(2)', '(2222)+', '(2222)-']) {
      const p = evenPoint('split', label);
      for (const characterIndex of [0, 4, 7]) {
        const character: a.EvenOrthogonalCharacteristicTwoCharacter = {
          characteristic: 2,
          factors: [],
          residual: { rank: 4, characterIndex },
        };
        const source = a.orthogonalCharacterExpression(S, character, p);
        const f = a.orthogonalVariantCharacterExpression(
          G,
          { orthogonal: character },
          { orthogonal: p },
        );
        expect(f.group).toBe(G);
        expect(f.transport.rootOrder).toHaveLength(4);
        expect(f.terms).toEqual(source.terms);
        expect(f.parameter.orthogonal).toEqual(source.parameter);
        expect(
          f
            .specialize({ fieldSize: 2, eigenvalues: {} })
            .value.equals(source.specialize({ fieldSize: 2, eigenvalues: {} }).value),
        ).toBe(true);
        expect(() => f.specialize({ fieldSize: 3, eigenvalues: {} })).toThrow(/characteristic/);
      }
    }
  },
);

it.each(['spin-', 'pso-'] as const)(
  'retains the nonsplit Frobenius and both rational SO8 labels in %s',
  (kind) => {
    const G = a.rootdatum(kind, 8);
    for (const label of ['62(11)', '62(2)']) {
      const p = evenPoint('nonsplit', label);
      const character: a.EvenOrthogonalCharacteristicTwoCharacter = {
        characteristic: 2,
        factors: [],
        residual: { rank: 4, form: 'nonsplit', characterIndex: 3 },
      };
      const f = a.orthogonalVariantCharacterExpression(
        G,
        { orthogonal: character },
        { orthogonal: p },
      );
      const source = a.orthogonalCharacterExpression(a.rootdatum('so-', 8), character, p);
      expect(f.coset).toBe(G);
      expect(f.terms).toEqual(source.terms);
      expect(f.specialOrthogonal).toBeInstanceOf(a.RootDatumCoset);
      expect(f.parameter.orthogonal).toEqual(source.parameter);
    }
  },
);

it('transports a kernel-preserving half-spin involution and rejects triality', () => {
  const W = a.rootdatum('halfspin', 8);
  // The half-spin kernel is preserved by the arm permutation (1 3).
  const G = a.spets(W, [0, 3, 2, 1]);
  const p = evenPoint('nonsplit', '62(11)');
  const character: a.EvenOrthogonalCharacteristicTwoCharacter = {
    characteristic: 2,
    factors: [],
    residual: { rank: 4, form: 'nonsplit', characterIndex: 3 },
  };
  const f = a.orthogonalVariantCharacterExpression(G, { orthogonal: character }, { orthogonal: p });
  expect(f.coset).toBe(G);
  const T = f.transport.rootOrder;
  expect(G.phi[T[0]]).toBe(T[1]);
  expect(G.phi[T[1]]).toBe(T[0]);
  expect(() =>
    a.orthogonalVariantCharacterExpression(
      a.rootdatum('3D4'),
      { orthogonal: character },
      { orthogonal: p },
    ),
  ).toThrow(/Frobenius|triality/);
});

it('retains mixed polar labels in characteristic-two Spin7 and its adjoint', () => {
  const character: a.OddOrthogonalPolarCharacter = {
    characteristic: 2,
    factors: [{ degree: 1, sign: -1, partition: [1], character: 'eta' }],
    residual: { rank: 2, characterIndex: cusp },
  };
  for (const label of ['4(11)', '4(2)']) {
    const p: a.OddOrthogonalPolarParameter = {
      kind: 'odd-orthogonal',
      stratum: 'polar-quotient',
      quotient: {
        kind: 'symplectic',
        stratum: 'semisimple-cycles',
        cycles: [
          {
            length: 1,
            sign: -1,
            multiplicity: 1,
            element: a.symbolicElement('z', { fieldDegree: 2, norm: unit }),
          },
        ],
        selfDualBlocks: [{ rank: 2, element: unit, unipotentClass: { label, characteristic: 2 } }],
      },
    };
    const source = a.orthogonalCharacterExpression(a.rootdatum('so', 7), character, p);
    for (const name of ['spin', 'pso'] as const) {
      const G = a.rootdatum(name, 7);
      const f = a.orthogonalVariantCharacterExpression(
        G,
        { orthogonal: character },
        { orthogonal: p },
      );
      expect(f.group).toBe(G);
      expect(f.terms).toEqual(source.terms);
      expect(
        f
          .specialize({ fieldSize: 2, eigenvalues: { z: new a.Rational(1, 3) }, character: [1] })
          .value.equals(
            source.specialize({
              fieldSize: 2,
              eigenvalues: { z: new a.Rational(1, 3) },
              character: [1],
            }).value,
          ),
      ).toBe(true);
    }
  }
});

it.each(['cso', 'gspin', 'gpin'] as const)(
  'includes the connected center of %s exactly once at even q',
  (name) => {
    const G = a.rootdatum(name, 8);
    const n = G.rank - G.semisimpleRank;
    const scalars = Array.from({ length: n }, (_, i) =>
      a.symbolicElement('c' + i, { fieldDegree: 1 }),
    );
    const names = scalars.map((_, i) => 'sigma' + i);
    const character: a.EvenOrthogonalCharacteristicTwoCharacter = {
      characteristic: 2,
      factors: [],
      residual: { rank: 4, characterIndex: 0 },
    };
    const p = evenPoint('split', '62(11)');
    const f = a.orthogonalVariantCharacterExpression(
      G,
      { orthogonal: character, scalarCharacters: names },
      { orthogonal: p, scalars },
    );
    const source = a.orthogonalCharacterExpression(a.rootdatum('so', 8), character, p);
    expect(f.transport.centralCocharacters).toEqual(G.centralCocharacters.basis);
    expect(f.characterCoordinates.map((c) => c.name)).toEqual(names);
    expect(f.terms.map((t) => t.theta.argument)).toEqual(
      source.terms.map(() => scalars.map((c) => c.expression)),
    );
    expect(f.terms.map((t) => String(t.coefficient))).toEqual(
      source.terms.map((t) => String(t.coefficient)),
    );
    const eigenvalues = Object.fromEntries(scalars.map((_, i) => ['c' + i, new a.Rational(1, 3)]));
    const expected = source
      .specialize({ fieldSize: 4, eigenvalues: {} })
      .value.mul(a.CyclotomicNumber.rootOfUnity(3).pow(n));
    expect(
      f
        .specialize({ fieldSize: 4, eigenvalues, character: names.map(() => 1) })
        .value.equals(expected),
    ).toBe(true);
  },
);

it('keeps full adjoint fixed points separate from the image of SO in odd characteristic', () => {
  expect(() =>
    a.orthogonalVariantCharacterExpression(
      a.rootdatum('pso', 8),
      { orthogonal: { factors: [], residual: { rank: 4, characterIndex: 0 } } },
      {
        orthogonal: {
          kind: 'even-orthogonal',
          stratum: 'regular-cycles',
          cycles: [],
          plusOne: 'split',
          minusOne: 'split',
          orientation: 'unique',
        },
      },
    ),
  ).toThrow(/characteristic two/);
});

it('checks scalar count, scalar field and SO Witt labels before evaluation', () => {
  const G = a.rootdatum('gspin', 8);
  const character: a.EvenOrthogonalCharacteristicTwoCharacter = {
    characteristic: 2,
    factors: [],
    residual: { rank: 4, characterIndex: 0 },
  };
  expect(() =>
    a.orthogonalVariantCharacterExpression(
      G,
      { orthogonal: character },
      { orthogonal: evenPoint('split', '62(11)') },
    ),
  ).toThrow(/scalar/);
  expect(() =>
    a.orthogonalVariantCharacterExpression(
      G,
      { orthogonal: character, scalarCharacters: ['sigma'] },
      {
        orthogonal: evenPoint('split', '62(11)'),
        scalars: [a.symbolicElement('w', { fieldDegree: 2 })],
      },
    ),
  ).toThrow(/base field/);
  expect(() =>
    a.orthogonalVariantCharacterExpression(
      a.rootdatum('spin-', 8),
      { orthogonal: character },
      { orthogonal: evenPoint('split', '62(11)') },
    ),
  ).toThrow(/Witt|form/);
});

it('retains a nonunipotent mixed SO6 row in the D3 isogeny boundary', () => {
  const S = a.rootdatum('so', 6);
  const p = a.evenOrthogonalClassTypes(S, { characteristic: 2, scope: 'all' }).classInfo({
    primary: [{ degree: 1, sign: -1, partition: [2] }],
    plusOne: { rank: 1, form: 'split' },
  }).parameter;
  const character: a.EvenOrthogonalCharacteristicTwoCharacter = {
    characteristic: 2,
    residual: { rank: 1, characterIndex: 0 },
    factors: [{ degree: 1, sign: -1, partition: [2], character: 'eta' }],
  };
  for (const name of ['spin', 'pso'] as const) {
    const f = a.orthogonalVariantCharacterExpression(
      a.rootdatum(name, 6),
      { orthogonal: character },
      { orthogonal: p },
    );
    expect(f.terms.map((t) => String(t.coefficient))).toEqual(['-1', '-1', '-1']);
    const arguments_: readonly (readonly a.EigenvalueExpression[])[] = [
      [{ kind: 'constant', value: 1 }],
      [{ kind: 'power', value: { kind: 'eigenvalue', name: 'x1', degree: 2 }, exponent: 2 }],
      [{ kind: 'power', value: { kind: 'eigenvalue', name: 'x1', degree: 2 }, exponent: -2 }],
    ];
    for (const argument of arguments_) {
      expect(f.terms.map((t) => t.theta.argument)).toContainEqual(argument);
    }
    // Pinned GAP3 A8 row 9, column 10 has degree 35 and value zero.
    expect(f.degree.evaluate(2).toBigInt()).toBe(35n);
    expect(
      f
        .specialize({ fieldSize: 2, eigenvalues: { x1: new a.Rational(1, 3) }, character: [1] })
        .value.equals(0),
    ).toBe(true);
  }
});

it('certifies the root pullback in a changed ambient lattice and reordered D6 frame', () => {
  const S = a.rootdatum('spin-', 12);
  const basis = identity(6);
  basis[0][5] = 2;
  const inverse = integerInverse(basis);
  const order = [5, 1, 3, 0, 4, 2];
  const G = new a.RootDatum(
    multiply(
      order.map((i) => S.W.simpleroots[i]),
      basis,
    ),
    multiply(
      order.map((i) => S.W.simplecoroots[i]),
      transpose(inverse),
    ),
  );
  const F = a.spets(G, multiply(multiply(inverse, S.F), basis));
  const T = a.rootdatum('so-', 12);
  const p = a.evenOrthogonalClassTypes(T, { characteristic: 2, scope: 'all' }).classInfo({
    primary: [{ degree: 1, sign: -1, partition: [5] }],
    plusOne: { rank: 1, form: 'split' },
  }).parameter;
  const character: a.EvenOrthogonalCharacteristicTwoCharacter = {
    characteristic: 2,
    factors: [],
    residual: { rank: 6, form: 'nonsplit', characterIndex: 0 },
  };
  const f = a.orthogonalVariantCharacterExpression(F, { orthogonal: character }, { orthogonal: p });
  expect(f.group).toBe(G);
  expect(f.coset).toBe(F);
  const map = f.transport.rootPullback;
  const roots = rationalMultiply(fractions(T.W.simpleroots), map);
  expect(roots.map((row) => row.map(String))).toEqual(
    f.transport.rootOrder.map((i) => G.simpleroots[i].map(String)),
  );
  expect(rationalMultiply(fractions(T.F), map).map((row) => row.map(String))).toEqual(
    rationalMultiply(map, fractions(F.F)).map((row) => row.map(String)),
  );
  expect(f.terms).toEqual(a.orthogonalCharacterExpression(T, character, p).terms);
});

it.each(['gspin-'] as const)(
  'transports the full twisted %s datum with its split connected center',
  (name) => {
    const G = a.rootdatum(name, 8);
    const count = G.W.rank - G.W.semisimpleRank;
    const row: a.EvenOrthogonalCharacteristicTwoCharacter = {
      characteristic: 2,
      factors: [],
      residual: { rank: 4, form: 'nonsplit', characterIndex: 3 },
    };
    const p = evenPoint('nonsplit', '62(2)');
    const f = a.orthogonalVariantCharacterExpression(
      G,
      { orthogonal: row, scalarCharacters: Array.from({ length: count }, (_, i) => 'sigma' + i) },
      { orthogonal: p, scalars: Array.from({ length: count }, () => unit) },
    );
    expect(f.coset).toBe(G);
    expect(f.transport.centralCocharacters).toEqual(G.W.centralCocharacters.basis);
    expect(f.terms.map((t) => String(t.coefficient))).toEqual(
      a
        .orthogonalCharacterExpression(a.rootdatum('so-', 8), row, p)
        .terms.map((t) => String(t.coefficient)),
    );
  },
);

it('checks the O scalar sign even when it is supplied as a variable', () => {
  const f = a.orthogonalVariantCharacterExpression(
    { kind: 'o', specialOrthogonal: a.rootdatum('so', 5) },
    { orthogonal: cuspidal, centralSign: -1 },
    { orthogonal: oddMixed('2,2(11)'), scalars: [scalar] },
  );
  expect(
    f.specialize({ fieldSize: 7, eigenvalues: { c: new a.Rational(1, 2) } }).value.equals(-3),
  ).toBe(true);
  expect(() => f.specialize({ fieldSize: 7, eigenvalues: { c: new a.Rational(1, 6) } })).toThrow(
    /equality/,
  );
});

it('rejects a nonsplit action on the connected scalar torus', () => {
  const G = a.rootdatum('spin', 8).product(a.torus(1));
  const action = identity(G.rank);
  action[G.rank - 1][G.rank - 1] = -1;
  const F = a.spets(G, action);
  const row: a.EvenOrthogonalCharacteristicTwoCharacter = {
    characteristic: 2,
    factors: [],
    residual: { rank: 4, characterIndex: 0 },
  };
  expect(() =>
    a.orthogonalVariantCharacterExpression(
      F,
      { orthogonal: row, scalarCharacters: ['sigma'] },
      { orthogonal: evenPoint('split', '62(11)'), scalars: [unit] },
    ),
  ).toThrow(/split Frobenius/);
});

it('keeps the actual nonsplit center of twisted gpin outside the split-scalar presentation', () => {
  const G = a.rootdatum('gpin-', 8);
  const row: a.EvenOrthogonalCharacteristicTwoCharacter = {
    characteristic: 2,
    factors: [],
    residual: { rank: 4, form: 'nonsplit', characterIndex: 3 },
  };
  expect(() =>
    a.orthogonalVariantCharacterExpression(
      G,
      { orthogonal: row, scalarCharacters: ['sigma0', 'sigma1'] },
      { orthogonal: evenPoint('nonsplit', '62(11)'), scalars: [unit, unit] },
    ),
  ).toThrow(/split Frobenius/);
});

it('keeps the identity root certificate when O already supplies its actual SO source', () => {
  const S = a.rootdatum('so', 5);
  const G = new a.RootDatum([...S.simpleroots].reverse(), [...S.simplecoroots].reverse());
  const f = a.orthogonalVariantCharacterExpression(
    { kind: 'o', specialOrthogonal: G },
    { orthogonal: cuspidal },
    { orthogonal: oddMixed('2,2(11)'), scalars: [unit] },
  );
  expect(f.specialOrthogonal).toBe(G);
  const transported = rationalMultiply(fractions(G.simpleroots), f.transport.rootPullback);
  expect(transported.map((row) => row.map(String))).toEqual(
    f.transport.rootOrder.map((i) => G.simpleroots[i].map(String)),
  );
  expect(f.terms[0].coefficient.toString()).toBe(
    a
      .orthogonalCharacterExpression(G, cuspidal, oddMixed('2,2(11)'))
      .terms[0].coefficient.toString(),
  );
});
