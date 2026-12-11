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
          { ...block, element: other, multiplicity: 1, unipotentPartition: undefined },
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
  for (const unipotentPartition of [[], [0, 2], [-1, 3], [1.5, 0.5], [NaN], [1], [3]]) {
    expect(() =>
      api.deligneLusztigExpression(api.rootdatum('sp', 4), [0, 1], {
        ...parameter,
        cycles: [{ ...block, unipotentPartition }],
      }),
    ).toThrow(/partition/);
  }
});
