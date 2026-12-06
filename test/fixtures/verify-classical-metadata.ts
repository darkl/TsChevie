import assert from 'node:assert/strict';
import type { FixtureAPI } from './FixtureAPI.ts';
import { requiredFixture } from './FixtureIO.ts';
import type { OracleFixtureMap } from './OracleFixtureTypes.ts';
import { forkRevision, forkUrl } from './verify.ts';
export function verifyClassicalMetadataInventory(
  fixture: OracleFixtureMap['classical-class-metadata.json'],
) {
  assert.equal(fixture.schema, 'chevie-classical-class-metadata-v1');
  assert.equal(fixture.source.revision, forkRevision);
  assert.equal(fixture.source.url, forkUrl);
  assert.equal(fixture.source.license, 'MIT');
  const expected = [];
  for (const n of [5, 7, 13]) {
    for (const f of ['pso', 'so', 'spin', 'gpin'] as const) {
      expected.push(`${f}:${n}:2`);
    }
  }
  for (const n of [4, 6, 12]) {
    for (const f of ['sp', 'psp', 'csp'] as const) {
      expected.push(`${f}:${n}:2`);
    }
  }
  for (const n of [8, 10, 16]) {
    for (const f of ['pso', 'so', 'spin', 'cso', 'gpin'] as const) {
      expected.push(`${f}:${n}:2`);
    }
  }
  for (const n of [8, 16]) {
    expected.push(`halfspin:${n}:2`);
  }
  for (const [f, n] of [
    ['pso', 5],
    ['pso', 7],
    ['pso', 9],
    ['pso', 13],
    ['so', 9],
    ['gpin', 9],
    ['sp', 4],
    ['psp', 4],
    ['csp', 4],
    ['sp', 6],
    ['psp', 6],
    ['csp', 6],
    ['sp', 12],
    ['psp', 12],
    ['csp', 12],
    ['pso', 8],
    ['pso', 10],
    ['pso', 16],
    ['cso', 8],
    ['gpin', 8],
  ] as const) {
    expected.push(`${f}:${n}:0`);
  }
  assert.equal(expected.length, 58);
  assert(fixture.cases.every((e) => e.fieldSize === 1));
  assert.deepEqual(
    fixture.cases.map((e) => `${e.family}:${e.dimension}:${e.characteristic}`).sort(),
    expected.sort(),
  );
}
export function verifyClassicalMetadataCase(
  api: FixtureAPI,
  e: OracleFixtureMap['classical-class-metadata.json']['cases'][number],
) {
  const group = api.rootdatum(e.family, e.dimension),
    uc = api.unipotentClasses(group, e.characteristic);
  assert.equal(group.rank, e.rootRank);
  assert.equal(group.semisimpleRank, e.semisimpleRank);
  assert.deepEqual(
    uc.classes.map(
      ({
        partition,
        name,
        dimension,
        dimBu,
        componentGroupOrder,
        epsilonZeroParts,
        componentClassNames,
        componentCharacterNames,
      }) => ({
        partition,
        name,
        dimension,
        dimBu,
        componentGroupOrder,
        ...(epsilonZeroParts ? { epsilonZeroParts } : {}),
        componentClassNames,
        componentCharacterNames,
      }),
    ),
    e.classes,
  );
  assert.deepEqual(uc.springerSeries, e.springerSeries);
  assert.deepEqual(uc.closureCovers, e.closureCovers);
  assert(Object.isFrozen(uc.springerSeries) && Object.isFrozen(uc.closureCovers));
  for (const ss of uc.springerSeries) {
    assert(Object.isFrozen(ss) && Object.isFrozen(ss.localSystems) && Object.isFrozen(ss.levi));
    for (const [c, a] of ss.localSystems) {
      assert(c >= 0 && c < uc.classes.length);
      assert(a >= 0 && a < requiredFixture(uc.classes[c].componentCharacterNames).length);
    }
  }
  return {
    classes: uc.classes.length,
    localSystems: uc.springerSeries.reduce((n, s) => n + s.localSystems.length, 0),
    covers: uc.closureCovers.reduce((n, r) => n + r.length, 0),
  };
}
