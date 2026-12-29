import { expect, it } from 'vitest';
import {
  CyclotomicNumber,
  ordinaryCharacterSelector,
  ordinarySelectionGroups,
  torus,
  q,
  type OrdinaryMatrix,
  type OrdinaryPolynomial,
} from '../src/index.js';

function integral(poly: OrdinaryPolynomial) {
  return poly.terms.reduce((v, { twicePower, coefficient }) => {
    expect(twicePower % 2).toBe(0);
    expect(coefficient.order).toBe(1);
    return v.add(q.pow(twicePower / 2).mul(BigInt(coefficient.coefficients[0])));
  }, q.mul(0));
}

function exact(matrix: OrdinaryMatrix) {
  return matrix.map((r) => r.map(integral));
}

function pick(frobenius: number[][]) {
  const selector = ordinaryCharacterSelector({ kind: 'torus', frobenius });
  const [r] = selector.characters().items;
  const [c] = selector.classes().items;
  const pair = { characterId: r.id, classId: c.id };
  return { selector, r, c, pair };
}

it('exposes both quotient lattices and the full phase of the cubic norm-one torus', () => {
  const f = [
    [0, -1],
    [1, -1],
  ];
  const { selector, r, c, pair } = pick(f);
  f[0][0] = 99;
  expect(selector.group).toEqual({
    kind: 'torus',
    frobenius: [
      [0, -1],
      [1, -1],
    ],
  });
  expect(ordinarySelectionGroups().some((x) => x.group.kind === 'torus')).toBe(true);
  const d = q.pow(2).add(q).add(1);
  expect(integral(r.multiplicity)).toEqual(d);
  expect(integral(c.multiplicity)).toEqual(d);
  expect(integral(c.centralizerOrder!)).toEqual(d);
  expect(integral(r.degree!)).toEqual(q.pow(0));
  if (r.domain.kind !== 'torus' || c.domain.kind !== 'torus') {
    throw new Error('Expected lattice digits');
  }
  const a = q.mul(0).sub(1),
    b = q.mul(-1).sub(1);
  expect(exact(c.domain.relations)).toEqual([
    [a, q.mul(-1)],
    [q, b],
  ]);
  expect(exact(r.domain.relations)).toEqual([
    [a, q],
    [q.mul(-1), b],
  ]);
  const { value } = selector.expression(pair);
  if (value.kind !== 'generic') {
    throw new Error('Expected one torus phase');
  }
  expect(value.terms.items).toHaveLength(1);
  const [{ phase, coefficient }] = value.terms.items;
  if (phase.kind !== 'bilinear') {
    throw new Error('Expected a bilinear phase');
  }
  expect(integral(coefficient)).toEqual(q.pow(0));
  // adj(qF-I)/(q²+q+1) in the given integral basis.
  const det = integral(phase.denominator);
  const numerator = exact(phase.numerator);
  const adj = [
    [b, q],
    [q.mul(-1), a],
  ];
  expect(numerator.map((row) => row.map((x) => x.mul(d)))).toEqual(
    adj.map((row) => row.map((x) => x.mul(det))),
  );
  expect(phase.denominator).toEqual(c.domain.chart.denominator);
  expect(phase.numerator).toEqual(c.domain.chart.numerator);
  expect(exact(r.domain.chart.numerator)).toEqual([
    [numerator[0][0], numerator[1][0]],
    [numerator[0][1], numerator[1][1]],
  ]);
  expect(selector.multiplicity(c.id, 2)).toBe('7');
  // e₁ generates both quotients. Move by a relation on each side.
  for (let i = 0; i < 7; i++) {
    for (let j = 0; j < 7; j++) {
      const result = selector.specialize(pair, {
        fieldSize: 2,
        character: [i - 1, -2],
        classCoordinates: [j - 1, 2],
      });
      expect(result.a).toEqual(CyclotomicNumber.rootOfUnity(7, -3 * i * j).toJSON());
    }
  }
});

it('covers rank zero, large primes, split and anisotropic circles and rejects invalid returns', () => {
  const trivial = pick([]);
  expect(trivial.selector.specialize(trivial.pair, { fieldSize: 2 }).a.coefficients).toEqual(['1']);
  const split = pick([[1]]);
  const prime = 2n ** 61n - 1n;
  const fieldSize = String(prime);
  expect(split.selector.multiplicity(split.r.id, fieldSize)).toBe(String(prime - 1n));
  expect(
    split.selector.specialize(split.pair, {
      fieldSize,
      character: [1],
      classCoordinates: [String((prime - 1n) / 2n)],
    }).a.coefficients,
  ).toEqual(['-1']);
  const circle = pick([[-1]]);
  expect(circle.selector.multiplicity(circle.r.id, 2)).toBe('3');
  expect(
    circle.selector.specialize(circle.pair, { fieldSize: 2, character: [1], classCoordinates: [1] })
      .a,
  ).toEqual(CyclotomicNumber.rootOfUnity(3, -1).toJSON());
  expect(() =>
    circle.selector.specialize(circle.pair, {
      fieldSize: 6,
      character: [0],
      classCoordinates: [0],
    }),
  ).toThrow(/prime power/);
  expect(() => circle.selector.specialize(circle.pair, { fieldSize: 3, character: [0] })).toThrow(
    /class/,
  );
  expect(() =>
    pick([
      [1, 1],
      [0, 1],
    ]),
  ).toThrow();
  expect(() => pick([[2]])).toThrow();
});

it('checks the same integral finite actions as the root datum torus in a sheared basis', () => {
  for (const matrix of [
    [
      [1, 17],
      [0, -1],
    ],
    [
      [0, -1],
      [1, 1],
    ],
  ]) {
    const { selector } = pick(matrix);
    expect(selector.group).toEqual({ kind: 'torus', frobenius: torus(matrix).F });
  }
  for (const matrix of [
    [[1, 2]],
    [[1.5]],
    [[0]],
    [
      [1, 1],
      [0, 1],
    ],
  ]) {
    expect(() => torus(matrix)).toThrow(RangeError);
    expect(() => pick(matrix)).toThrow(RangeError);
  }
});
