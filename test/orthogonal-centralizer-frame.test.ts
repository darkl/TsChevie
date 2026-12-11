import { expect, it } from 'vitest';
import * as api from '../src/index.js';
import { familyRationalClassPermutation } from '../src/unipotent/green/ClassProviders.js';
import { finiteField } from '../src/unipotent/FiniteField.js';
import {
  orthogonalD4FrameInput,
  verifyOrthogonalD4FrameContributions,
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
