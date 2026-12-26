import { expect, it } from 'vitest';
import * as a from '../../src/index.js';

const {
  CyclotomicNumber,
  Rational,
  rootdatum,
  symbolicElement,
  evenOrthogonalOuterTorusExpression: trace,
  q,
} = a;
const unit = a.symbolicConstant(1);
const one = q.pow(0);
const y = symbolicElement('y', { fieldDegree: 2, norm: unit });

function outer(
  fixed: a.EvenFieldOrthogonalOuterClass['fixed'],
  ...cycles: a.SignedJordanCycle[]
): a.EvenFieldOrthogonalOuterClass {
  return { kind: 'even-field', fixed, cycles };
}

// A norm-one singleton in a split ambient group leaves a nonsplit
// one-space. In V(2) + W(5) it is the V(2) bit which must change.
// The individual signed five-cycle polynomials have an independent
// W(B5) certificate in outer-witt-translation.test.ts.
it('uses the local Witt bit and retains the ordinary extension sign separately', () => {
  const ambient = rootdatum('so', 14);
  for (const [sign, form, other] of [
    [1, 'split', 'nonsplit'],
    [-1, 'nonsplit', 'split'],
  ] as const) {
    const parameter = outer(
      [
        { kind: 'cyclic', length: 2, form: other },
        { kind: 'paired', length: 5, form },
      ],
      { length: 1, sign: -1, element: y, multiplicity: 1 },
    );
    const expression = trace(ambient, [[5], [1]], parameter);
    expect(expression.fixedRank).toBe(6);
    expect(expression.fixedForm).toBe('nonsplit');
    expect(expression.planeForm).toBe('nonsplit');
    expect(expression.parameter.fixed).toEqual(parameter.fixed);
    expect(expression.characterModuli).toEqual([q.pow(5).sub(1), q.add(1)]);
    expect(expression.terms.map((x) => x.theta.argument)).toEqual([
      [unit.expression, y.expression],
      [unit.expression, { kind: 'power', value: y.expression, exponent: -1 }],
    ]);
    const expected = q.pow(4).mul(sign).add(1);
    for (const term of expression.terms) {
      expect(term.coefficient).toEqual(expected);
    }

    const point = { fieldSize: 2, eigenvalues: { y: new Rational(1, 3) }, character: [1, 1] };
    expect(expression.specialize(point).value.equals(-1 - 16 * sign)).toBe(true);
    const row = a.evenOrthogonalOuterCharacterExpression(
      ambient,
      {
        characteristic: 2,
        factors: [
          { degree: 5, sign: 1, partition: [1], character: 't' },
          { degree: 1, sign: -1, partition: [1], character: 'r' },
        ],
        residual: { rank: 1, characterIndex: 0, form: 'nonsplit' },
      },
      parameter,
      1,
    );
    expect(row.terms).toHaveLength(2);
    for (const term of row.terms) {
      expect(term.coefficient.equals(expected.neg())).toBe(true);
    }
    expect(row.specialize(point).value.equals(1 + 16 * sign)).toBe(true);
  }
});

it('uses the local four-chain formula before a large principal matrix on a mixed class', () => {
  const m = 11;
  const planes = Array.from(
    { length: m },
    (): a.OrthogonalOuterSummand => ({ kind: 'paired', length: 1, form: 'split' }),
  );
  const parameter = outer([{ kind: 'cyclic', length: 4, form: 'nonsplit' }, ...planes], {
    element: y,
    length: 1,
    sign: -1,
    multiplicity: 1,
  });
  const group = rootdatum('so', 2 * (m + 3));
  const expression = trace(group, [[m + 1], [1]], parameter, 2);
  let expected = one.sub(q.pow(m));
  for (let i = 1; i < m; i++) {
    expected = expected.mul(one.sub(q.pow(2 * i)));
  }
  expect(expression.terms.map((t) => t.coefficient)).toEqual([expected, expected]);
  expect(() => trace(group, [[], [m + 1, 1]], parameter, 2)).toThrow(/principal Green matrix/);
  const point = { fieldSize: 8, eigenvalues: { y: new Rational(1, 9) } };
  expect(expression.specialize(point).value.equals(expected.evaluate(8).mul(2))).toBe(true);
});

it('agrees with direct principal columns on a nonsplit support with tied sizes', () => {
  const input = rootdatum('so-', 10);
  const catalog = a.evenOrthogonalOuterSpringerData(input);
  const point = outer([
    { kind: 'cyclic', length: 6, form: 'split' },
    { kind: 'cyclic', length: 2, form: 'split' },
    { kind: 'cyclic', length: 2, form: 'nonsplit' },
  ]);
  for (const torus of [
    [[1, 1], [2]],
    [[2], [1, 1]],
    [[], [4]],
  ] as const) {
    const f = trace(input, torus, point);
    expect(f.terms).toHaveLength(1);
    expect(catalog.greenValue(torus, point).equals(f.terms[0].coefficient)).toBe(true);
  }
});

it('counts starts of equal unitary eigenvalues without labeling the copies', () => {
  const input = rootdatum('so-', 6);
  for (const [partition, Q11, Q2] of [
    [[1, 1], one.sub(q), q.add(1)],
    [[2], one, one],
  ] as const) {
    const parameter = outer('regular', {
      length: 1,
      sign: -1,
      multiplicity: 2,
      element: y,
      unipotentPartition: partition,
    });
    const pair = trace(input, [[], [1, 1]], parameter);
    const single = trace(input, [[2], []], parameter);
    expect(pair.terms.map((t) => t.coefficient)).toEqual(Array<a.LaurentPolynomial>(4).fill(Q11));
    expect(single.terms.map((t) => t.coefficient)).toEqual([Q2, Q2]);
    expect(pair.coset).toBe(input);
    expect(single.fixedForm).toBe('nonsplit');
    const eigenvalues = { y: new Rational(1, 3) };
    expect(
      pair
        .specialize({ fieldSize: 2, eigenvalues, character: [1, 1] })
        .value.equals(Q11.evaluate(2)),
    ).toBe(true);
    expect(
      single
        .specialize({ fieldSize: 2, eigenvalues, character: [1] })
        .value.equals(Q2.evaluate(2).neg()),
    ).toBe(true);
  }
});

// One linear singleton and three copies of a negative length-two
// primary with Jordan type 21. The raw type-A 3-cycle is 1-r, so the
// unitary return at r=-q² contributes 1+q². At q=4 the order-17 starts
// are ±1, ±4, while the order-three eigenvalue can occupy either slot.
it('combines a linear placement with a repeated unitary return over a quadratic field', () => {
  const x = symbolicElement('x', { fieldDegree: 1 });
  const z = symbolicElement('z', { fieldDegree: 4, normToDegree: 2, norm: unit });
  const parameter = outer(
    'regular',
    { length: 1, sign: 1, multiplicity: 1, element: x },
    { length: 2, sign: -1, multiplicity: 3, element: z, unipotentPartition: [2, 1] },
  );
  const expression = trace(rootdatum('so', 18), [[1, 1], [6]], parameter);
  expect(expression.terms).toHaveLength(16);
  expect(expression.fixedRank).toBe(2);
  expect(expression.fixedForm).toBe('nonsplit');
  for (const term of expression.terms) {
    expect(term.coefficient).toEqual(q.pow(2).add(1));
  }
  const input = {
    fieldSize: 4,
    eigenvalues: { x: new Rational(1, 3), z: new Rational(1, 17) },
    character: [1, 0, 1],
  };
  const period = [1, -1, 4, -4].reduce(
    (s, k) => s.add(CyclotomicNumber.rootOfUnity(17, k)),
    CyclotomicNumber.of(0),
  );
  expect(expression.specialize(input).value.equals(period.mul(17))).toBe(true);
  expect(() => trace(rootdatum('so', 18), [[1, 1], [6]], parameter, 15)).toThrow(/maximumTerms/);
});

it('evaluates a cubic GL return in arbitrary ambient rank with only a plane left over', () => {
  const x = symbolicElement('x', { fieldDegree: 3 });
  const point = outer('reflection', {
    element: x,
    length: 3,
    sign: 1,
    multiplicity: 3,
    unipotentPartition: [2, 1],
  });
  const expression = trace(rootdatum('so-', 20), [[9], []], point);
  expect(expression.terms).toHaveLength(6);
  for (const { coefficient } of expression.terms) {
    expect(coefficient).toEqual(one.sub(q.pow(3)));
  }
  const value = expression.specialize({
    fieldSize: 2,
    eigenvalues: { x: new Rational(1, 7) },
    character: [1],
  });
  expect(value.value.equals(7)).toBe(true);
  expect(expression.planeForm).toBe('nonsplit');
});

it('preserves the supplied order of unequal cycles and the raw symmetry sign', () => {
  const x = symbolicElement('x', { fieldDegree: 1 });
  const expression = trace(
    rootdatum('so-', 8),
    [[1, 2], []],
    outer('reflection', { length: 1, sign: 1, multiplicity: 1, element: x }),
  );
  expect(expression.torus).toEqual([[1, 2], []]);
  expect(expression.characterModuli).toEqual([q.sub(1), q.pow(2).sub(1)]);
  expect(expression.terms).toHaveLength(2);
  for (const term of expression.terms) {
    expect(term.coefficient).toEqual(one.sub(q.pow(4)));
  }
  const input = { fieldSize: 4, eigenvalues: { x: new Rational(1, 3) } };
  expect(expression.specialize({ ...input, character: [1, 0] }).value.equals(255)).toBe(true);
  expect(expression.specialize({ ...input, character: [0, 1] }).value.equals(-510)).toBe(true);
  for (const plane of [rootdatum('gl', 1), rootdatum('u', 1)]) {
    const rankOne = trace(plane, [[], []], outer('regular'));
    expect(rankOne.specialize({ fieldSize: 8, eigenvalues: {} }).value.equals(1)).toBe(true);
    expect(rankOne.characterModuli).toEqual([]);
  }
});

it('keeps rational class and character checks on a torus miss', () => {
  const input = rootdatum('so', 6);
  const parameter = outer('regular', { element: y, length: 1, sign: -1, multiplicity: 1 });
  const miss = trace(input, [[2], []], parameter);
  const point = { fieldSize: 2, eigenvalues: { y: new Rational(1, 3) } };
  expect(miss.terms).toEqual([]);
  expect(miss.specialize(point).value.equals(0)).toBe(true);
  expect(() => miss.specialize({ ...point, character: [0, 1] })).toThrow(/exponent/);
  expect(() => miss.specialize({ ...point, eigenvalues: { y: 0 } })).toThrow(/regularity/);
  expect(() => miss.specialize({ fieldSize: 5, eigenvalues: point.eigenvalues })).toThrow(
    /characteristic/,
  );
  expect(() =>
    trace(input, [[2], []], {
      ...parameter,
      fixed: [{ kind: 'cyclic', length: 4, form: 'split' }],
    }),
  ).toThrow(/Witt/);
  expect(() => trace(input, [[1], []], parameter)).toThrow(/n-1/);
  expect(() => trace(input, [[2], []], parameter, 0)).toThrow(/maximumTerms/);
});
