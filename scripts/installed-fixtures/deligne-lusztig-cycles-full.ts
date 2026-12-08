import * as api from 'tschevie';
import {
  deligneLusztigCycleFixture,
  verifyDeligneLusztigCycleCase,
} from '../../test/fixtures/verify-deligne-lusztig-cycles.ts';

for (const c of deligneLusztigCycleFixture().cases) {
  verifyDeligneLusztigCycleCase(api, c);
}
console.log(
  'Installed exact nonempty factor-cycle mixed values passed: 16 cases, all points, individual component transports, Green coefficients and ratio-character cancellation',
);
