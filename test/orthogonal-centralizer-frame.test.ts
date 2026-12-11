import { expect, it, vi } from 'vitest';
import * as api from '../src/index.js';
import { identity, integerInverse, multiply, transpose } from '../src/algebra/Matrix.js';
import * as kernel from '../src/unipotent/green/GreenKernel.js';
import { readFixture } from './fixtures/FixtureIO.ts';
import {
  bipartitions,
  evenSignedParameters,
} from '../src/unipotent/classical/characters/ClassicalSymbols.js';
import {
  evenSignedClassWord,
  evenSignedImageWord,
} from '../src/unipotent/type-d/EvenSignedWords.js';
import {
  familyOrdinaryGreenRow,
  familyRationalClassPermutation,
} from '../src/unipotent/green/ClassProviders.js';
import { finiteField } from '../src/unipotent/FiniteField.js';
import {
  orthogonalD4FrameInput,
  verifyOrthogonalD4FrameContributions,
  verifyOrthogonalD4FrameTables,
} from './fixtures/verify-orthogonal-centralizer-frame.ts';

for (const q of [3, 5]) {
  it(`SO9 F${q}: independent symbolic signed degrees before mixed-label fusion`, () => {
    expect(verifyOrthogonalD4FrameContributions(api, q, false)).toBe(2);
  });
  it(`SO9 F${q}: exact degree coefficients through the owned mixed-label provider`, () => {
    expect(verifyOrthogonalD4FrameContributions(api, q, true)).toBe(2);
  });
}

it('transports the natural orthogonal action while retaining canonical half-spin labels and indices', () => {
  const { splitting } = orthogonalD4FrameInput(api, 3);
  const split = api.mixedClasses(splitting, 0);
  expect(split.connectedClasses).toHaveLength(18);
  // Weighted diagrams in this D4 frame send the natural (2^4) and (4^2)
  // very-even pairs to these supports. Other rational labels are fixed.
  // Gonshaw–Liebeck–O'Brien, Proposition 2.4(i), https://www.math.auckland.ac.nz/~obrien/research/unipotent.pdf.
  expect(
    split.classes
      .filter((cl) => cl.members.length === 2)
      .map((cl) => cl.members.map((row) => row.name)),
  ).toEqual([
    ['311111', '2222+'],
    ['5111', '44+'],
  ]);
  expect(
    split.classes
      .filter((cl) => cl.members.some((row) => row.name.startsWith('2222-')))
      .map((cl) => cl.members.map((row) => row.name)),
  ).toEqual([['2222-(1)'], ['2222-(z)']]);
  expect(split.componentActions[1].permutation).toEqual([
    0, 12, 2, 15, 4, 5, 6, 7, 8, 9, 10, 11, 1, 13, 14, 3, 16, 17,
  ]);
  const nonsplit = api.mixedClasses(splitting, 1);
  expect(nonsplit.connectedClasses).toHaveLength(14);
  expect(nonsplit.classes.every((cl) => cl.members.length === 1)).toBe(true);
});

it('uses the same ordinary D Green-row rule at higher rank', () => {
  const group = api.rootdatum('so', 13);
  const splitting = api.rationalSemisimpleClasses(
    group,
    api.ss(
      group,
      Array.from({ length: 6 }, () => new api.Rational(1, 2)),
    ),
    3,
  );
  const mixed = api.mixedClasses(splitting, 0);
  const intersection = api.semisimpleTorusIntersection(
    splitting,
    api.subspets(group, [], [1, 2, 3, 4, 5]),
    0,
  );
  const identity = mixed.connectedClasses.find(
    (cl) => mixed.unipotentClasses.classes[cl.geometricIndex].dimension === 0,
  );
  expect(identity).toBeDefined();
  if (identity === undefined) {
    throw new Error('Missing identity class');
  }
  const formula = api.deligneLusztigContributionExpression(
    intersection,
    mixed.unipotentClasses,
    identity,
    intersection.points.map((point) => ({ point, argument: [api.symbolicConstant(-1)] })),
  );
  let expected = new api.LaurentPolynomial([-1]);
  for (const degree of [2, 4, 6, 8, 10]) {
    const coefficients = Array<number>(degree + 1).fill(0);
    coefficients[0] = -1;
    coefficients[degree] = 1;
    expected = expected.mul(new api.LaurentPolynomial(coefficients));
  }
  expect(formula.contributions).toHaveLength(2);
  expect(formula.contributions.map((term) => term.green.toCanonical(1))).toEqual([
    api.CyclotomicHalfPolynomial.of(expected).toCanonical(1),
    api.CyclotomicHalfPolynomial.of(expected).toCanonical(1),
  ]);
});

it('does not identify a genuine higher-rank half-spin lattice with the natural vector form', () => {
  const classes = api.unipotentClasses(api.rootdatum('halfspin', 12), 3);
  expect(
    familyRationalClassPermutation(
      classes,
      [0, 1, 2, 3, 4, 5],
      finiteField(3, 3),
      api.rootdatum('so', 13),
    ),
  ).toBeUndefined();
});

it('indexes every split and twisted ordinary D class in the stored table order', () => {
  for (const rank of [4, 5]) {
    for (const form of ['so', 'pso', 'spin'] as const) {
      const split = api.rootdatum(form, 2 * rank);
      const classes = api.unipotentClasses(split, 3);
      const frame = split.components[0].indices;
      for (const [index, parameter] of evenSignedParameters(rank).classes.entries()) {
        const word = evenSignedClassWord(parameter).map((root) => frame[root]);
        expect(familyOrdinaryGreenRow(classes, word, finiteField(3, 3))).toBe(index);
      }
      const twist = api.rootdatum(`${form}-`, 2 * rank);
      const twisted = api.unipotentClasses(twist, 3);
      const order = twist.W.components[0].indices;
      const parameters = bipartitions(rank).filter((pair) => pair[1].length % 2 !== 0);
      for (const [index, pair] of parameters.entries()) {
        const image: number[] = [];
        let offset = 0;
        for (const [sign, cycles] of pair.entries()) {
          for (const length of cycles) {
            for (let i = 1; i < length; i++) {
              image.push(offset + i + 1);
            }
            let last = offset + 1;
            if (sign === 1) {
              last = -last;
            }
            image.push(last);
            offset += length;
          }
        }
        const evenImage = image.map((value) => {
          if (Math.abs(value) === 1) {
            return -value;
          }
          return value;
        });
        const word = evenSignedImageWord(evenImage).map((root) => order[root]);
        expect(familyOrdinaryGreenRow(twisted, word, finiteField(3, 3))).toBe(index);
      }
    }
  }
});

it('retains every generalized Green coefficient in the checked canonical class basis', () => {
  const fixture = readFixture(
    'half-spin-values.json',
    new URL('./fixtures/oracles/half-spin-values.json', import.meta.url),
  );
  expect(verifyOrthogonalD4FrameTables(api, fixture)).toBe(520);
});

it('transports reordered paired roots and a sheared ambient lattice without changing coefficients', () => {
  const original = api.rootdatum('so', 9);
  const order = [3, 1, 0, 2];
  const change = identity(4).map((row) => [...row]);
  change[0][1] = 1;
  const inverse = integerInverse(change);
  const group = new api.RootDatum(
    multiply(
      order.map((i) => original.simpleroots[i]),
      change,
    ),
    multiply(
      order.map((i) => original.simplecoroots[i]),
      transpose(inverse),
    ),
  );
  const coordinates = inverse.map((row) =>
    row.reduce((sum, value) => sum.add(new api.Rational(value, 2)), new api.Rational(0)),
  );
  const splitting = api.rationalSemisimpleClasses(group, api.ss(group, coordinates), 3);
  for (const selected of [0, 1]) {
    const mixed = api.mixedClasses(splitting, selected);
    expect(mixed.unipotentClasses.group).toBe(splitting.classes[selected].connectedFrobenius.W);
    expect(mixed.classes).toHaveLength(16 - 2 * selected);
    let word = [1, 2, 3];
    let expected = new api.LaurentPolynomial([1, 0, -1, 0, -1, 0, 0, 0, 1, 0, 1, 0, -1]);
    if (selected === 1) {
      word = [0, 2, 3];
      expected = new api.LaurentPolynomial([1, -1, 0, 1, -1, 0, 0, 0, -1, 1, 0, -1, 1]);
    }
    const intersection = api.semisimpleTorusIntersection(
      splitting,
      api.subspets(
        group,
        [],
        word.map((root) => order.indexOf(root)),
      ),
      selected,
    );
    const expression = api.deligneLusztigContributionExpression(
      intersection,
      mixed.unipotentClasses,
      '11111111',
      intersection.points.map((point) => ({ point, argument: [api.symbolicConstant(-1)] })),
    );
    expect(expression.contributions.map((term) => term.green.toCanonical(1))).toEqual([
      api.CyclotomicHalfPolynomial.of(expected).toCanonical(1),
      api.CyclotomicHalfPolynomial.of(expected).toCanonical(1),
    ]);
  }
});

it('composes the same embedded D action with an independent odd-orthogonal factor', () => {
  const group = api.rootdatum('so', 11);
  const splitting = api.rationalSemisimpleClasses(
    group,
    api.ss(group, [
      new api.Rational(1, 2),
      new api.Rational(1, 2),
      new api.Rational(1, 2),
      new api.Rational(1, 2),
      0,
    ]),
    3,
  );
  const mixed = api.mixedClasses(splitting, 0);
  expect(mixed.connectedClasses).toHaveLength(36);
  expect(mixed.classes).toHaveLength(32);
  const intersection = api.semisimpleTorusIntersection(
    splitting,
    api.subspets(group, [], [1, 2, 3]),
    0,
  );
  const selected = mixed.connectedClasses.find(
    (cl) => mixed.unipotentClasses.classes[cl.geometricIndex].dimension === 0,
  );
  if (selected === undefined) {
    throw new Error('Missing product identity class');
  }
  const formula = api.deligneLusztigContributionExpression(
    intersection,
    mixed.unipotentClasses,
    selected,
    intersection.points.map((point) => ({
      point,
      argument: [api.symbolicConstant(-1), api.symbolicConstant(1)],
    })),
  );
  const expected = new api.LaurentPolynomial([1, 0, -1, 0, -1, 0, 0, 0, 1, 0, 1, 0, -1]).mul(
    new api.LaurentPolynomial([1, 1]),
  );
  expect(formula.contributions.map((term) => term.green.toCanonical(1))).toEqual([
    api.CyclotomicHalfPolynomial.of(expected).toCanonical(1),
    api.CyclotomicHalfPolynomial.of(expected).toCanonical(1),
  ]);
});

it('keeps the embedded class and component transport independent of Green factorization', () => {
  const spy = vi.spyOn(kernel, 'greenFactorization').mockImplementation(() => {
    throw new Error('A Green factor was constructed');
  });
  try {
    const { splitting } = orthogonalD4FrameInput(api, 3);
    expect(api.mixedClasses(splitting, 0).classes).toHaveLength(16);
    expect(api.mixedClasses(splitting, 1).classes).toHaveLength(14);
    expect(spy).not.toHaveBeenCalled();
  } finally {
    spy.mockRestore();
  }
});

it('certifies root-fixed factors only when field metadata has one rational label per support', () => {
  const ambient = api.rootdatum('so', 11);
  expect(
    familyRationalClassPermutation(
      api.unipotentClasses(api.rootdatum('pgl', 2), 3),
      [0],
      finiteField(3, 3),
      ambient,
    ),
  ).toEqual([0, 1]);
  expect(
    familyRationalClassPermutation(
      api.unipotentClasses(api.rootdatum('sl', 2), 3),
      [0],
      finiteField(3, 3),
      ambient,
    ),
  ).toBeUndefined();
});
