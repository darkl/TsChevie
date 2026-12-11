import * as api from 'tschevie';
import { verifySymplecticCatalogs } from '../../test/fixtures/verify-symplectic-class-types.ts';

console.log(
  `Installed symplectic primary class catalogs passed: ${verifySymplecticCatalogs(api)} exact controls`,
);
