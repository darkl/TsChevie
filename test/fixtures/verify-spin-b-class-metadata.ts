import {requiredFixture} from './FixtureIO.ts';
import type { OracleFixtureMap } from './OracleFixtureTypes.ts';
import type { FixtureAPI } from './FixtureAPI.ts';
import { readFixture } from './FixtureIO.ts';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { forkRevision, forkUrl } from './verify.ts';

export function spinBClassCases() {
  return [
    ...[5, 7, 9, 11, 13, 15, 19, 21, 23].map((n) => ['spin', n, 0]),
    ['spin', 9, 3],
    ['spin', 15, 5],
    ['spin-shear', 9, 3],
    ['spin-reordered', 9, 0],
    ['spin-reordered', 15, 3],
  ];
}

export function spinBClassInput(api: FixtureAPI, entry: OracleFixtureMap['spin-b-class-metadata.json']['cases'][number]) {
  const group = api.rootdatum('spin', entry.dimension);
  if (entry.family === 'spin-shear') {
    return new api.RootDatum(
      group.simpleroots.map((row) => row.map((x, j) => (j === 1 ? x + row[0] : x))),
      group.simplecoroots.map((row) => row.map((x, j) => (j === 0 ? x - row[1] : x))),
    );
  }
  if (entry.family === 'spin-reordered') {
    return new api.RootDatum(
      [...group.simpleroots.slice(1), group.simpleroots[0]],
      [...group.simplecoroots.slice(1), group.simplecoroots[0]],
    );
  }
  return group;
}

export function verifySpinBClassInventory(fixture: OracleFixtureMap['spin-b-class-metadata.json']) {
  assert.equal(fixture.schema, 'chevie-spin-b-class-metadata-v1');
  assert.equal(fixture.source.revision, forkRevision);
  assert.equal(fixture.source.url, forkUrl);
  assert.equal(fixture.source.license, 'MIT');
  assert.deepEqual(
    fixture.cases.map((entry) => [entry.family, entry.dimension, entry.characteristic]),
    spinBClassCases(),
  );
  assert.equal(fixture.oracleGaps.length, 1);
  assert.equal(fixture.oracleGaps[0].rank, 12);
  assert.match(fixture.oracleGaps[0].error, /order 32 not implemented/);
  for (const entry of fixture.cases) {
    assert.equal(entry.classes.length, entry.closureCovers.length);
    for (const branch of [entry.formal, ...entry.fields]) {
      assert.equal(branch.rationalClasses.length, branch.rationalClassNames.length);
      assert.equal(
        branch.rationalClasses.length,
        branch.rationalClassCounts.reduce((a, b) => a + b, 0),
      );
      const pairs = branch.springerSeries.flatMap((s) => s.localSystems);
      assert.equal(new Set(pairs.map((pair) => pair.join(','))).size, pairs.length);
      assert.deepEqual(
        [...pairs].sort(([c, a], [d, b]) => c - d || a - b),
        entry.classes.flatMap((c, i) => c.componentCharacterNames.map((_, a) => [i, a])),
      );
      for (const [i, permutation] of branch.sourceClassPermutations.entries()) {
        const degree = entry.classes[i].componentClassNames.length;
        assert.deepEqual(
          [...permutation].sort((a, b) => a - b),
          Array.from({ length: degree }, (_, a) => a),
        );
      }
    }
    for (const [i, diagnostic] of entry.referenceDiagnostics.entries()) {
      const c = entry.classes[i];
      assert.equal(diagnostic.order, c.componentGroupOrder);
      assert.equal(
        diagnostic.classSizes.reduce((a, b) => a + b, 0),
        diagnostic.order,
      );
      assert.equal(diagnostic.normalizedCharacterTable.length, c.componentCharacterNames.length);
      // Exact ordinary orthogonality certifies the normalized character basis;
      // element orders remain a separate source diagnostic (D8/Q8 can differ).
      for (const [a, left] of diagnostic.normalizedCharacterTable.entries()) {
        for (const [b, right] of diagnostic.normalizedCharacterTable.entries()) {
          const inner = left.reduce(
            (sum, x, j) => sum + BigInt(x) * BigInt(right[j]) * BigInt(diagnostic.classSizes[j]),
            0n,
          );
          assert.equal(inner, a === b ? BigInt(diagnostic.order) : 0n);
        }
      }
    }
  }
  for (const rank of [7, 10]) {
    const entry = requiredFixture(fixture.cases.find((c) => c.rank === rank));
    assert(
      entry.formal.springerSeries.some(
        (s) => s.relativeRank === 0 && s.centralCharacter[0].order === 2,
      ),
    );
  }
}

export function verifySpinBClassCase(api: FixtureAPI, entry: OracleFixtureMap['spin-b-class-metadata.json']['cases'][number]) {
  const group = spinBClassInput(api, entry);
  const uc = api.unipotentClasses(group, entry.characteristic);
  assert.equal(uc.group, group);
  assert.deepEqual(group.simpleroots, entry.simpleRoots);
  assert.deepEqual(group.simplecoroots, entry.simpleCoroots);
  assert.equal(group.semisimpleRank, entry.rank);
  assert.deepEqual(uc.springerSeries, entry.formal.springerSeries);
  assert.deepEqual(uc.closureCovers, entry.closureCovers);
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
  for (const branch of entry.fields) {
    assert.deepEqual(uc.springerSeriesAt(branch.fieldSize), branch.springerSeries);
    assert.deepEqual(uc.rationalClassesAt(branch.fieldSize), branch.rationalClasses);
    assert.deepEqual(uc.rationalClassNamesAt(branch.fieldSize), branch.rationalClassNames);
    assert.deepEqual(uc.rationalClassCounts(branch.fieldSize), branch.rationalClassCounts);
  }
  for (const series of uc.springerSeries) {
    assert(Object.isFrozen(series) && Object.isFrozen(series.localSystems));
    assert(Object.isFrozen(series.relativeCartan) && Object.isFrozen(series.levi));
    assert(series.localSystems.every(Object.isFrozen));
  }
  assert(Object.isFrozen(uc.rationalClasses) && Object.isFrozen(uc.rationalClassNames));
  assert(uc.rationalClasses.every(Object.isFrozen));
  assert(
    uc.classes.every(
      (c) => Object.isFrozen(c.componentClassNames) && Object.isFrozen(c.componentCharacterNames),
    ),
  );
}

export function verifySpinBClassFixtures(api: FixtureAPI) {
  const fixture = readFixture('spin-b-class-metadata.json', new URL('./oracles/spin-b-class-metadata.json', import.meta.url));
  verifySpinBClassInventory(fixture);
  for (const entry of fixture.cases) {
    verifySpinBClassCase(api, entry);
  }
  return {
    cases: fixture.cases.length,
    classes: fixture.cases.reduce((n, c) => n + c.classes.length, 0),
    fields: fixture.cases.reduce((n, c) => n + c.fields.length, 0),
    series: fixture.cases.reduce((n, c) => n + c.formal.springerSeries.length, 0),
  };
}
