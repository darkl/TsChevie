import * as api from 'tschevie';
import { verifySymplecticSymbolicFixtures } from '../../test/fixtures/verify-deligne-lusztig-symplectic.ts';

console.log(
  `Installed constrained symbolic symplectic expressions passed: ${JSON.stringify(verifySymplecticSymbolicFixtures(api))}`,
);
