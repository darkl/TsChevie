import { readFixture } from '../../test/fixtures/FixtureIO.ts';

import assert from 'node:assert/strict';
import * as api from 'tschevie';
import { verifyEllipticComparison } from '../../test/fixtures/verify-elliptic-comparison.ts';

const elliptic = readFixture(
  'twisted-d-elliptic.json',
  new URL('../../test/fixtures/oracles/twisted-d-elliptic.json', import.meta.url),
);
for (const entry of elliptic.cases) {
  verifyEllipticComparison(entry);
  const classes = api.unipotentClasses(
    api.rootdatum(entry.family, entry.dimension),
    entry.characteristic,
  );
  assert.deepEqual(classes.rationalClasses, entry.rationalClasses);
  assert.equal(classes.rationalClassNames[entry.regularAnchor.positiveColumn], '[16]2(11)');
}
console.log('Installed elliptic comparison certificate and public rational-class labels passed');
