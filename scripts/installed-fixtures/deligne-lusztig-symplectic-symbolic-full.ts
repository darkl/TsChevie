import * as api from 'tschevie';
import { verifySymplecticSymbolicFixtures } from '../../test/fixtures/verify-deligne-lusztig-symplectic.ts';
import { verifyQuadraticStratumFixtures } from '../../test/fixtures/verify-deligne-lusztig-quadratic-strata.ts';

console.log(
  `Installed constrained symbolic symplectic expressions passed: ${JSON.stringify(verifySymplecticSymbolicFixtures(api))}`,
);
console.log(
  `Installed nonregular quadratic formulas passed: ${JSON.stringify(verifyQuadraticStratumFixtures(api))}`,
);
