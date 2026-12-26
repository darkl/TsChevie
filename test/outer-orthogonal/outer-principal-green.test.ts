import { expect, it } from 'vitest';
import * as a from '../../src/index.js';

const group = (n: number) => a.rootdatum('so', 2 * n);
const sum = (fixed: readonly a.OrthogonalOuterSummand[]): a.EvenFieldOrthogonalOuterClass => ({
  kind: 'even-field',
  cycles: [],
  fixed,
});
const V = (length: number, marked: boolean = false): a.OrthogonalOuterSummand => ({
  kind: 'cyclic',
  length,
  form: marked ? 'nonsplit' : 'split',
});
const W = (length: number, marked: boolean = false): a.OrthogonalOuterSummand => ({
  kind: 'paired',
  length,
  form: marked ? 'nonsplit' : 'split',
});

// The two formulas are independently proved by rational parabolic descent
// and by the principal disconnected comparison. No production kernel is an oracle.
it('exposes the raw rank-four positive three-cycle value', () => {
  const data = a.evenOrthogonalOuterSpringerData(group(4));
  const expected = a.q.pow(2).sub(1).pow(2);
  expect(data.greenValue([[3], []], sum([V(4), W(1), W(1)])).equals(expected)).toBe(true);
  expect(data.greenValue([[3], []], sum([W(1, true), V(4), W(1, true)])).equals(expected)).toBe(
    true,
  );
});

it('orders the two rank-five negative four-cycle values over every even field', () => {
  const data = a.evenOrthogonalOuterSpringerData(group(5));
  const factor = a.q.pow(2).sub(1).mul(a.q.pow(4).sub(1));
  for (const [marked, phase, atTwo] of [
    [false, -1, -315],
    [true, 1, 405],
  ] as const) {
    const parameter = sum([V(4, marked), W(1, marked), W(1), W(1)]);
    const expected = factor.mul(a.q.pow(3).mul(phase).add(1));
    const raw = data.greenValue([[], [4]], parameter);
    expect(raw.equals(expected)).toBe(true);
    expect(raw.evaluate(2).equals(atTwo)).toBe(true);
    for (const [cycle, twist] of [
      [-1, 1],
      [1, -1],
    ] as const) {
      for (const extension of [1, -1] as const) {
        const row = {
          characteristic: 2,
          factors: [{ degree: 4, sign: cycle, partition: [1], character: 'xi' }],
          residual: { rank: 1, form: cycle === 1 ? 'split' : 'nonsplit', characterIndex: 0 },
        } as const;
        const ordinary = a.evenOrthogonalOuterCharacterExpression(
          data.group,
          row,
          parameter,
          extension,
        );
        expect(ordinary.terms).toHaveLength(1);
        expect(ordinary.terms[0].theta.argument).toEqual([{ kind: 'constant', value: 1 }]);
        expect(ordinary.terms[0].coefficient.equals(expected.mul(twist * extension))).toBe(true);
        expect(
          ordinary
            .specialize({ fieldSize: 2, eigenvalues: {}, character: [1] })
            .value.equals(atTwo * twist * extension),
        ).toBe(true);
      }
    }
  }
});

it('checks both epsilon choices and complete paired-block formulas in rank six', () => {
  const data = a.evenOrthogonalOuterSpringerData(group(6));
  const paired = sum([V(8), W(2)]);
  const separate = sum([V(8), V(2), V(2)]);
  expect(data.greenValue([[5], []], paired).equals(a.q.pow(2).neg().add(1))).toBe(true);
  expect(data.greenValue([[5], []], separate).equals(1)).toBe(true);
  // The all-negative singleton specialization of the paired-column proof.
  expect(
    data
      .greenValue([[], [1, 1, 1, 1, 1]], paired)
      .equals(new a.LaurentPolynomial([1, -5, 19, -15])),
  ).toBe(true);
});

it('validates torus rank and rational labels before computing the principal block', () => {
  const data = a.evenOrthogonalOuterSpringerData(group(5));
  const p = sum([V(4), W(1), W(1), W(1)]);
  for (const torus of [
    [[3], []],
    [[4.5], []],
    [[0, 4], []],
    [[-4], []],
    [[Number.NaN], []],
  ] as const) {
    expect(() => data.greenValue(torus, p)).toThrow(/torus/i);
  }
  expect(() => data.greenValue([[4], []], sum([V(4, true), W(1), W(1), W(1)]))).toThrow(/Witt/);
  expect(() => data.greenValue([[4], []], sum([V(6), V(4)]))).toThrow(/Dickson/);
  expect(() => data.greenValue([[4], []], p, 1)).toThrow(/maximumTerms/);
  expect(() => data.greenValue([[4], []], p, 0)).toThrow(/maximumTerms/);
  const one = a.symbolicConstant(1);
  expect(() =>
    data.greenValue([[4], []], {
      ...p,
      cycles: [{ length: 1, sign: 1, element: one, multiplicity: 1 }],
    }),
  ).toThrow(/unipotent/);
});

it('starts in rank two and treats cyclic values independently of the field size', () => {
  const data = a.evenOrthogonalOuterSpringerData(group(2));
  const p = { kind: 'even-field', cycles: [], fixed: 'regular' } as const;
  expect(data.greenValue([[1], []], p).equals(1)).toBe(true);
  expect(data.greenValue([[], [1]], p).equals(1)).toBe(true);
  expect(() => data.greenValue([[], []], p)).toThrow(/torus/);
});

it('evaluates a non-flag ordinary row on a marked four-chain', () => {
  const G = group(5);
  const cusp = a.unipotentCharacters(G).characters.findIndex((c) => c.name === 'D4:2');
  expect(cusp).toBeGreaterThanOrEqual(0);
  const row = {
    characteristic: 2,
    factors: [],
    residual: { rank: 5, characterIndex: cusp },
  } as const;
  const value = a.evenOrthogonalOuterCharacterExpression(G, row, sum([V(4), W(1), W(1), W(1)]), 1);
  // A = (0124 | ∅), with four height-one weights +,−,+,− over two.
  const twice = a.q.pow(2).mul(a.q.sub(1)).mul(a.q.pow(3).neg().add(1));
  expect(new a.RationalLaurentPolynomial(twice, 2).equals(value.terms[0].coefficient)).toBe(true);
});

it('keeps both reciprocal arguments when a mixed class returns to a split fixed primary', () => {
  const G = group(6),
    x = a.symbolicElement('x', { fieldDegree: 1 });
  const row = {
    characteristic: 2,
    factors: [
      { degree: 1, sign: 1, partition: [1], character: 'xi' },
      { degree: 4, sign: -1, partition: [1], character: 'eta' },
    ],
    residual: { rank: 1, form: 'nonsplit', characterIndex: 0 },
  } as const;
  const parameter = {
    ...sum([V(4), W(1), W(1), W(1)]),
    cycles: [{ length: 1, sign: 1, element: x, multiplicity: 1 }],
  } as const;
  const expected = a.q.pow(3).neg().add(1).mul(a.q.pow(2).sub(1)).mul(a.q.pow(4).sub(1));
  const f = a.evenOrthogonalOuterCharacterExpression(G, row, parameter, 1);
  expect(f.terms).toHaveLength(2);
  expect(f.terms.map((t) => t.theta.argument)).toEqual([
    [x.expression, { kind: 'constant', value: 1 }],
    [
      { kind: 'power', value: x.expression, exponent: -1 },
      { kind: 'constant', value: 1 },
    ],
  ]);
  for (const term of f.terms) {
    expect(term.coefficient.equals(expected)).toBe(true);
  }
  expect(f.conditions).toContainEqual({ kind: 'characteristic-is', prime: 2 });
});
