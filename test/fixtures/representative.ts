import type { FixtureAPI } from './FixtureAPI.ts';
import { checkedFixture, readFixture, requiredFixture } from './FixtureIO.ts';
import type { ComparisonCounts, ValueKind } from './FixtureTypes.ts';
import type { OracleFixtureMap } from './OracleFixtureTypes.ts';
import type { BaselineCase, BaselineFile } from './verify.ts';
// A bounded exact sample for normal CI. Full inventories and every high-rank
// coefficient comparison remain in npm test and test:fixtures.
import assert from 'node:assert/strict';
import { verifyClassicalP2Case } from './verify-classical-p2-values.ts';
import {
  higherGreenFixture,
  verifyHigherCertificate,
  verifyHigherInventory,
} from './verify-even-twisted-d-higher.ts';
import { verifyEvenTwistedDCase } from './verify-even-twisted-d-values.ts';
import {
  verifyEvenTwistedGSpinCase,
  verifyGSpinCase,
  verifySpinTorusCase,
} from './verify-gspin-values.ts';
import { verifyHalfSpinValueCase } from './verify-half-spin-values.ts';
import { verifyRankOneCase } from './verify-rank-one-values.ts';
import { verifySpinBValueCase } from './verify-spin-b-values.ts';
import { verifySpinValueCase } from './verify-spin-values.ts';
import { verifySplitTypeACase } from './verify-split-a-values.ts';
import { verifySplitSOCase, verifySplitSOLiterature } from './verify-split-so-values.ts';
import { verifySymplecticCase } from './verify-symplectic-values.ts';
import { verifyTrialityCase } from './verify-triality-values.ts';
import { verifyTwistedDCase } from './verify-twisted-d-values.ts';
import { verifyUnitaryCase } from './verify-unitary-values.ts';
import {
  fixtureFiles,
  forkRevision,
  revision,
  verifyFixtureCase,
  verifyFixtureInventory,
} from './verify.ts';

const baseline = new Map<BaselineFile, (c: BaselineCase) => boolean>([
  ['type-a.json', (c) => c.dimension === 3],
  [
    'classical-bc.json',
    (c) =>
      (c.family === 'pso' && c.dimension === 5) ||
      (['psp', 'csp'].includes(c.family ?? '') && c.dimension === 4),
  ],
  ['classical-d.json', (c) => c.family === 'pso' && c.dimension === 8],
  ['g2-good.json', (c) => c.characteristic === 0],
  ['g2-characteristic2.json', () => true],
  ['g2-characteristic3.json', () => true],
]);

/** Exact selected matrices, including both column bases and supplemental specialization checks. */
export function verifyRepresentativeFixtures(api: FixtureAPI) {
  const loaded = new Map<keyof OracleFixtureMap, OracleFixtureMap[keyof OracleFixtureMap]>();
  function fixture<K extends keyof OracleFixtureMap>(file: K): OracleFixtureMap[K] {
    let value = loaded.get(file);
    if (value === undefined) {
      value = readFixture(file, new URL('./oracles/' + file, import.meta.url));
      loaded.set(file, value);
    }
    const record = checkedFixture(file, value);
    if ('source' in record) {
      assert.equal(record.source.license, 'MIT');
      assert(
        'revision' in record.source,
        'Representative value fixtures require pinned upstream provenance',
      );
      assert([revision, forkRevision].includes(record.source.revision));
    } else if ('greenSource' in record) {
      assert.equal(record.greenSource.license, 'MIT');
      assert([revision, forkRevision].includes(record.greenSource.revision));
    }
    return record;
  }
  const result: {
    cases: number;
    polynomials: number;
    coefficients: number;
    suites: Record<string, number>;
  } = { cases: 0, polynomials: 0, coefficients: 0, suites: {} };
  const record = (suite: string, counts: ComparisonCounts) => {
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
  type PairedFile =
    | 'classical-sp.json'
    | 'rank-one-values.json'
    | 'unitary-values.json'
    | 'split-a-center-values.json'
    | 'classical-characteristic-two.json'
    | 'spin-values.json'
    | 'spin-b-values.json'
    | 'split-so-values.json'
    | 'half-spin-values.json'
    | 'triality-values.json';
  type Case<K extends PairedFile> = OracleFixtureMap[K]['cases'][number];
  function paired<K extends PairedFile>(
    file: K,
    predicate: (c: Case<K>) => boolean,
    verify: (api: FixtureAPI, c: NoInfer<Case<K>>, kind: ValueKind) => ComparisonCounts,
  ): void {
    // The generic key preserves the correspondence between the case array and
    // its verifier. Every paired schema requires this array.
    const cases = fixture(file).cases as Case<K>[];
    const selected = cases.filter(predicate);
    assert(selected.length > 0, file + ': representative selection is empty');
    for (const entry of selected) {
      for (const kind of ['green', 'unipotent'] as const) {
        record(file, verify(api, entry, kind));
      }
    }
  }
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
    (c) =>
      (c.family === '3D4sc' && [0, 2].includes(c.characteristic)) ||
      (c.characteristic === 2 && (c.family === '3D4sc-inverse' || c.family === '3gpin8-inverse')),
    verifyTrialityCase,
  );
  const gspin = fixture('gspin-values.json');
  for (const entry of gspin.cases.slice(0, 2)) {
    for (const kind of ['green', 'unipotent'] as const) {
      record('gspin-values.json', verifyGSpinCase(api, entry, kind));
    }
  }
  const evenGSpin = gspin.cases.find((entry) => entry.characteristic === 2 && entry.twisted);
  record(
    'gspin-values.json',
    verifyEvenTwistedGSpinCase(
      api,
      requiredFixture(evenGSpin),
      fixture('even-twisted-d-values.json').cases[0],
    ),
  );
  const spinTorus = fixture('spin-values.json').cases.find(
    (entry) => entry.dimension === 8 && entry.family === 'spin',
  );
  for (const kind of ['green', 'unipotent'] as const) {
    record('spin-values.json', verifySpinTorusCase(api, requiredFixture(spinTorus), kind));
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
