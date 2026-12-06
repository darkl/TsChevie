import assert from 'node:assert/strict';
import type { RootDatum, RootDatumCoset } from '../../src/index.js';
import type { FixtureAPI } from './FixtureAPI.ts';
import { readFixture } from './FixtureIO.ts';
import { datumOf } from './FixtureTypes.ts';
import type { OracleFixtureMap } from './OracleFixtureTypes.ts';
import { iccCenterInput } from './verify-icc-split-a-center.ts';
import { forkRevision, forkUrl } from './verify.ts';

export function aClassCases() {
  const cases = [];
  for (const family of ['gl', 'pgl', 'sl'] as const) {
    for (const n of [2, 3, 4, 6, 8]) {
      for (const p of [0, 2, 3]) {
        cases.push([family, [n], p]);
      }
    }
  }
  for (const [n, primes] of [
    [5, [0, 5]],
    [9, [0, 3]],
    [10, [0, 2, 5]],
    [12, [0, 2, 3]],
  ] as const) {
    for (const p of primes) {
      cases.push(['sl', [n], p]);
    }
  }
  for (const args of [
    [4, 2],
    [6, 2],
    [6, 3],
    [8, 2],
    [8, 4],
    [12, 3],
    [12, 4],
    [12, 6],
  ] as const) {
    for (const p of [0, 2, 3]) {
      cases.push(['slmod', args, p]);
    }
  }
  for (const p of [0, 2]) {
    cases.push(['tgl', [4, 3], p]);
  }
  for (const p of [0, 3]) {
    cases.push(['sl-torus', [3, 1], p]);
  }
  for (const p of [0, 3]) {
    cases.push(['sl-torus-inverse', [4, 1], p]);
  }
  for (const p of [0, 2, 3]) {
    cases.push(['sl-shear', [6], p]);
  }
  for (const n of [4, 6]) {
    for (const p of [0, 3]) {
      cases.push(['sl-roots-reordered', [n], p]);
    }
  }
  return cases;
}

export function aClassInput(
  api: FixtureAPI,
  entry: {
    readonly family: string;
    readonly parameters: readonly number[];
    readonly F: import('../../src/index.js').Matrix;
  },
) {
  return iccCenterInput(api, entry);
}

export function verifyAClassInventory(fixture: OracleFixtureMap['split-a-class-metadata.json']) {
  assert.equal(fixture.schema, 'chevie-split-a-class-metadata-v1');
  assert.equal(fixture.source.revision, forkRevision);
  assert.equal(fixture.source.url, forkUrl);
  assert.equal(fixture.source.license, 'MIT');
  assert.deepEqual(
    fixture.cases.map((c) => [c.family, c.parameters, c.characteristic]),
    aClassCases(),
  );
  for (const c of fixture.cases) {
    assert.equal(c.classes.length, c.closureCovers.length);
    assert(c.fields.length > 0);
    for (const row of c.closureCovers) {
      assert.deepEqual(
        row,
        [...new Set(row)].sort((a, b) => a - b),
      );
      assert(row.every((i) => i >= 0 && i < c.classes.length));
    }
    for (const branch of [c.formal, ...c.fields]) {
      assert.equal(branch.rationalClasses.length, branch.rationalClassNames.length);
      assert.equal(branch.rationalClassCounts.length, c.classes.length);
      assert.equal(
        branch.rationalClasses.length,
        branch.rationalClassCounts.reduce((a, b) => a + b, 0),
      );
      assert(branch.springerSeries.length > 0);
      for (const series of branch.springerSeries) {
        for (const [i, a] of series.localSystems) {
          assert(i >= 0 && i < c.classes.length);
          assert(a >= 0 && a < c.classes[i].componentGroupOrder);
        }
      }
    }
  }
}

export function verifyAClassCase(
  api: FixtureAPI,
  entry: OracleFixtureMap[
    | 'split-a-class-metadata.json'
    | 'unitary-class-metadata.json']['cases'][number],
  input: RootDatum | RootDatumCoset = aClassInput(api, entry),
) {
  const group = datumOf(input);
  const uc = api.unipotentClasses(input, entry.characteristic);
  // This capability must be present independently of ICC and value construction.
  assert.deepEqual(uc.springerSeries, entry.formal.springerSeries);
  assert.deepEqual(uc.closureCovers, entry.closureCovers);
  assert.equal(uc.group, group);
  if ('W' in input) {
    assert.equal(uc.coset, input);
  }
  assert.equal(group.rank, entry.rootRank);
  assert.equal(group.semisimpleRank, entry.semisimpleRank);
  assert.deepEqual(group.simpleroots, entry.simpleRoots);
  assert.deepEqual(group.simplecoroots, entry.simpleCoroots);
  assert.deepEqual(
    uc.classes.map(
      ({
        partition,
        name,
        dimension,
        dimBu,
        componentGroupOrder,
        componentClassNames,
        componentCharacterNames,
      }) => ({
        partition,
        name,
        dimension,
        dimBu,
        componentGroupOrder,
        componentClassNames,
        componentCharacterNames,
      }),
    ),
    entry.classes,
  );
  assert.deepEqual(uc.rationalClasses, entry.formal.rationalClasses);
  assert.deepEqual(uc.rationalClassNames, entry.formal.rationalClassNames);
  assert(Object.isFrozen(uc.springerSeries) && Object.isFrozen(uc.closureCovers));
  for (const series of uc.springerSeries) {
    assert(Object.isFrozen(series) && Object.isFrozen(series.localSystems));
    assert(Object.isFrozen(series.levi) && Object.isFrozen(series.relativeCartan));
  }
  for (const branch of entry.fields) {
    const q = branch.fieldSize;
    assert.deepEqual(uc.springerSeriesAt(q), branch.springerSeries);
    assert.deepEqual(uc.rationalClassesAt(q), branch.rationalClasses);
    assert.deepEqual(uc.rationalClassNamesAt(q), branch.rationalClassNames);
    assert.deepEqual(uc.rationalClassCounts(q), branch.rationalClassCounts);
    assert(Object.isFrozen(uc.springerSeriesAt(q)));
    assert(Object.isFrozen(uc.rationalClassesAt(q)));
    assert(Object.isFrozen(uc.rationalClassNamesAt(q)));
    assert.deepEqual(
      uc.classes.map((c) => c.componentGroupOrder),
      entry.classes.map((c) => c.componentGroupOrder),
    );
  }
}

export function verifyAClassFixtures(api: FixtureAPI) {
  const fixture = readFixture(
    'split-a-class-metadata.json',
    new URL('./oracles/split-a-class-metadata.json', import.meta.url),
  );
  verifyAClassInventory(fixture);
  for (const entry of fixture.cases) {
    verifyAClassCase(api, entry);
  }
  return {
    cases: fixture.cases.length,
    classes: fixture.cases.reduce((n, c) => n + c.classes.length, 0),
    fields: fixture.cases.reduce((n, c) => n + c.fields.length, 0),
    series: fixture.cases.reduce((n, c) => n + c.formal.springerSeries.length, 0),
  };
}
