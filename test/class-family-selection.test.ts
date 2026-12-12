import { expect, it } from 'vitest';
import { checkClassFamilySelection } from './browser-smoke.ts';

it('selects PGL and PGU families before q and keeps availability separate from zero values', () => {
  expect(checkClassFamilySelection()).toEqual([
    'PGL q-free class availability and zero values',
    'PGU q-free class availability and zero values',
    'q-free linear/unitary divisibility conditions',
  ]);
});
