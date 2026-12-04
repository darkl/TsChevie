// A bounded exact sample for normal CI. Full inventories and every high-rank
// coefficient comparison remain in npm test and test:fixtures.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  fixtureFiles,
  revision,
  forkRevision,
  verifyFixtureCase,
  verifyFixtureInventory,
} from './verify.mjs';
import { verifySymplecticCase } from './verify-symplectic-values.mjs';
import { verifyRankOneCase } from './verify-rank-one-values.mjs';
import { verifyUnitaryCase } from './verify-unitary-values.mjs';
import { verifySplitTypeACase } from './verify-split-a-values.mjs';
import { verifyClassicalP2Case } from './verify-classical-p2-values.mjs';
import { verifyTwistedDCase } from './verify-twisted-d-values.mjs';
import { verifyEvenTwistedDCase } from './verify-even-twisted-d-values.mjs';
import {
  verifyHigherCertificate,
  verifyHigherInventory,
  higherGreenFixture,
} from './verify-even-twisted-d-higher.mjs';
import { verifyTrialityCase } from './verify-triality-values.mjs';
import { verifySpinValueCase } from './verify-spin-values.mjs';
import { verifySpinBValueCase } from './verify-spin-b-values.mjs';
import { verifyHalfSpinValueCase } from './verify-half-spin-values.mjs';
import {
  verifyGSpinCase,
  verifySpinTorusCase,
  verifyEvenTwistedGSpinCase,
} from './verify-gspin-values.mjs';
import { verifySplitSOCase, verifySplitSOLiterature } from './verify-split-so-values.mjs';

const baseline = new Map([
  ['type-a.json', (c) => c.dimension === 3],
  [
    'classical-bc.json',
    (c) =>
      (c.family === 'pso' && c.dimension === 5) ||
      (['psp', 'csp'].includes(c.family) && c.dimension === 4),
  ],
  ['classical-d.json', (c) => c.family === 'pso' && c.dimension === 8],
  ['g2-good.json', (c) => c.characteristic === 0],
  ['g2-characteristic2.json', () => true],
  ['g2-characteristic3.json', () => true],
]);

/** Exact selected matrices, including both column bases and supplemental specialization checks. */
export function verifyRepresentativeFixtures(api) {
  const loaded = new Map();
  const fixture = (file) => {
    if (!loaded.has(file)) {
      const value = JSON.parse(readFileSync(new URL('./oracles/' + file, import.meta.url), 'utf8'));
      const source = value.source ?? value.greenSource;
      assert.equal(source.license, 'MIT');
      assert([revision, forkRevision].includes(source.revision));
      loaded.set(file, value);
    }
    return loaded.get(file);
  };
  const result = { cases: 0, polynomials: 0, coefficients: 0, suites: {} };
  const record = (suite, counts) => {
    result.cases++;
    result.polynomials += counts.polynomials;
    result.coefficients += counts.coefficients;
    result.suites[suite] = (result.suites[suite] ?? 0) + 1;
  };
  for (const file of fixtureFiles) {
    const data = fixture(file);
    verifyFixtureInventory(file, data);
    const predicate = baseline.get(file);
    if (predicate === undefined) {
      continue;
    }
    const selected = data.cases.filter((c) => c.fieldSize === 'symbolic' && predicate(c));
    assert(selected.length > 0, file + ': representative selection is empty');
    for (const entry of selected) {
      record(file, verifyFixtureCase(api, data, entry));
    }
  }
  const paired = (file, predicate, verify) => {
    const selected = fixture(file).cases.filter(predicate);
    assert(selected.length > 0, file + ': representative selection is empty');
    for (const entry of selected) {
      for (const kind of ['green', 'unipotent']) {
        record(file, verify(api, entry, kind));
      }
    }
  };
  paired(
    'classical-sp.json',
    (c) => c.dimension === 4 && c.characteristic === 0,
    verifySymplecticCase,
  );
  paired('rank-one-values.json', (c) => c.characteristic === 0, verifyRankOneCase);
  paired(
    'unitary-values.json',
    (c) => c.dimension === 6 && (c.family === 'su' || (c.family === 'u' && c.fieldBranch === 3)),
    verifyUnitaryCase,
  );
  paired(
    'split-a-center-values.json',
    (c) =>
      (c.family === 'sl' &&
        ((c.dimension === 3 && c.fieldBranch === 7) ||
          (c.dimension === 6 && [3, 4].includes(c.fieldBranch)))) ||
      (c.family === 'slmod' && c.dimension === 4 && c.fieldBranch === 5),
    verifySplitTypeACase,
  );
  paired(
    'classical-characteristic-two.json',
    (c) =>
      (c.family === 'sp' && c.dimension === 4) ||
      (['pso', 'spin'].includes(c.family) && c.dimension === 8),
    verifyClassicalP2Case,
  );
  paired(
    'spin-values.json',
    (c) => c.dimension === 8 || (c.family === 'spin-' && c.dimension === 10),
    verifySpinValueCase,
  );
  paired(
    'spin-b-values.json',
    (c) => c.characteristic === 0 && c.dimension === 7,
    verifySpinBValueCase,
  );
  paired(
    'split-so-values.json',
    (c) => c.dimension === 8 && c.characteristic === 0,
    verifySplitSOCase,
  );
  verifySplitSOLiterature(api);
  paired(
    'half-spin-values.json',
    (c) => c.characteristic === 0 && (c.rank === 4 || (c.rank === 6 && c.orientation === 0)),
    verifyHalfSpinValueCase,
  );
  paired(
    'triality-values.json',
    (c) => c.family === '3D4sc' && [0, 2].includes(c.characteristic),
    verifyTrialityCase,
  );
  const gspin = fixture('gspin-values.json');
  for (const entry of gspin.cases.slice(0, 2)) {
    for (const kind of ['green', 'unipotent']) {
      record('gspin-values.json', verifyGSpinCase(api, entry, kind));
    }
  }
  const evenGSpin = gspin.cases.find((entry) => entry.characteristic === 2 && entry.twisted);
  record(
    'gspin-values.json',
    verifyEvenTwistedGSpinCase(api, evenGSpin, fixture('even-twisted-d-values.json').cases[0]),
  );
  const spinTorus = fixture('spin-values.json').cases.find(
    (entry) => entry.dimension === 8 && entry.family === 'spin',
  );
  for (const kind of ['green', 'unipotent']) {
    record('spin-values.json', verifySpinTorusCase(api, spinTorus, kind));
  }
  const td = fixture('twisted-d-values.json');
  for (const entry of td.cases.filter((c) => c.rank === 4 && ['pso-', 'so-'].includes(c.family))) {
    record('twisted-d-values.json', verifyTwistedDCase(api, entry, 'green'));
    if (entry.characteristic !== 2) {
      record('twisted-d-values.json', verifyTwistedDCase(api, entry, 'unipotent'));
    }
  }
  for (const entry of fixture('even-twisted-d-values.json').cases) {
    record('even-twisted-d-values.json', verifyEvenTwistedDCase(api, entry, td, entry.controls[0]));
  }
  const higher = fixture('even-twisted-d-higher.json');
  verifyHigherInventory(higher, td);
  const higherGreen = higherGreenFixture(higher, td);

  for (const entry of higher.cases) {
    verifyHigherCertificate(entry);
    record(
      'even-twisted-d-higher.json',
      verifyEvenTwistedDCase(api, entry, higherGreen, entry.controls[0]),
    );
  }
  assert.equal(
    Object.keys(result.suites).length,
    20,
    'Every supported value fixture family is represented',
  );
  assert(Number.isSafeInteger(result.polynomials));
  assert(Number.isSafeInteger(result.coefficients));
  return result;
}
