import { expect, it } from 'vitest';
import * as a from '../src/index.js';
import { rationalValue } from '../src/unipotent/class-functions/irreducible/even-symplectic/EvenPolynomials.js';
import { polynomialCombination } from '../src/unipotent/green/GreenKernel.js';

const one = a.symbolicConstant(1);

// Independent rational-parabolic weights from GL, combined with the
// singular-Grassmannian counts in the proof. No outer trace helper is used.
function glWeight(rank: number, partition: readonly number[]): a.LaurentPolynomial {
  const f = a.generalLinearCharacterExpression(
    a.rootdatum('gl', rank),
    { factors: [{ degree: rank, partition: [1], character: 'xi' }] },
    [{ degree: 1, partition, element: one }],
  );
  const value = f.terms[0].coefficient;
  if (value instanceof a.RationalLaurentPolynomial) {
    expect(value.denominator).toBe(1n);
    return value.numerator;
  }
  return value;
}
function product(first: number, last: number, sign: 1 | -1): a.LaurentPolynomial {
  let result = new a.LaurentPolynomial([1]);
  for (let i = first; i <= last; i++) result = result.mul(a.q.pow(i).add(sign));
  return result;
}

it.each([3, 4, 5, 6, 8, 10])(
  'evaluates the full positive cycle on both rational four-chain classes in rank %i',
  (rank) => {
    const G = a.rootdatum('so', 2 * rank),
      m = rank - 2,
      r = rank - 1;
    const identity = glWeight(r, Array<number>(r).fill(1));
    const transvection = glWeight(r, [2, ...Array<number>(r - 2).fill(1)]);
    const positiveProduct = product(1, m - 1, 1);
    const row = {
      characteristic: 2,
      factors: [{ degree: r, sign: 1, partition: [1], character: 'xi' }],
      residual: { rank: 1, form: 'split', characterIndex: 0 },
    } as const;
    const data = a.evenOrthogonalOuterSpringerData(G);
    for (const form of ['split', 'nonsplit'] as const) {
      const plus = form === 'split';
      const point = data.classInfo({
        kind: 'even-field',
        cycles: [],
        fixed: [
          { kind: 'cyclic', length: 4, form },
          { kind: 'paired', length: 1, form },
          ...Array.from(
            { length: m - 1 },
            (): a.OrthogonalOuterSummand => ({ kind: 'paired', length: 1, form: 'split' }),
          ),
        ],
      });
      const maximal = plus ? positiveProduct.mul(2) : new a.LaurentPolynomial([0]);
      const codimensionOne = plus
        ? a.q.pow(m).sub(1).divExact(a.q.sub(1)).mul(positiveProduct)
        : product(2, m, 1);
      const expected = identity
        .mul(maximal)
        .add(transvection.mul(codimensionOne.mul(a.q.sub(plus ? 1 : -1))));
      for (const extension of [1, -1] as const) {
        const f = a.evenOrthogonalOuterCharacterExpression(G, row, point.parameter, extension);
        expect(f.terms).toHaveLength(1);
        expect(f.terms[0].theta.argument).toEqual([one.expression]);
        expect(f.terms[0].coefficient.equals(expected.mul(extension))).toBe(true);
        expect(f.characterCoordinates[0].modulus.equals(a.q.pow(r).sub(1))).toBe(true);
      }
    }
  },
);

it('checks exact rank-five coefficients and the marked rank-four regression', () => {
  for (const [rank, form, coefficients, atTwo] of [
    [4, 'split', [1, 0, -2, 0, 1], 9],
    [4, 'nonsplit', [1, 0, 0, 0, -1], -15],
    [5, 'split', [-1, 0, 1, 1, 1, -1, -1, -1, 0, 1], 315],
    [5, 'nonsplit', [-1, 0, 1, -1, 1, 1, -1, 1, 0, -1], -405],
  ] as const) {
    const G = a.rootdatum('so', 2 * rank);
    const point: a.EvenFieldOrthogonalOuterClass = {
      kind: 'even-field',
      cycles: [],
      fixed: [
        { kind: 'cyclic', length: 4, form },
        { kind: 'paired', length: 1, form },
        ...Array.from(
          { length: rank - 3 },
          (): a.OrthogonalOuterSummand => ({ kind: 'paired', length: 1, form: 'split' }),
        ),
      ],
    };
    const row = {
      characteristic: 2,
      factors: [{ degree: rank - 1, sign: 1, partition: [1], character: 'xi' }],
      residual: { rank: 1, characterIndex: 0 },
    } as const;
    const f = a.evenOrthogonalOuterCharacterExpression(G, row, point, 1);
    expect(f.terms[0].coefficient.equals(new a.LaurentPolynomial(coefficients))).toBe(true);
    expect(
      f.specialize({ fieldSize: 2, character: [1], eigenvalues: {} }).value.equals(atTwo),
    ).toBe(true);
  }
});

it('extends the same ordinary toral route to the complete principal Green columns', () => {
  const G = a.rootdatum('so', 10),
    data = a.evenOrthogonalOuterSpringerData(G);
  const fixed = [
    { kind: 'cyclic', length: 4, form: 'split' },
    ...Array.from(
      { length: 3 },
      (): a.OrthogonalOuterSummand => ({ kind: 'paired', length: 1, form: 'split' }),
    ),
  ] as const;
  const parameter = { kind: 'even-field', cycles: [], fixed } as const;
  for (const [torus, p, sign] of [
    [[[], [4]], parameter, 1],
    [[[3, 1], []], parameter, 1],
    [
      [[4], []],
      { ...parameter, fixed: [{ kind: 'cyclic', length: 6, form: 'split' }, fixed[1], fixed[2]] },
      -1,
    ],
  ] as const) {
    const row = {
      characteristic: 2,
      factors: torus.flatMap((parts, i) =>
        parts.map((degree, k) => ({
          degree,
          sign: i === 0 ? (1 as const) : (-1 as const),
          partition: [1],
          character: 'xi' + i + k,
        })),
      ),
      residual: { rank: 1, form: torus[1].length % 2 ? 'nonsplit' : 'split', characterIndex: 0 },
    } as const;
    const f = a.evenOrthogonalOuterCharacterExpression(G, row, p, 1);
    expect(f.terms).toHaveLength(1);
    expect(
      rationalValue(f.terms[0].coefficient).equals(
        polynomialCombination([[data.greenValue(torus, p), sign]]),
      ),
    ).toBe(true);
  }
});

it('uses the proved individual entry without enumerating all relative torus types', () => {
  const rank = 25,
    m = rank - 2;
  const f = a.evenOrthogonalOuterCharacterExpression(
    a.rootdatum('so', 2 * rank),
    {
      characteristic: 2,
      factors: [{ degree: rank - 1, sign: 1, partition: [1], character: 'xi' }],
      residual: { rank: 1, characterIndex: 0 },
    },
    {
      kind: 'even-field',
      cycles: [],
      fixed: [
        { kind: 'cyclic', length: 4, form: 'split' },
        ...Array.from(
          { length: m },
          (): a.OrthogonalOuterSummand => ({ kind: 'paired', length: 1, form: 'split' }),
        ),
      ],
    },
    1,
    4,
  );
  expect(f.terms).toHaveLength(1);
  expect(f.terms[0].coefficient.degree).toBe(m * m);
  expect(a.Rational.of(f.terms[0].coefficient.coefficient(m * m)).equals(1)).toBe(true);
  expect(a.Rational.of(f.terms[0].coefficient.coefficient(0)).equals(-1)).toBe(true);
});

it('keeps the ordinary character domain separate from the valid class at the smallest field', () => {
  const G = a.rootdatum('so', 6);
  const point = a.evenOrthogonalOuterSpringerData(G).classInfo({
    kind: 'even-field',
    cycles: [],
    fixed: [
      { kind: 'cyclic', length: 4, form: 'split' },
      { kind: 'paired', length: 1, form: 'split' },
    ],
  });
  const f = a.evenOrthogonalOuterCharacterExpression(
    G,
    {
      characteristic: 2,
      factors: [{ degree: 2, sign: 1, partition: [1], character: 'xi' }],
      residual: { rank: 1, characterIndex: 0 },
    },
    point.parameter,
    1,
  );
  expect(f.terms[0].coefficient.equals(a.q.sub(1))).toBe(true);
  expect(() => f.specialize({ fieldSize: 2, character: [1], eigenvalues: {} })).toThrow(/orbit/);
  expect(f.specialize({ fieldSize: 4, character: [1], eigenvalues: {} }).value.equals(3)).toBe(
    true,
  );
});
