import * as api from 'tschevie';
import {
  coupledGreenFixture,
  coupledGreenInput,
  verifyCoupledGreenCase,
  verifyMixedInvolutionGreen,
} from '../../test/fixtures/verify-coupled-green.ts';

for (const entry of coupledGreenFixture().cases) {
  const input = coupledGreenInput(api, entry);
  verifyCoupledGreenCase(api, entry, input);
  verifyCoupledGreenCase(api, entry, input, 'unipotent');
}
verifyMixedInvolutionGreen(api);
console.log(
  'Installed coupled central-torus Green and actual values passed: three complete tables in both column conventions and two distinct mixed-involution transports',
);
