import * as api from 'tschevie';
import { verifySymplecticCatalogs } from '../../test/fixtures/verify-symplectic-class-types.ts';
import { verifyEvenSymplecticCatalogs } from '../../test/fixtures/verify-symplectic-even-class-types.ts';

console.log(
  `Installed symplectic primary class catalogs passed: ${verifySymplecticCatalogs(api)} exact controls`,
);

console.log(
  `Installed characteristic-two symplectic catalogs passed: ${verifyEvenSymplecticCatalogs(api)} exact controls`,
);
