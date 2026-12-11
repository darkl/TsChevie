import { expect, it } from 'vitest';
import * as api from '../src/index.js';
import { mixedCycleFixtures } from './fixtures/deligne-lusztig-mixed-cycles.ts';
import { repeatedTorusWord } from './fixtures/deligne-lusztig-repeated-cycles.ts';
import {
  mixedCycleParameter,
  verifyMixedCycleCase,
  verifyMixedCycleRankTwo,
  verifyMixedGreenOracleSources,
} from './fixtures/verify-deligne-lusztig-mixed-cycles.ts';

for (const form of ['sp', 'csp'] as const) {
  for (const fixture of mixedCycleFixtures) {
    it(`${form}: ${fixture.name} preserves exact Green factors and each theta point`, () => {
      verifyMixedCycleCase(api, fixture, form);
    });
  }
}

it('retains the pinned Julia row/column normalization in every compact fixture', () => {
  expect(verifyMixedGreenOracleSources(api)).toBe(32);
});

it('agrees with the existing regular-unipotent C2 chart in both return twists', () => {
  expect(verifyMixedCycleRankTwo(api)).toBe(8);
});

for (const sign of [1, -1] as const) {
  for (const length of [1, 2]) {
    it(`merges Jordan blocks across reciprocal/Frobenius representatives: ${sign}, ${length}`, () => {
      const fixture = mixedCycleFixtures.find(
        (c) =>
          c.cycles.length === 1 &&
          c.cycles[0].sign === sign &&
          c.cycles[0].length === length &&
          c.cycles[0].multiplicity === 3 &&
          c.cycles[0].unipotentPartition?.join(',') === '2,1',
      );
      expect(fixture).toBeDefined();
      if (fixture === undefined) {
        throw new Error('Missing exact mixed-cycle fixture');
      }
      const parameter = mixedCycleParameter(api, fixture, false);
      const group = api.rootdatum('sp', 6 * length);
      const word = repeatedTorusWord(fixture.torus);
      const current = api.deligneLusztigExpression(group, word, parameter);
      const block = parameter.cycles[0];
      let other = api.symbolicFrobenius(block.element);
      if (length === 1) {
        other = {
          ...block.element,
          expression: { kind: 'power', value: block.element.expression, exponent: -1 },
        };
      }
      const split = {
        ...parameter,
        cycles: [
          { ...block, multiplicity: 2, unipotentPartition: [2] },
          { length: block.length, sign: block.sign, element: other, multiplicity: 1 },
        ],
      };
      const result = api.deligneLusztigExpression(group, word, split);
      expect(result.terms).toEqual(current.terms);
      expect(result.conditions).toEqual(current.conditions);
      expect(result.parameter).toMatchObject({
        cycles: [{ multiplicity: 3, unipotentPartition: [2, 1] }],
      });
    });
  }
}

it('validates Jordan partitions before matching even an empty torus intersection', () => {
  const fixture = mixedCycleFixtures[0];
  const parameter = mixedCycleParameter(api, fixture, false);
  const block = parameter.cycles[0];
  for (const unipotentPartition of [
    [],
    Array<number>(2),
    [0, 2],
    [-1, 3],
    [1.5, 0.5],
    [NaN],
    [1],
    [3],
  ]) {
    expect(() =>
      api.deligneLusztigExpression(api.rootdatum('sp', 4), [0, 1], {
        ...parameter,
        cycles: [{ ...block, unipotentPartition }],
      }),
    ).toThrow(/partition/);
  }
});

it('snapshots unordered Jordan parts and preserves separate class-existence guards', () => {
  const a = api.symbolicElement('a', { fieldDegree: 1 });
  const partition = [1, 2];
  const group = api.rootdatum('sp', 6);
  const parameter: api.SymplecticSemisimpleCycleParameter = {
    kind: 'symplectic',
    stratum: 'semisimple-cycles',
    cycles: [{ length: 1, sign: 1, element: a, multiplicity: 3, unipotentPartition: partition }],
  };
  const expression = api.deligneLusztigExpression(group, [], parameter);
  expect(expression.parameter).toMatchObject({ cycles: [{ unipotentPartition: [2, 1] }] });
  partition.splice(0, 2, 3);
  expect(expression.parameter).toMatchObject({ cycles: [{ unipotentPartition: [2, 1] }] });
  if (expression.parameter.stratum !== 'semisimple-cycles') {
    throw new Error('Expected repeated-cycle metadata');
  }
  expect(Object.isFrozen(expression.parameter.cycles[0].unipotentPartition)).toBe(true);
  expect(expression.terms[0].coefficient.toJSON()).toEqual(
    new api.LaurentPolynomial([1, 2]).toJSON(),
  );
  expect(
    expression
      .specialize({
        fieldSize: 5,
        eigenvalues: { a: new api.Rational(1, 4) },
        character: [0, 0, 0],
      })
      .value.equals(88),
  ).toBe(true);
  expect(
    expression
      .specialize({
        fieldSize: 5,
        eigenvalues: { a: new api.Rational(1, 4) },
        character: [1, 0, 0],
      })
      .value.equals(0),
  ).toBe(true);
  const empty = api.deligneLusztigExpression(group, [0], parameter);
  expect(empty.terms).toHaveLength(0);
  expect(() =>
    empty.specialize({ fieldSize: 5, eigenvalues: { a: 0 }, character: [0, 0, 0] }),
  ).toThrow(RangeError);
});

it('retains the unitary return twist when the extension degree is even', () => {
  const fixture = mixedCycleFixtures.find(
    (c) => c.cycles[0].sign === -1 && c.cycles[0].length === 2 && c.torus.length === 3,
  );
  if (fixture === undefined) {
    throw new Error('Missing unitary q-squared fixture');
  }
  const expression = verifyMixedCycleCase(api, fixture, 'sp');
  expect(expression.terms).toHaveLength(64);
  expect(expression.terms[0].coefficient.toJSON()).toEqual(
    new api.LaurentPolynomial([1, 0, -2]).toJSON(),
  );
  expect(
    expression
      .specialize({
        fieldSize: 2,
        eigenvalues: { a: new api.Rational(1, 5) },
        character: [0, 0, 0],
      })
      .value.equals(-448),
  ).toBe(true);
});
