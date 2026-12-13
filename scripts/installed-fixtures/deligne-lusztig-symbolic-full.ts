import * as api from 'tschevie';
import { verifySymbolicGL2Fixtures } from '../../test/fixtures/verify-deligne-lusztig-symbolic.ts';

console.log(
  `Installed q-free symbolic Deligne-Lusztig formulas passed: ${JSON.stringify(verifySymbolicGL2Fixtures(api))}`,
);

import { cyclicTorusCharacterParameters } from 'tschevie/unipotent';
import assert from 'node:assert/strict';
import {
  verifyTorusCharacterSelection,
  verifyTorusCharacterCoordinates,
  verifyTorusCharacterSpecialization,
} from '../../test/fixtures/verify-torus-character-selection.ts';

assert.equal(api.cyclicTorusCharacterParameters, cyclicTorusCharacterParameters);
for (const degree of [2, 3]) {
  verifyTorusCharacterSelection(api, degree);
}
verifyTorusCharacterCoordinates(api);
verifyTorusCharacterSpecialization(api);
console.log('Installed typed torus/character selection and exact term inspection passed');

import {
  verifyCongruenceSpecialization,
  verifyCharacteristicSpecialization,
  verifyExistingZeroValue,
} from '../../test/fixtures/verify-symbolic-field-conditions.ts';

for (const unitary of [false, true]) {
  verifyCongruenceSpecialization(api, unitary);
}
verifyCharacteristicSpecialization(api);
verifyExistingZeroValue(api);
console.log(
  'Installed symbolic congruences, characteristic branches and zero-value distinctions passed',
);

import { simpsonFrameSU3Rows } from '../../test/fixtures/SimpsonFrameSU3.ts';
import { verifySU3PublishedRow } from '../../test/fixtures/verify-su3-published.ts';

for (const row of simpsonFrameSU3Rows) {
  verifySU3PublishedRow(api, row);
}
console.log('Installed symbolic SU3 Simpson-Frame C4, C5 and C7 comparisons passed');
