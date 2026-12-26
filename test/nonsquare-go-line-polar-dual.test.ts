import { expect, it } from 'vitest';
import * as a from '../src/index.js';
import { goOuterExpression, type GOOuterExpression } from './fixtures/OrthogonalSimilitudes.ts';

const forms = ['split', 'nonsplit'] as const;
const rows = ['weighted-line-polar-r-dual', 'weighted-line-polar-s-dual'] as const;
const mu = a.symbolicElement('mu', { fieldDegree: 1 });
const c = a.symbolicElement('c', { fieldDegree: 2 });
const x = a.symbolicElement('x', { fieldDegree: 1 });
const y = a.symbolicElement('y', { fieldDegree: 1 });
const z = a.symbolicElement('z', { fieldDegree: 2, norm: mu });
const zero = a.q.mul(0);

function character(row: (typeof rows)[number], extension: 1 | -1 = 1): a.GOWeightedLineCharacter {
  return { row, lineCharacter: 'lambda', multiplierCharacter: 'omega', extension };
}
function split(partition: readonly number[], element: a.SymbolicElement = x): a.SignedJordanCycle {
  return {
    length: 1,
    sign: 1,
    element,
    multiplicity: partition.reduce((s, p) => s + p, 0),
    unipotentPartition: partition,
  };
}
function norm(partition: readonly number[]): a.SignedJordanCycle {
  return { ...split(partition, z), sign: -1 };
}
function point(cycles: readonly a.SignedJordanCycle[], rank: number = 0): a.GONonsquareOuterClass {
  return { multiplier: mu, scalarRoot: c, exchanged: { rank }, cycles };
}
function expectPair(
  f: GOOuterExpression,
  expected: a.LaurentPolynomial,
  element: a.SymbolicElement = x,
): void {
  if (expected.isZero) {
    expect(f.terms).toEqual([]);
    return;
  }
  expect(f.terms).toHaveLength(2);
  expect(f.terms.every((term) => term.coefficient.equals(expected))).toBe(true);
  expect(f.terms.map((term) => term.theta.argument)).toEqual([
    [element.expression, f.parameter.multiplier.expression],
    [
      {
        kind: 'product',
        factors: [
          f.parameter.multiplier.expression,
          { kind: 'power', value: element.expression, exponent: -1 },
        ],
      },
      f.parameter.multiplier.expression,
    ],
  ]);
}

it('sums every Jordan height using exact ordered coefficient fixtures in both Witt forms', () => {
  // For (2,1), q branches have quotient (2), and one has quotient (1,1).
  // The rank-three dual fibres there have ordered values (1,1) and (q+1,1).
  const fixtures = [
    { partition: [1, 1, 1], r: [1, 2, 2, 1], s: [1, 1, 1] },
    { partition: [2, 1], r: [1, 2], s: [1, 1] },
    { partition: [3], r: [1], s: [1] },
    { partition: [1, 1, 1, 1], r: [0, 1, 2, 3, 3, 2, 1], s: [0, 1, 2, 2, 2, 1] },
    { partition: [2, 1, 1], r: [0, 1, 2, 2], s: [0, 1, 2, 1] },
    { partition: [2, 2], r: [0, 1, 1], s: [0, 1, 1] },
    { partition: [3, 1], r: [0, 1], s: [0, 1] },
    { partition: [4], r: [], s: [] },
    { partition: [2, 2, 1], r: [0, 0, 0, 1, 1], s: [0, 0, 0, 1, 1] },
    { partition: [3, 1, 1], r: [0, 0, 0, 1], s: [0, 0, 0, 1] },
    { partition: [3, 2], r: [], s: [] },
    { partition: [2, 2, 2], r: [], s: [] },
  ];
  for (const { partition, r, s } of fixtures) {
    const n = 1 + partition.reduce((sum, part) => sum + part, 0);
    for (const form of forms) {
      for (const projective of [false, true]) {
        for (const extension of [1, -1] as const) {
          for (const [i, row] of rows.entries()) {
            const f = goOuterExpression(
              n,
              form,
              character(row, extension),
              point([split(partition)]),
              projective,
            );
            expectPair(f, new a.LaurentPolynomial([r, s][i]).mul(extension));
            expect(f.parameter.cycles[0].unipotentPartition).toEqual(partition);
          }
        }
      }
    }
  }
});

it('deletes an exhausted primary and preserves the ordered norm-dual and Steinberg signs', () => {
  for (const [partition, expected] of [
    [[2], a.q.pow(0).neg()],
    [[2, 1], a.q.neg()],
    [[2, 1, 1], a.q.pow(3)],
  ] as const) {
    for (const cycles of [
      [split([1]), norm(partition)],
      [norm(partition), split([1])],
    ]) {
      const n = 2 + partition.reduce<number>((sum, part) => sum + part, 0);
      for (const form of forms) {
        const r = goOuterExpression(n, form, character(rows[0]), point(cycles));
        const s = goOuterExpression(n, form, character(rows[1]), point(cycles));
        expectPair(r, expected);
        expectPair(s, expected.neg());
        expect(r.terms.map((term) => term.coefficient)).not.toEqual(
          s.terms.map((term) => term.coefficient),
        );
      }
    }
  }
  const longer = a.symbolicElement('longer', { fieldDegree: 4, norm: mu, normToDegree: 2 });
  for (const form of forms) {
    for (const [i, row] of rows.entries()) {
      const noFree = goOuterExpression(4, form, character(row), point([split([1])], 1));
      expectPair(noFree, [zero, a.q.pow(2)][i]);
      const longReturn = goOuterExpression(
        4,
        form,
        character(row),
        point([split([1]), { length: 2, sign: -1, element: longer, multiplicity: 1 }]),
      );
      expectPair(longReturn, [zero, a.q.pow(0).neg()][i]);
    }
  }
});

it('rebuilds mixed support on every quotient and retains separate eigenvalue pairs', () => {
  const cases = [
    { first: [2, 1], second: [2], r: [a.q, a.q], s: [a.q, a.q] },
    {
      first: [2, 1],
      second: [1, 1],
      r: [a.q.pow(2).mul(3).add(a.q.mul(2)), a.q.pow(2).add(a.q)],
      s: [a.q.pow(2).mul(2).add(a.q.mul(2)), a.q.pow(2).add(a.q)],
    },
  ];
  for (const { first, second, r, s } of cases) {
    for (const form of forms) {
      for (const [i, row] of rows.entries()) {
        const parameter = point([split(first), split(second, y)]);
        const f = goOuterExpression(6, form, character(row), parameter);
        expect(f.terms).toHaveLength(4);
        const expected = [r, s][i];
        expect(f.terms.slice(0, 2).every((term) => term.coefficient.equals(expected[0]))).toBe(
          true,
        );
        expect(f.terms.slice(2).every((term) => term.coefficient.equals(expected[1]))).toBe(true);
        expect(f.terms[0].theta.argument[0]).toEqual(x.expression);
        expect(f.terms[2].theta.argument[0]).toEqual(y.expression);
        const merged = goOuterExpression(
          6,
          form,
          character(row),
          point([split([2]), split([1]), split(second, y)]),
        );
        expect(merged.terms).toEqual(f.terms);
        expect(merged.parameter.cycles).toEqual(f.parameter.cycles);
      }
    }
  }
  for (const form of forms) {
    for (const [i, row] of rows.entries()) {
      const f = goOuterExpression(
        6,
        form,
        character(row),
        point([split([2]), split([1], y), norm([2])]),
      );
      expectPair(f, [a.q.pow(0).neg(), a.q.pow(0)][i]);
    }
  }
});

it('carries return-field p-parts through rank-general mixed quotients and native zero classes', () => {
  const longer = a.symbolicElement('longer', { fieldDegree: 4, norm: mu, normToDegree: 2 });
  for (const form of forms) {
    for (const [i, row] of rows.entries()) {
      const rank19 = goOuterExpression(
        19,
        form,
        character(row),
        point(
          [
            split([1, 1]),
            norm([2, 1, 1]),
            { length: 2, sign: -1, element: longer, multiplicity: 2 },
          ],
          4,
        ),
      );
      let expected = a.q.pow(38).add(a.q.pow(37));
      if (i === 0) {
        expected = expected.neg();
      }
      expectPair(rank19, expected);
      const rank14 = goOuterExpression(14, form, character(row), point([split([2, 1])], 5));
      expectPair(
        rank14,
        [a.q.pow(51).mul(-2).sub(a.q.pow(50)), a.q.pow(51).neg().sub(a.q.pow(50))][i],
      );
      for (const label of ['311(11)', '311(2)']) {
        const native = goOuterExpression(8, form, character(row), {
          ...point([split([3])], 2),
          exchanged: { rank: 2, unipotentLabel: label },
        });
        expectPair(native, zero);
        expect(native.parameter.exchanged.unipotentLabel).toBe(label);
      }
      const longMixed = goOuterExpression(
        6,
        form,
        character(row),
        point([
          split([1]),
          { length: 2, sign: -1, element: longer, multiplicity: 2, unipotentPartition: [2] },
        ]),
      );
      expectPair(longMixed, zero);
    }
  }
});

it('keeps nontriviality, scalar descent and class validation even on a vanishing quotient sum', () => {
  for (const form of forms) {
    for (const row of rows) {
      const f = goOuterExpression(5, form, character(row), point([split([4])]), true);
      expect(f.terms).toEqual([]);
      expect(f.characterConditions).toEqual([
        { kind: 'nontrivial-character', coordinate: 0 },
        { kind: 'scalar-trivial', weights: [1, 2], modulus: a.q.sub(1) },
      ]);
      const options = {
        fieldSize: 7,
        character: [2, 2],
        eigenvalues: { mu: new a.Rational(1, 6), c: new a.Rational(1, 12), x: 0 },
      };
      expect(f.specialize(options).value.equals(0)).toBe(true);
      expect(() => f.specialize({ ...options, character: [0, 0] })).toThrow(/nontrivial/);
      expect(() => f.specialize({ ...options, character: [2, 0] })).toThrow(/scalar/);
      expect(() => f.specialize({ ...options, fieldSize: 4 })).toThrow();
      expect(() => f.specialize({ ...options, eigenvalues: { mu: 0, c: 0, x: 0 } })).toThrow();
      expect(() => goOuterExpression(3, form, character(row), point([split([2])]))).toThrow(
        /quotient|rank.*four/,
      );
      expect(() =>
        goOuterExpression(
          4,
          form,
          character(row),
          point([{ ...split([3]), unipotentPartition: [2] }]),
        ),
      ).toThrow(/partition/);
      expect(() =>
        goOuterExpression(4, form, character(row), {
          ...point([split([1])], 1),
          exchanged: { rank: 1, unipotentLabel: 'bad-label' },
        }),
      ).toThrow(/native/);
    }
  }
});

it('specializes both canonical signs, quadratic cancellation and projective scalar relifts', () => {
  const nu = a.symbolicElement('nu', { fieldDegree: 1 });
  const d = a.symbolicElement('d', { fieldDegree: 2 });
  const b = a.symbolicElement('b', { fieldDegree: 1 });
  const w = a.symbolicElement('w', { fieldDegree: 2, norm: nu });
  const parameter = point([split([1]), norm([2, 1])]);
  for (const form of forms) {
    for (const [i, row] of rows.entries()) {
      for (const extension of [1, -1] as const) {
        const f = goOuterExpression(5, form, character(row, extension), parameter, true);
        const relift = goOuterExpression(
          5,
          form,
          character(row, extension),
          {
            multiplier: nu,
            scalarRoot: d,
            exchanged: { rank: 0 },
            cycles: [{ ...split([1], b) }, { ...norm([2, 1]), element: w }],
          },
          true,
        );
        const options = {
          fieldSize: 7,
          character: [2, 2],
          eigenvalues: {
            mu: new a.Rational(1, 6),
            c: new a.Rational(1, 12),
            x: 0,
            z: new a.Rational(1, 48),
          },
        };
        const value = f.specialize(options).value;
        expect(value.equals([7, -7][i] * extension)).toBe(true);
        for (const root of [new a.Rational(1, 4), new a.Rational(3, 4)]) {
          expect(
            relift
              .specialize({
                ...options,
                eigenvalues: {
                  nu: new a.Rational(1, 2),
                  d: root,
                  b: new a.Rational(1, 6),
                  w: new a.Rational(3, 16),
                },
              })
              .value.equals(value),
          ).toBe(true);
        }
      }
      const plain = goOuterExpression(5, form, character(row), parameter);
      for (const q of [3, 7]) {
        expect(
          plain
            .specialize({
              fieldSize: q,
              character: [(q - 1) / 2, 0],
              eigenvalues: {
                mu: new a.Rational(1, q - 1),
                c: new a.Rational(1, 2 * (q - 1)),
                x: 0,
                z: new a.Rational(1, q * q - 1),
              },
            })
            .value.equals(0),
        ).toBe(true);
      }
    }
  }
});
