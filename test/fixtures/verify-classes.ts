import assert from 'node:assert/strict';
import type { FixtureAPI } from './FixtureAPI.ts';
import type { OracleFixtureMap } from './OracleFixtureTypes.ts';
import { forkRevision, forkUrl } from './verify.ts';
export function verifyClassInventory(fixture: OracleFixtureMap['unipotent-classes.json']) {
  assert.equal(fixture.schema, 'chevie-geometric-classes-v1');
  assert.equal(fixture.source.revision, forkRevision);
  assert.equal(fixture.source.url, forkUrl);
  assert.equal(fixture.source.license, 'MIT');
  assert.equal(fixture.cases.length, 102);
  const keys = fixture.cases.map(
    (e) => `${e.family}:${e.parameters.join(',')}:${e.characteristic}`,
  );
  const expected = [];
  for (const n of [2, 4, 6, 9, 10]) {
    for (const family of ['gl', 'pgl', 'sl'] as const) {
      for (const p of [0, 2, 3]) {
        expected.push(`${family}:${n}:${p}`);
      }
    }
  }
  for (const parameters of ['4,2', '6,2', '6,3'] as const) {
    for (const p of [0, 2, 3]) {
      expected.push(`slmod:${parameters}:${p}`);
    }
  }
  for (let rank = 1; rank <= 8; rank++) {
    for (const family of ['sp', 'psp', 'csp'] as const) {
      for (const p of [0, 3]) {
        expected.push(`${family}:${2 * rank}:${p}`);
      }
    }
  }
  assert.deepEqual(keys.sort(), expected.sort(), 'Complete form/characteristic inventory');
}
export function verifyClassCase(
  api: FixtureAPI,
  expected: OracleFixtureMap['unipotent-classes.json']['cases'][number],
) {
  const group = api.rootdatum(expected.family, ...expected.parameters);
  const uc = api.unipotentClasses(group, expected.characteristic);
  assert.equal(group.rank, expected.rootRank);
  assert.equal(group.semisimpleRank, expected.semisimpleRank);
  assert.equal(uc.characteristic, expected.characteristic);
  assert.deepEqual(
    uc.classes.map(({ partition, name, dimension, dimBu, componentGroupOrder }) => ({
      partition,
      name,
      dimension,
      dimBu,
      componentGroupOrder,
    })),
    expected.classes,
  );
  assert.equal(api.unipotentClasses(group, expected.characteristic), uc);
  assert(Object.isFrozen(uc) && Object.isFrozen(uc.classes));
  for (const c of uc.classes) {
    assert(Object.isFrozen(c) && Object.isFrozen(c.partition));
  }
  return uc.classes.length;
}
