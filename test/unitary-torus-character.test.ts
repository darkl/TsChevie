import { expect, it } from 'vitest';
import { integerInverse, multiply, transpose } from '../src/algebra/Matrix.js';
import * as api from '../src/index.js';
import {
  verifyMixedUnitaryCharacterParameters,
  verifyUnitaryCharacterBoundaries,
  verifyUnitaryCharacterSpecialization,
  verifyUnitaryCharacterScope,
} from './fixtures/verify-unitary-torus-character.ts';

for (const swapped of [false, true]) {
  it(
    'keeps mixed unitary moduli and inverse Frobenius nodes in chart order, swapped=' + swapped,
    () => {
      verifyMixedUnitaryCharacterParameters(api, swapped);
    },
  );
  it(
    'specializes the unitary character residues with their exact periods, swapped=' + swapped,
    () => {
      verifyUnitaryCharacterSpecialization(api, swapped);
    },
  );
}
it('covers U1, even U2 and the higher-rank U8 allocation chart', () => {
  verifyUnitaryCharacterBoundaries(api);
});
it('preserves the rejection of coupled determinant-kernel character charts', () => {
  verifyUnitaryCharacterScope(api);
});

it('retains signed return moduli after an integral change of the unitary root frame', () => {
  const original = api.rootdatum('u', 5);
  const change = [
    [1, 2, 0, 0, 0],
    [0, 1, 0, 0, 0],
    [0, 0, 1, 0, -3],
    [0, 0, 0, 1, 0],
    [0, 0, 0, 0, 1],
  ];
  const inverse = integerInverse(change);
  const group = new api.RootDatum(
    multiply(original.W.simpleroots, change),
    multiply(original.W.simplecoroots, transpose(inverse)),
  );
  const moved = api.spets(group, multiply(multiply(inverse, original.F), change));
  const profile = {
    primary: [
      { degree: 2, partition: [1] },
      { degree: 3, partition: [1] },
    ],
  };
  const native = api.unitaryClassTypes(original).expression([1], profile);
  const transported = api.unitaryClassTypes(moved).expression([1], profile);
  const expected = api.cyclicTorusCharacterParameters(native, ['r', 's']);
  const actual = api.cyclicTorusCharacterParameters(transported, ['r', 's']);
  expect(transported.group).toBe(group);
  expect(transported.torus.inputF).toEqual(
    multiply(multiply(inverse, native.torus.inputF), change),
  );
  expect(transported.coordinateWeights).toEqual(multiply(native.coordinateWeights, change));
  expect(actual).toEqual(expected);
  expect(transported.terms.map((term) => term.theta.argument)).toEqual(
    native.terms.map((term) => term.theta.argument),
  );
});
