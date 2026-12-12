import { expect, it } from 'vitest';
import * as api from '../src/index.js';
import { finiteField } from '../src/unipotent/FiniteField.js';
import { familyOrdinaryGreenRow } from '../src/unipotent/green/ClassProviders.js';
import { evenVectorDatum } from './fixtures/verify-even-orthogonal-jordan.ts';
import {
  firstFour,
  secondFour,
  verifyEvenMarkedFormulas,
  verifyEvenNonsplitFormulas,
  verifyEvenPrimaryOrientation,
  verifyEvenSimultaneousFormulas,
} from './fixtures/verify-even-orthogonal-formulas.ts';

// At s=I a scalar block has one matching point. Compare the entire
// ordinary part of the existing oracle-checked Green table, including
// the two D-fork classes and the coupled A1 x A1 axes.
for (const split of [true, false]) {
  for (const rank of [2, 4]) {
    it('recovers each ordinary SO Green row at identity, rank ' + rank + ' split=' + split, () => {
      const G = evenVectorDatum(api, rank, split);
      const classes = api.unipotentClasses(G, 0);
      const catalog = api.evenOrthogonalClassTypes(G, { scope: 'all' });
      const table = api.greenTable(classes);
      const rows = new Set<number>();
      for (const torus of api.twistings(G, [])) {
        const word = torus.twistWord;
        const row = familyOrdinaryGreenRow(classes, word, finiteField(3, 3));
        rows.add(row);
        for (const [i, unipotentLabel] of table.columnNames.entries()) {
          const formula = catalog.expression(word, {
            primary: [],
            plusOne: { rank, form: catalog.form, unipotentLabel },
          });
          expect(formula.terms).toHaveLength(1);
          const [point] = formula.terms;
          expect(point.theta.argument.every((v) => v.kind === 'constant' && v.value === 1)).toBe(
            true,
          );
          expect(point.coefficient.toJSON(), table.rowNames[row] + ' on ' + unipotentLabel).toEqual(
            table.scalar[row][i].toJSON(),
          );
        }
      }
      expect(rows.size).toBe(classes.springerSeries[0].localSystems.length);
    });
  }

  it('agrees on all regular SO6 labels and tori, split=' + split, () => {
    const G = evenVectorDatum(api, 3, split);
    const catalog = api.evenOrthogonalClassTypes(G, { scope: 'semisimple' });
    const tori = api.twistings(G, []);
    for (const record of api.evenOrthogonalClassTypes(G).classTypes) {
      const { primary, plusOne, minusOne, orientation } = record.profile;
      const planes: {
        plusOne?: api.EvenOrthogonalJordanBlock;
        minusOne?: api.EvenOrthogonalJordanBlock;
      } = {};
      if (plusOne !== 'absent') {
        planes.plusOne = { rank: 1, form: plusOne };
      }
      if (minusOne !== 'absent') {
        planes.minusOne = { rank: 1, form: minusOne };
      }
      const profile: api.EvenOrthogonalJordanProfile = {
        orientation,
        primary: primary.map((block) => ({ ...block, partition: [1] })),
        ...planes,
      };
      for (const torus of tori) {
        const expected = api.deligneLusztigExpression(G, torus.twistWord, record.parameter);
        const actual = catalog.expression(torus.twistWord, profile);
        expect(actual.terms).toEqual(expected.terms);
      }
    }
  });
}

it('computes two simultaneous products on both split SO8 torus embeddings', () => {
  verifyEvenSimultaneousFormulas(api);
});

it('agrees with the embedded SO8(3) transports on both orientations and D fork words', () => {
  const group = api.rootdatum('so', 8);
  const catalog = api.evenOrthogonalClassTypes(group, { scope: 'all' });
  const half = new api.Rational(1, 2);
  const splitting = api.rationalSemisimpleClasses(group, api.ss(group, [half, half, 0, 0]), 3);
  const mixed = api.mixedClasses(splitting, 0);

  // The embedded −1 space has its sum root first and the +1 space
  // its difference root first. The second pair of labels is reversed
  // relative to the two native SO4 frames used by the catalog.
  for (const [plusOne, name] of [
    [firstFour, '11,2,2,11'],
    [secondFour, '11,2,11,2'],
  ] as const) {
    const orbit = mixed.classes.find((c) => c.members.some((row) => row.name === name));
    expect(orbit).toBeDefined();
    for (const word of [
      [1, 3],
      [0, 3],
    ]) {
      const formula = catalog.expression(word, { primary: [], plusOne, minusOne: firstFour });
      for (const weight of [0, 1]) {
        const expected = api.deligneLusztigMixedValue(mixed, formula.torus, orbit!, {
          character: [weight, 0, 0, 0],
        });
        const actual = formula.specialize({
          fieldSize: 3,
          eigenvalues: {},
          character: [weight, 0],
        });
        expect(actual.value.equals(expected.value)).toBe(true);
      }
    }
  }
});

it('couples the reciprocal phase to the fixed-space Green column in both SO6 forms', () => {
  verifyEvenMarkedFormulas(api);
});

it('distinguishes the SO8− rational labels, empty tori and impossible classes', () => {
  verifyEvenNonsplitFormulas(api);
});

it('separates the mixed SO10− orientations by the last theta argument without ±1 spaces', () => {
  verifyEvenPrimaryOrientation(api);
});

it('checks direct parameters against the normalized orientation, scope and emitted point budget', () => {
  const group = api.rootdatum('so', 8);
  const catalog = api.evenOrthogonalClassTypes(group, { scope: 'all' });
  const pair = { primary: [], plusOne: firstFour, minusOne: firstFour };
  const parameter = catalog.classInfo(pair).parameter;
  const direct = api.deligneLusztigExpression(group, [1, 3], parameter);
  const flipped = api.deligneLusztigExpression(group, [1, 3], {
    ...parameter,
    plusOne: secondFour,
    minusOne: secondFour,
  });
  expect(flipped.terms).toEqual(direct.terms);
  expect(flipped.parameter).toEqual(parameter);
  expect(() =>
    api.deligneLusztigExpression(group, [1, 3], { ...parameter, plusOne: secondFour }),
  ).toThrow(/orientation/);
  expect(() => catalog.expression([1, 3], pair, 1)).toThrow(/maximumTerms/);
  const semi = api.evenOrthogonalClassTypes(group, { scope: 'semisimple' });
  expect(() => semi.expression([1, 3], pair)).toThrow(/identity/);
  const fixed = { rank: 2, form: 'split' } as const;
  const formula = semi.expression([1, 3], { primary: [], plusOne: fixed, minusOne: fixed });
  expect(formula.terms).toHaveLength(2);
  for (const term of formula.terms) {
    expect(term.coefficient.equals(new api.LaurentPolynomial([2, 0, -4, 0, 2]))).toBe(true);
  }
  expect(formula.classInfo.componentStabilizerOrder).toBe(2n);
});

it('handles the two D2 words on a repeated norm-one pair without a ±1 block', () => {
  const G = api.rootdatum('so', 4);
  const catalog = api.evenOrthogonalClassTypes(G, { scope: 'all' });
  // On a positive two-cycle x^q = 1/x puts one reciprocal in the
  // half-spectrum. The other fork word supplies another inversion.
  for (const [root, orientation] of (['even', 'odd'] as const).entries()) {
    for (const [partition, coefficients, valueAtThree] of [
      [[1, 1], [1, 1], 8],
      [[2], [1], 2],
    ] as const) {
      const profile = { primary: [{ degree: 1, sign: -1, partition }], orientation } as const;
      const hit = catalog.expression([root], profile, 2);
      const miss = catalog.expression([1 - root], profile, 1);
      expect(hit.terms).toHaveLength(2);
      expect(miss.terms).toHaveLength(0);
      expect(miss.classExists(3)).toBe(true);
      for (const term of hit.terms) {
        expect(term.coefficient.equals(new api.LaurentPolynomial(coefficients))).toBe(true);
      }
      const options = { fieldSize: 3, eigenvalues: { x1: new api.Rational(1, 4) } };
      expect(hit.specialize(options).value.equals(valueAtThree)).toBe(true);
      expect(miss.specialize(options).value.equals(0)).toBe(true);
    }
  }
});

it('keeps conditions independent of torus membership and of character cancellation', () => {
  const catalog = api.evenOrthogonalClassTypes(api.rootdatum('so', 6), { scope: 'all' });
  const profile = {
    primary: [{ degree: 1, sign: 1, partition: [1] }],
    plusOne: firstFour,
  } as const;
  const formula = catalog.expression([2], profile);
  expect(formula.classExists(3)).toBe(false);
  expect(formula.classExists(5)).toBe(true);
  expect(() => formula.classExists(4)).toThrow(/odd/);
  expect(() =>
    formula.specialize({ fieldSize: 3, eigenvalues: { x1: new api.Rational(1, 2) } }),
  ).toThrow(/regularity/);
  expect(
    formula
      .specialize({ fieldSize: 5, eigenvalues: { x1: new api.Rational(1, 4) } })
      .value.equals(2),
  ).toBe(true);
});

it('filters formal points by orientation before applying the term bound', () => {
  const catalog = api.evenOrthogonalClassTypes(api.rootdatum('so-', 6), { scope: 'all' });
  const x = { kind: 'eigenvalue', name: 'x1', degree: 2 } as const;
  const y = { kind: 'power', value: x, exponent: -1 } as const;
  for (const [position, orientation] of (['even', 'odd'] as const).entries()) {
    const formula = catalog.expression(
      [2],
      { primary: [{ degree: 1, sign: -1, partition: [3] }], orientation },
      2,
    );
    // The positive return of length two consumes x and its reciprocal.
    // The singleton must therefore be inverted for the even orientation.
    const singleton = [y, x][position];
    expect(formula.terms.map((term) => term.theta.argument)).toEqual([
      [singleton, x],
      [singleton, y],
    ]);
    expect(formula.terms.every((term) => term.coefficient.equals(1))).toBe(true);
  }
});
