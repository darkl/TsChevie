import * as api from 'tschevie';
import { verifySelfDualValueFixtures } from '../../test/fixtures/verify-deligne-lusztig-self-dual-values.ts';
import { verifySelfDualCycleFixtures } from '../../test/fixtures/verify-deligne-lusztig-self-dual-cycles.ts';
import { verifyMixedCycleFixtures } from '../../test/fixtures/verify-deligne-lusztig-mixed-cycles.ts';
import { verifyRepeatedCycleFixtures } from '../../test/fixtures/verify-deligne-lusztig-repeated-cycles.ts';
import { verifySymplecticSymbolicFixtures } from '../../test/fixtures/verify-deligne-lusztig-symplectic.ts';
import { verifyQuadraticStratumFixtures } from '../../test/fixtures/verify-deligne-lusztig-quadratic-strata.ts';
import { verifyScalarSymbolicFixtures } from '../../test/fixtures/verify-deligne-lusztig-scalar.ts';
import { verifyQuarticSymbolicFixtures } from '../../test/fixtures/verify-deligne-lusztig-quartic.ts';
import { verifyQuarticStratumFixtures } from '../../test/fixtures/verify-deligne-lusztig-quartic-strata.ts';
import { verifyDoubleNegativeFixtures } from '../../test/fixtures/verify-deligne-lusztig-double-negative.ts';
import { verifyFixedNormFixtures } from '../../test/fixtures/verify-deligne-lusztig-fixed-norm.ts';
import { verifySplitPairFixtures } from '../../test/fixtures/verify-deligne-lusztig-split-pairs.ts';
import { verifySignedCycleFixtures } from '../../test/fixtures/verify-deligne-lusztig-signed-cycles.ts';
import { verifySelfDualFixtures } from '../../test/fixtures/verify-deligne-lusztig-self-dual.ts';
import {
  verifyMixedSymplecticCharacterParameters,
  verifySymplecticCharacterBoundaries,
  verifySymplecticCharacterSpecialization,
  verifySymplecticCharacterScope,
} from '../../test/fixtures/verify-symplectic-torus-character.ts';
import {
  verifyNegativeSimilitudeCharacters,
  verifyMixedSimilitudeCharacters,
} from '../../test/fixtures/verify-similitude-torus-character.ts';

verifyNegativeSimilitudeCharacters(api);
verifyMixedSimilitudeCharacters(api);
console.log('Installed coupled GSp torus presentations and exact character values passed');

for (const swapped of [false, true]) {
  verifyMixedSymplecticCharacterParameters(api, swapped);
  verifySymplecticCharacterSpecialization(api, swapped);
}
verifySymplecticCharacterBoundaries(api);
verifySymplecticCharacterScope(api);
console.log('Installed Sp cyclic character parameters passed in both coordinate orders');

console.log(
  `Installed constrained symbolic symplectic expressions passed: ${JSON.stringify(verifySymplecticSymbolicFixtures(api))}`,
);
console.log(
  `Installed nonregular quadratic formulas passed: ${JSON.stringify(verifyQuadraticStratumFixtures(api))}`,
);
console.log(
  `Installed scalar symplectic formulas passed: ${JSON.stringify(verifyScalarSymbolicFixtures(api))}`,
);
console.log(
  `Installed regular quartic formulas passed: ${JSON.stringify(verifyQuarticSymbolicFixtures(api))}`,
);
console.log(
  `Installed shorter quartic orbit formulas passed: ${JSON.stringify(verifyQuarticStratumFixtures(api))}`,
);
console.log(
  `Installed double-negative norm-pair formulas passed: ${JSON.stringify(verifyDoubleNegativeFixtures(api))}`,
);
console.log(
  `Installed fixed/norm symplectic formulas passed: ${JSON.stringify(verifyFixedNormFixtures(api))}`,
);
console.log(
  `Installed distinct self-dual symplectic formulas passed: ${JSON.stringify(verifySelfDualFixtures(api))}`,
);
console.log(
  `Installed split/norm and fixed/split formulas passed: ${JSON.stringify(verifySplitPairFixtures(api))}`,
);
console.log(
  `Installed rank-general signed-cycle formulas passed: ${JSON.stringify(verifySignedCycleFixtures(api))}`,
);

console.log(
  `Installed repeated non-self-dual cycle formulas passed: ${verifyRepeatedCycleFixtures(api)}`,
);

console.log(`Installed mixed GL/unitary cycle formulas passed: ${verifyMixedCycleFixtures(api)}`);

console.log(
  `Installed self-dual symplectic cycle formulas passed: ${verifySelfDualCycleFixtures(api)}`,
);

console.log(
  `Installed mixed self-dual symplectic formulas passed: ${verifySelfDualValueFixtures(api)}`,
);

import { breedingBorelRows } from '../../test/fixtures/BreedingTable8.ts';
import { verifyBreedingBorelRow } from '../../test/fixtures/verify-breeding-table-eight.ts';
for (const row of breedingBorelRows) {
  verifyBreedingBorelRow(api, row);
}
console.log('Installed Breeding Table 8 formal GSp4 coefficients and character monomials passed');

import { breedingSiegelRows } from '../../test/fixtures/BreedingTable9.ts';
import {
  verifyBreedingGL2Sign,
  verifyBreedingSiegelRow,
} from '../../test/fixtures/verify-breeding-table-nine.ts';
verifyBreedingGL2Sign(api);
for (const row of breedingSiegelRows) {
  verifyBreedingSiegelRow(api, row);
}
console.log(
  'Installed Breeding Table 9 D2/D5 coefficients, norm arguments and cuspidal sign passed',
);

import { verifyEnomotoSp4 } from '../../test/fixtures/verify-enomoto-sp4.ts';
verifyEnomotoSp4(api);
console.log('Installed Enomoto Sp4 quartic character terms, degree and transvection entry passed');
