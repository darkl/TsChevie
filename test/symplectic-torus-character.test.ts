import { expect, it } from 'vitest';
import { integerInverse, multiply, transpose } from '../src/algebra/Matrix.js';
import * as api from '../src/index.js';
import {
  verifyMixedSymplecticCharacterParameters,
  verifySymplecticCharacterBoundaries,
  verifySymplecticCharacterSpecialization,
  verifySymplecticCharacterScope,
} from './fixtures/verify-symplectic-torus-character.ts';

for (const swapped of [false, true]) {
  it('keeps mixed Sp signed moduli and ordinary Frobenius phases, swapped=' + swapped, () => {
    verifyMixedSymplecticCharacterParameters(api, swapped);
  });
  it('specializes Sp character residues with their exact periods, swapped=' + swapped, () => {
    verifySymplecticCharacterSpecialization(api, swapped);
  });
}

it('distinguishes opposite signed returns of the same degree and covers Sp2', () => {
  verifySymplecticCharacterBoundaries(api);
});

it('retains the coupling guard for GSp even at multiplier one', () => {
  verifySymplecticCharacterScope(api);
});

it('computes signed returns in the supplied integral Sp root frame', () => {
  const original = api.rootdatum('sp', 6);
  const change = [
    [1, 2, 0],
    [0, 1, -3],
    [0, 0, 1],
  ];
  const inverse = integerInverse(change);
  const group = new api.RootDatum(
    multiply(original.simpleroots, change),
    multiply(original.simplecoroots, transpose(inverse)),
  );
  const parameter: api.SymplecticRegularCycleParameter = {
    kind: 'symplectic',
    stratum: 'regular-cycles',
    cycles: [
      { length: 1, sign: 1, element: api.symbolicElement('a', { fieldDegree: 1 }) },
      {
        length: 2,
        sign: -1,
        element: api.symbolicElement('b', {
          fieldDegree: 4,
          norm: api.symbolicConstant(1),
          normToDegree: 2,
        }),
      },
    ],
  };
  const native = api.deligneLusztigExpression(original, [2, 1, 0, 1], parameter);
  const moved = api.deligneLusztigExpression(group, [2, 1, 0, 1], parameter);
  expect(moved.group).toBe(group);
  expect(moved.torus.inputF).toEqual(multiply(multiply(inverse, native.torus.inputF), change));
  expect(moved.coordinateWeights).toEqual(multiply(native.coordinateWeights, change));
  expect(api.cyclicTorusCharacterParameters(moved)).toEqual(
    api.cyclicTorusCharacterParameters(native),
  );
  expect(moved.terms.map((term) => term.theta.argument)).toEqual(
    native.terms.map((term) => term.theta.argument),
  );
});
