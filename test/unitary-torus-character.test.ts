import { it } from 'vitest';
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
