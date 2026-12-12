import { expect, it } from 'vitest';
import { checkClassFamilySelection } from './browser/ClassSelection.ts';
import { checkSymbolicFieldBranches } from './browser/FieldConditions.ts';
import { checkCharacterWorkflow } from './browser/CharacterWorkflow.ts';

it('selects PGL and PGU families before q and keeps availability separate from zero values', () => {
  expect(checkClassFamilySelection()).toEqual([
    'PGL q-free class availability and zero values',
    'PGU q-free class availability and zero values',
    'q-free linear/unitary divisibility conditions',
  ]);
});

it('checks characteristic selection and theta cancellation in the browser acceptance cases', () => {
  expect(checkSymbolicFieldBranches()).toEqual([
    'typed characteristic guards and exact Green branches',
    'theta cancellation on an existing class with nonempty terms',
  ]);
});

it('follows the guide from class and torus selection to typed formula inspection', () => {
  expect(checkCharacterWorkflow()).toEqual([
    'class and torus selection through typed formula inspection',
  ]);
});
