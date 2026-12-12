import { expect, it, vi } from 'vitest';
import * as api from '../src/index.js';
import * as field from '../src/unipotent/FiniteField.js';
import {
  verifyFormalCongruenceWorkflow,
  verifyCongruenceSpecialization,
  verifyFormalCharacteristicBranches,
  verifyCharacteristicSpecialization,
  verifyExistingZeroValue,
} from './fixtures/verify-symbolic-field-conditions.ts';
import { scalarSymbolicCases } from './fixtures/verify-deligne-lusztig-scalar.ts';

for (const unitary of [false, true]) {
  it('exposes typed congruence conditions before selecting q, unitary=' + unitary, () => {
    verifyFormalCongruenceWorkflow(api, unitary);
  });
  it('separates congruence nonexistence from a valid zero torus sum, unitary=' + unitary, () => {
    verifyCongruenceSpecialization(api, unitary);
  });
}

it('constructs and inspects the q-dependent conditions without choosing a finite field', () => {
  const spy = vi.spyOn(field, 'finiteField').mockImplementation(() => {
    throw new Error('A numerical field was chosen');
  });
  try {
    verifyFormalCongruenceWorkflow(api, false);
    verifyFormalCongruenceWorkflow(api, true);
    verifyFormalCharacteristicBranches(api);
  } finally {
    spy.mockRestore();
  }
});

it('retains exact characteristic branches from the committed Julia Green fixtures', () => {
  const inputs = scalarSymbolicCases().filter((c) => c.form === 'sp');
  expect(inputs.find((c) => c.characteristic === 0 && c.label === '22(11)')?.coefficient).toEqual([
    [0, ['1']],
    [2, ['1']],
  ]);
  expect(inputs.find((c) => c.characteristic === 2 && c.label === '(22)')?.coefficient).toEqual([
    [0, ['1']],
    [4, ['1']],
  ]);
  verifyFormalCharacteristicBranches(api);
  verifyCharacteristicSpecialization(api);
});

it('keeps cancellation of a nonempty formula separate from class nonexistence', () => {
  verifyExistingZeroValue(api);
});
