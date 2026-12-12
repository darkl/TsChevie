import { expect, it } from 'vitest';
import * as api from '../src/index.js';
import { integerInverse, multiply, transpose } from '../src/algebra/Matrix.js';
import {
  similitudeCharacterFormula,
  verifyNegativeSimilitudeCharacters,
  verifyMixedSimilitudeCharacters,
  verifyFiniteSimilitudeCharacters,
  verifyFiniteCharacterAgreement,
} from './fixtures/verify-similitude-torus-character.ts';

it('retains the negative-cycle multiplier relation and its exact character value', () => {
  verifyNegativeSimilitudeCharacters(api);
});

it('couples all negative cycles to one multiplier and preserves formal arguments', () => {
  verifyMixedSimilitudeCharacters(api);
});

for (const kind of ['negative', 'mixed', 'double'] as const) {
  for (const q of [2, 3, 5]) {
    it('matches every finite torus character: ' + kind + ', q=' + q, () => {
      verifyFiniteSimilitudeCharacters(api, kind, q);
    });
  }
}

it('retains the caller lattice after an integral similitude-frame change', () => {
  const original = similitudeCharacterFormula(api, 'mixed');
  const change = [
    [1, 2, 0, 0],
    [0, 1, -3, 0],
    [0, 0, 1, 2],
    [0, 0, 0, 1],
  ];
  const inverse = integerInverse(change);
  const moved = new api.RootDatum(
    multiply(original.group.simpleroots, change),
    multiply(original.group.simplecoroots, transpose(inverse)),
  );
  const formula = api.deligneLusztigExpression(moved, original.torus.twistWord, original.parameter);
  const native = api.torusCharacterPresentation(original);
  const transported = api.torusCharacterPresentation(formula);
  expect(transported.generators.map((g) => g.weight)).toEqual(
    multiply(
      native.generators.map((g) => g.weight),
      change,
    ),
  );
  expect(transported.relations).toEqual(native.relations);
  expect(transported.argumentWeights).toEqual(native.argumentWeights);
  expect(formula.terms).toEqual(original.terms);
  verifyFiniteCharacterAgreement(formula, transported, 3, api);
});

it('validates names, field sizes and integral character tuples', () => {
  const formula = similitudeCharacterFormula(api, 'negative');
  expect(() => api.torusCharacterPresentation(formula, ['r'])).toThrow(RangeError);
  expect(() => api.torusCharacterPresentation(formula, ['r', 'r'])).toThrow(RangeError);
  expect(() => api.torusCharacterPresentation(formula, ['bad-name', 'm'])).toThrow(RangeError);
  const presentation = api.torusCharacterPresentation(formula);
  expect(() => presentation.specialize(1)).toThrow(RangeError);
  const finite = presentation.specialize(3);
  expect(() => finite.argumentExponents([1n])).toThrow(RangeError);
  expect(() => finite.ambientCharacter([1n, 0.5])).toThrow(RangeError);
});
