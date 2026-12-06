import assert from 'node:assert/strict';
import type { FixtureAPI } from './FixtureAPI.ts';
import { datumOf } from './FixtureTypes.ts';
import type { OracleFixtureMap } from './OracleFixtureTypes.ts';
import { forkRevision, forkUrl } from './verify.ts';
export function verifyOrthogonalInventory(f: OracleFixtureMap['odd-orthogonal-classes.json']) {
  assert.equal(f.schema, 'chevie-odd-orthogonal-classes-v1');
  assert.equal(f.status, 'parity');
  assert.equal(f.source.revision, forkRevision);
  assert.equal(f.source.url, forkUrl);
  assert.equal(f.source.license, 'MIT');
  const expected = [];
  for (const n of [8, 10, 12, 16]) {
    for (const family of ['so', 'so-', 'pso-'] as const) {
      for (const p of [0, 3, 5]) {
        expected.push(`${family}:${n}:${p}:1`);
      }
    }
  }
  for (const n of [5, 9, 13]) {
    for (const family of ['so', 'pso'] as const) {
      expected.push(`${family}:${n}:3:1`);
    }
  }
  for (const n of [4, 6, 12]) {
    for (const family of ['sp', 'psp', 'csp'] as const) {
      expected.push(`${family}:${n}:3:1`);
    }
  }
  for (const q of [3, 9]) {
    expected.push(`so-:10:3:${q}`);
  }
  for (const n of [8, 10]) {
    expected.push(`gpin-:${n}:3:1`);
  }
  assert.deepEqual(
    f.cases.map((c) => `${c.family}:${c.dimension}:${c.characteristic}:${c.fieldSize}`).sort(),
    expected.sort(),
  );
}
export function verifyOrthogonalCase(
  api: FixtureAPI,
  e: OracleFixtureMap['odd-orthogonal-classes.json']['cases'][number],
) {
  const input = api.rootdatum(e.family, e.dimension),
    uc = api.unipotentClasses(input, e.characteristic),
    g = datumOf(input);
  assert.equal(g.rank, e.rootRank);
  assert.equal(g.semisimpleRank, e.semisimpleRank);
  assert.deepEqual(g.simpleroots, e.simpleRoots);
  assert.deepEqual(g.simplecoroots, e.simpleCoroots);
  if (e.frobenius) {
    assert.equal(uc.coset, input);
    assert.deepEqual(uc.coset.F, e.frobenius);
  } else {
    assert.equal(uc.coset, undefined);
  }
  assert.equal(uc.group, g);
  assert.deepEqual(
    uc.classes.map((c) => ({
      partition: c.partition,
      name: c.name,
      dimension: c.dimension,
      dimBu: c.dimBu,
      componentGroupOrder: c.componentGroupOrder,
      componentClassNames: c.componentClassNames,
      componentCharacterNames: c.componentCharacterNames,
      componentGroupInvariantFactors: c.componentGroupInvariantFactors,
    })),
    e.classes.map(({ componentCharacterTable, componentElementOrders, ...c }) => c),
  );
  assert.deepEqual(uc.springerSeries, e.springerSeries);
  assert.deepEqual(uc.closureCovers, e.closureCovers);
  assert.deepEqual(uc.rationalClasses, e.rationalClasses);
  assert.deepEqual(uc.rationalClassNames, e.rationalClassNames);
  for (const c of e.classes) {
    assert(c.componentGroupInvariantFactors.every((n) => n === 2));
    assert.deepEqual(
      c.componentElementOrders,
      c.componentGroupOrder === 1
        ? [[1, 1]]
        : [
            [1, 1],
            [2, c.componentGroupOrder - 1],
          ],
    );
  }
  return {
    classes: uc.classes.length,
    systems: uc.springerSeries.reduce((n, s) => n + s.localSystems.length, 0),
    rational: uc.rationalClasses.length,
  };
}
