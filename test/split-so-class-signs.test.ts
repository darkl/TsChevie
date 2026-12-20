import { expect, it } from 'vitest';
import * as a from '../src/index.js';
import {
  splitSO4MarkedClasses,
  splitSO4RegularClasses,
  splitSO4RegularNumerators,
} from './fixtures/SplitSO4ClassMarks.ts';
import { primitiveField, type FixtureField } from './fixtures/finite-field/FiniteField.ts';
import { determinant, identity, inverse, product } from './fixtures/finite-field/MatrixClasses.ts';

const G = a.rootdatum('so', 4);
const plane = { rank: 1, form: 'split', characterIndex: 0 } as const;
const theta = { kind: 'theta', argument: [] };
const half = (coefficients: readonly number[]) =>
  new a.RationalLaurentPolynomial(new a.LaurentPolynomial(coefficients), 2);

function parameter(label: string) {
  return a.evenOrthogonalClassTypes(G, { scope: 'all' }).classInfo({
    primary: [],
    plusOne: { rank: 2, form: 'split', unipotentLabel: label },
  }).parameter;
}

function tensor(
  A: readonly (readonly number[])[],
  B: readonly (readonly number[])[],
  F: FixtureField,
) {
  return Array.from({ length: 4 }, (_, i) =>
    Array.from({ length: 4 }, (_, j) =>
      F.mul(A[Math.floor(i / 2)][Math.floor(j / 2)], B[i % 2][j % 2]),
    ),
  );
}

function transvection(b: number) {
  return [
    [1, b],
    [0, 1],
  ];
}
function transpose(A: readonly (readonly number[])[]) {
  return A[0].map((_, j) => A.map((r) => r[j]));
}
function columnAction(A: readonly (readonly number[])[], v: readonly number[], F: FixtureField) {
  return A.map((row) => row.reduce((s, x, i) => F.add(s, F.mul(x, v[i])), 0));
}
function polar(F: FixtureField) {
  const h = F.inverse(2);
  return [
    [0, 0, 0, h],
    [0, 0, F.neg(h), 0],
    [0, F.neg(h), 0, 0],
    [h, 0, 0, 0],
  ];
}
function pair(v: readonly number[], w: readonly number[], F: FixtureField) {
  const Bw = columnAction(polar(F), w, F);
  return v.reduce((s, x, i) => F.add(s, F.mul(x, Bw[i])), 0);
}
function absoluteTrace(x: number, F: FixtureField) {
  let sum = 0;
  for (let j = 0; j < F.degree; j++) sum = F.add(sum, F.pow(x, F.prime ** j));
  expect(sum).toBeLessThan(F.prime);
  return sum;
}
function evenWeil(b: number, F: FixtureField) {
  let sum = a.CyclotomicNumber.of(0);
  for (let x = 0; x < F.size; x++) {
    const phase = absoluteTrace(F.mul(F.mul(b, F.mul(x, x)), F.inverse(2)), F);
    sum = sum.add(a.CyclotomicNumber.rootOfUnity(F.prime, phase));
  }
  return sum.add(1).div(2);
}

it('pins the two very-even columns by the native rooted factor labels and exact coefficients', () => {
  expect(G.simpleroots).toEqual([
    [1, 1],
    [-1, 1],
  ]);
  // Tensor weights in (s,t) are e2,e1,-e1,-e2. The two upper
  // transvections therefore have the published native simple-root weights.
  const e1 = [1, -1],
    e2 = [1, 1];
  expect(e1.map((x, i) => x + e2[i])).toEqual([2, 0]);
  expect(e1.map((x, i) => -x + e2[i])).toEqual([0, 2]);
  const U = a.unipotentClasses(G, 0);
  expect(U.typeAClassParameters?.[1]).toEqual([
    { rootIndices: [0], partition: [1, 1] },
    { rootIndices: [1], partition: [2] },
  ]);
  expect(U.typeAClassParameters?.[2]).toEqual([
    { rootIndices: [0], partition: [2] },
    { rootIndices: [1], partition: [1, 1] },
  ]);
  const rows = a.unipotentCharacters(G).characters;
  for (const selected of splitSO4MarkedClasses) {
    for (const [axis, name] of ['11\\otimes 2', '2\\otimes 11'].entries()) {
      const characterIndex = rows.findIndex((row) => row.name === name);
      expect(characterIndex).toBeGreaterThanOrEqual(0);
      const formula = a.orthogonalCharacterExpression(
        G,
        { factors: [], residual: { rank: 2, characterIndex } },
        parameter(selected.native),
      );
      expect(formula.terms).toEqual(
        selected.steinberg[axis].length === 0
          ? []
          : [
              {
                coefficient: new a.RationalLaurentPolynomial(
                  new a.LaurentPolynomial(selected.steinberg[axis]),
                ),
                theta,
              },
            ],
      );
    }
  }
});

it('matches both ordered nonuniform rows as symbolic polynomials with the quadratic phase retained', () => {
  for (const selected of splitSO4RegularClasses)
    for (const [constituent, sign] of [
      ['+', 1],
      ['-', -1],
    ] as const) {
      const formula = a.orthogonalCharacterExpression(
        G,
        { factors: [], residual: plane, negative: plane, constituent },
        parameter(selected.native),
      );
      expect(formula.terms).toEqual([
        { coefficient: half(splitSO4RegularNumerators[0]), theta },
        {
          coefficient: new a.RationalLaurentPolynomial(
            new a.LaurentPolynomial(splitSO4RegularNumerators[1]).mul(
              sign * selected.primitiveSign,
            ),
            2,
          ),
          quadraticMinusOne: true,
          theta,
        },
      ]);
      expect(formula.degree.toJSON()).toEqual(half([1, 2, 1]).toJSON());
    }
});

for (const [p, f] of [
  [3, 1],
  [5, 1],
  [3, 2],
  [5, 2],
]) {
  const q = p ** f;
  it('anchors the marked matrix columns and ordinary traces over F' + q, () => {
    const F = primitiveField(p, f),
      epsilon = F.generator,
      B = polar(F),
      I = identity(2);
    expect(F.pow(epsilon, (q - 1) / 2)).toBe(F.neg(1));
    const flip = [
      [1, 0, 0, 0],
      [0, 0, 1, 0],
      [0, 1, 0, 0],
      [0, 0, 0, 1],
    ];
    expect(determinant(flip, F)).toBe(F.neg(1));
    expect(product(product(transpose(flip), B, F), flip, F)).toEqual(B);
    const left = tensor(transvection(1), I, F),
      right = tensor(I, transvection(1), F);
    const D = tensor(
      [
        [epsilon, 0],
        [0, 1],
      ],
      [
        [1, 0],
        [0, F.inverse(epsilon)],
      ],
      F,
    );
    expect(determinant(D, F)).toBe(1);
    expect(product(product(transpose(D), B, F), D, F)).toEqual(B);
    expect(
      product(product(D, tensor(transvection(1), transvection(1), F), F), inverse(D, F), F),
    ).toEqual(tensor(transvection(epsilon), transvection(epsilon), F));
    const E = tensor(
      [
        [epsilon, 0],
        [0, 1],
      ],
      [
        [F.inverse(epsilon), 0],
        [0, 1],
      ],
      F,
    );
    expect(determinant(E, F)).toBe(1);
    expect(product(product(transpose(E), B, F), E, F)).toEqual(B);
    expect(
      product(product(E, tensor(transvection(1), transvection(epsilon), F), F), inverse(E, F), F),
    ).toEqual(tensor(transvection(epsilon), transvection(1), F));
    expect(product(product(flip, left, F), flip, F)).toEqual(right);

    for (const selected of splitSO4MarkedClasses) {
      const A = selected.left ? transvection(1) : I,
        C = selected.right ? transvection(1) : I;
      const u = tensor(A, C, F);
      // The two rulings are L tensor Fq^2 and Fq^2 tensor L. Each is P1.
      const points = [[1, 0], ...Array.from({ length: q }, (_, x) => [x, 1])];
      const fixed = [A, C].map(
        (M) =>
          points.filter((v) => {
            const moved = columnAction(M, v, F);
            return F.add(F.mul(v[0], moved[1]), F.neg(F.mul(v[1], moved[0]))) === 0;
          }).length,
      );
      expect(fixed).toEqual([selected.left ? 1 : q + 1, selected.right ? 1 : q + 1]);
      expect(determinant(u, F)).toBe(1);
      expect(product(product(transpose(u), B, F), u, F)).toEqual(B);
    }

    for (const b of [1, epsilon])
      for (const c of [1, epsilon]) {
        const u = tensor(transvection(b), transvection(c), F);
        expect(determinant(u, F)).toBe(1);
        expect(product(product(transpose(u), B, F), u, F)).toEqual(B);
        const N = u.map((r, i) => r.map((x, j) => F.add(x, F.neg(Number(i === j)))));
        const N2 = product(N, N, F);
        const X = N.map((r, i) => r.map((x, j) => F.add(x, F.neg(F.mul(N2[i][j], F.inverse(2))))));
        expect(product(product(X, X, F), X, F)).toEqual(
          Array.from({ length: 4 }, () => [0, 0, 0, 0]),
        );
        const v = [0, 0, 0, 1],
          Xv = columnAction(X, v, F),
          X2v = columnAction(X, Xv, F);
        const w = [0, b, F.neg(c), 0],
          bc = F.mul(b, c);
        expect(columnAction(X, w, F)).toEqual([0, 0, 0, 0]);
        expect(pair(v, X2v, F)).toBe(bc);
        expect(pair(w, w, F)).toBe(bc);
        expect(pair(Xv, Xv, F)).toBe(F.neg(bc));
        expect(pair(w, Xv, F)).toBe(0);
        const chains = transpose([w, X2v, Xv, v]);
        expect(determinant(chains, F)).not.toBe(0);
        const sign = F.pow(bc, (q - 1) / 2) === 1 ? 1 : -1;
        const selected = splitSO4RegularClasses.find((row) => row.primitiveSign === sign)!;
        // Exact traces of the even Schrödinger models, grouped by full-SO Clifford orbits.
        const first = [evenWeil(b, F), evenWeil(F.mul(epsilon, b), F)];
        const second = [evenWeil(c, F), evenWeil(F.mul(epsilon, c), F)];
        const expected = [
          first[0].mul(second[0]).add(first[1].mul(second[1])),
          first[0].mul(second[1]).add(first[1].mul(second[0])),
        ];
        for (const [index, constituent] of (['+', '-'] as const).entries()) {
          const formula = a.orthogonalCharacterExpression(
            G,
            { factors: [], residual: plane, negative: plane, constituent },
            parameter(selected.native),
          );
          expect(
            formula.specialize({ fieldSize: q, eigenvalues: {} }).value.equals(expected[index]),
          ).toBe(true);
        }
      }
  });
}
