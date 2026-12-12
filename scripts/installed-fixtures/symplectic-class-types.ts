import * as api from 'tschevie';
import { verifySymplecticCatalogs } from '../../test/fixtures/verify-symplectic-class-types.ts';
import { verifyEvenSymplecticCatalogs } from '../../test/fixtures/verify-symplectic-even-class-types.ts';

console.log(
  `Installed symplectic primary class catalogs passed: ${verifySymplecticCatalogs(api)} exact controls`,
);

console.log(
  `Installed characteristic-two symplectic catalogs passed: ${verifyEvenSymplecticCatalogs(api)} exact controls`,
);

import {
  verifyGSpMixedClassMetadata,
  verifyGLMixedClassMetadata,
} from '../../test/fixtures/verify-mixed-class-metadata.ts';

verifyGSpMixedClassMetadata(api);
verifyGLMixedClassMetadata(api);
console.log('Installed q-free GSp and GL mixed-class metadata passed');

import {
  verifyProjectiveSymplecticCounts,
  verifyProjectiveSymplecticRepresentatives,
} from '../../test/fixtures/verify-projective-symplectic-catalog.ts';
verifyProjectiveSymplecticCounts(api);
verifyProjectiveSymplecticRepresentatives(api);
console.log('Installed PGSp regular classes, exact scalar strata and rational centralizers passed');

import { verifyProjectiveSymplecticJordan } from '../../test/fixtures/verify-projective-symplectic-jordan.ts';
verifyProjectiveSymplecticJordan(api);
console.log(
  'Installed PGSp mixed classes, rational decorations and full centralizer orders passed',
);

import { verifyProjectiveSymplecticExpressions } from '../../test/fixtures/verify-projective-symplectic-expressions.ts';
verifyProjectiveSymplecticExpressions(api);
console.log(
  'Installed regular PGSp torus formulas, adjoint theta arguments and scalar-trivial GSp controls passed',
);

import {
  verifyProjectiveSymplecticMixedExpressions,
  verifyEvenProjectiveSymplecticMixedExpressions,
} from '../../test/fixtures/verify-projective-symplectic-mixed-expressions.ts';
verifyProjectiveSymplecticMixedExpressions(api);
verifyEvenProjectiveSymplecticMixedExpressions(api);
console.log(
  'Installed mixed PGSp formulas, rational Sp labels and scalar-trivial GSp parity passed',
);

import { verifyProjectiveSymplecticMixedRepresentatives } from '../../test/fixtures/verify-projective-symplectic-mixed-representatives.ts';
verifyProjectiveSymplecticMixedRepresentatives(api);
console.log(
  'Installed marked mixed PGSp classes, decorated scalar images and connected Frobenius passed',
);

import {
  verifyPGSpCharacterDomain,
  verifyPGSpMixedCharacterTransport,
  verifyPGSpCharacterLabels,
} from '../../test/fixtures/verify-pgsp-torus-character.ts';
verifyPGSpCharacterDomain(api);
verifyPGSpMixedCharacterTransport(api);
verifyPGSpCharacterLabels(api);
console.log('Installed PGSp scalar-trivial character domains and marked mixed transport passed');
