import { expect, it } from 'vitest';
import * as a from '../src/index.js';
import oracle from './fixtures/oracles/even-so-ordinary.json' with { type: 'json' };

const fixed = (
  form: 'split' | 'nonsplit',
  rank: number,
  unipotentLabel: string,
): a.EvenOrthogonalCharacteristicTwoProfile => ({
  primary: [],
  plusOne: { rank, form, unipotentLabel },
});
it('evaluates the two SO4 character orientations on their connected unipotent labels', () => {
  const G = a.rootdatum('so', 4),
    C = a.evenOrthogonalClassTypes(G, { characteristic: 2, scope: 'all' });
  const rows = a.unipotentCharacters(G).characters;
  const first = rows.findIndex((c) => c.name === String.raw`11\otimes 2`),
    second = rows.findIndex((c) => c.name === String.raw`2\otimes 11`);
  expect(first).toBeGreaterThanOrEqual(0);
  expect(second).toBeGreaterThanOrEqual(0);
  const values = [first, second].map((characterIndex) =>
    ['11,2', '2,11'].map((label) =>
      a.orthogonalCharacterExpression(
        G,
        { characteristic: 2, factors: [], residual: { rank: 2, characterIndex } },
        C.classInfo(fixed('split', 2, label)).parameter,
      ),
    ),
  );
  expect(values.map((v) => v.map((f) => f.terms[0]?.coefficient.toString() ?? '0'))).toEqual([
    ['q', '0'],
    ['0', 'q'],
  ]);
});

it('evaluates all unipotent rows directly on either SO8 characteristic-two class basis', () => {
  for (const kind of ['so', 'so-'] as const) {
    const G = kind === 'so' ? a.rootdatum('so', 8) : a.rootdatum('so-', 8),
      C = a.evenOrthogonalClassTypes(G, { characteristic: 2, scope: 'all' }),
      U = a.unipotentClasses(G, 2),
      V = a.unipotentValues(U);
    const form = kind === 'so' ? 'split' : 'nonsplit';
    for (const [column, label] of V.columnNames.entries())
      for (let characterIndex = 0; characterIndex < V.scalar.length; characterIndex++) {
        const f = a.orthogonalCharacterExpression(
          G,
          { characteristic: 2, factors: [], residual: { rank: 4, form, characterIndex } },
          C.classInfo(fixed(form, 4, label)).parameter,
        );
        expect(f.degree.toString()).toBe(
          a.unipotentCharacters(G).characters[characterIndex].degree.toString(),
        );
        expect(f.terms[0]?.coefficient.toString() ?? '0').toBe(
          V.scalar[characterIndex][column].toString(),
        );
        expect(
          f
            .specialize({ fieldSize: 2, eigenvalues: {} })
            .value.equals(V.scalar[characterIndex][column].evaluate(2)),
        ).toBe(true);
      }
  }
});

// Independently expand 1_U2 = (R_(1,1) + R_(2))/2. On this mixed
// class the two ambient tori give determinant arguments (x^2,1,1,x^-2)
// and (x^2,x^-2), all Green values 1, with induction sign -1.
it('preserves formal determinants in even SO6 Levi series', () => {
  const G = a.rootdatum('so', 6),
    C = a.evenOrthogonalClassTypes(G, { characteristic: 2, scope: 'all' });
  const info = C.classInfo({
    primary: [{ degree: 1, sign: -1, partition: [2] }],
    plusOne: { rank: 1, form: 'split' },
  });
  const f = a.orthogonalCharacterExpression(
    G,
    {
      characteristic: 2,
      residual: { rank: 1, characterIndex: 0 },
      factors: [{ degree: 1, sign: -1, partition: [2], character: 'eta' }],
    },
    info.parameter,
  );
  expect(f.characterCoordinates[0].modulus.equals(a.q.add(1))).toBe(true);
  expect(f.conditions).toContainEqual({ kind: 'characteristic-is', prime: 2 });
  expect(f.terms).toHaveLength(3);
  expect(f.terms).toContainEqual({
    coefficient: new a.RationalLaurentPolynomial(a.q.pow(0).neg()),
    theta: { kind: 'theta', argument: [{ kind: 'constant', value: 1 }] },
  });
  expect(
    f
      .specialize({
        fieldSize: 2,
        eigenvalues: { x1: new a.Rational(1, 3) },
        character: [1],
      })
      .value.equals(oracle.so6Plus.value),
  ).toBe(true);
  expect(f.degree.evaluate(2).toBigInt()).toBe(BigInt(oracle.so6Plus.degree));
  expect(info.centralizerOrderPolynomial.evaluate(2).toBigInt()).toBe(
    BigInt(oracle.so6Plus.centralizerOrder),
  );
  for (const exponent of [-2, 2]) {
    expect(f.terms).toContainEqual({
      coefficient: new a.RationalLaurentPolynomial(a.q.pow(0).neg()),
      theta: {
        kind: 'theta',
        argument: [
          { kind: 'power', value: { kind: 'eigenvalue', name: 'x1', degree: 2 }, exponent },
        ],
      },
    });
  }
});

it('guards the genuinely nonuniform mixed trace without fusing its rational SO8-minus labels', () => {
  const G = a.rootdatum('so', 10);
  const C = a.evenOrthogonalClassTypes(G, { characteristic: 2, scope: 'all' });
  const index = a.unipotentCharacters(G).characters.findIndex((c) => c.name === 'D4:2');
  expect(index).toBeGreaterThanOrEqual(0);
  const infos = ['62(11)', '62(2)'].map((unipotentLabel) =>
    C.classInfo({
      primary: [{ degree: 1, sign: -1, partition: [1] }],
      plusOne: { rank: 4, form: 'nonsplit', unipotentLabel },
    }),
  );
  expect(infos.map((i) => i.plusOne?.partition)).toEqual([
    [6, 2],
    [6, 2],
  ]);
  expect(infos.map((i) => i.plusOne?.componentRepresentative)).toEqual([0, 1]);
  for (const info of infos) {
    expect(info.classMultiplicity.evaluate(2).toBigInt()).toBe(1n);
    expect(info.centralizerOrderPolynomial.evaluate(2).toBigInt()).toBe(
      BigInt(oracle.nonuniformBoundary.centralizerOrder),
    );
    expect(() =>
      a.orthogonalCharacterExpression(
        G,
        { characteristic: 2, factors: [], residual: { rank: 5, characterIndex: index } },
        info.parameter,
      ),
    ).toThrow(/nonuniform mixed SO trace/);
  }
  // This is an unordered independent table control, not an assignment of
  // the two GAP columns to the marked 11/2 labels by their common partition.
  expect(oracle.nonuniformBoundary.values[0].slice().sort((a, b) => a - b)).toEqual([-2, 2]);
});
