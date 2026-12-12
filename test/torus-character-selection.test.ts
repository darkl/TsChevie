import { it } from 'vitest';
import * as api from '../src/index.js';
import {
  verifyTorusCharacterSelection,
  verifyTorusCharacterCoordinates,
  verifyTorusCharacterSpecialization,
} from './fixtures/verify-torus-character-selection.ts';

for (const degree of [2, 3]) {
  it(
    'selects a q-free GL' + 3 * degree + ' torus and inspects typed transported theta terms',
    () => {
      verifyTorusCharacterSelection(api, degree);
    },
  );
}

it('labels each independent cyclic character parameter in the theta-coordinate order', () => {
  verifyTorusCharacterCoordinates(api);
});

it('specializes a selected residue with its exact period only after choosing the field', () => {
  verifyTorusCharacterSpecialization(api);
});
