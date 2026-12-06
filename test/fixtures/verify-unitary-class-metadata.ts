import assert from 'node:assert/strict';
import type { FixtureAPI } from './FixtureAPI.ts';
import { readFixture } from './FixtureIO.ts';
import { datumOf } from './FixtureTypes.ts';
import type { OracleFixtureMap } from './OracleFixtureTypes.ts';
import { verifyAClassCase } from './verify-a-class-metadata.ts';
import { iccUnitaryInput } from './verify-icc-unitary.ts';
import { forkRevision, forkUrl } from './verify.ts';

export function unitaryClassCases() {
  const cases = [];
  for (const family of ['u', 'su', 'psu'] as const) {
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
      cases.push(['su', [n], p]);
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
      cases.push(['sumod', args, p]);
    }
  }
  for (const p of [0, 2, 3]) {
    cases.push(['su-shear', [6], p]);
  }
  for (const p of [0, 2]) {
    cases.push(['sumod-shear', [6, 3], p]);
  }
  for (const family of ['su-torus', 'su-torus-central-inverse'] as const) {
    for (const p of [0, 3]) {
      cases.push([family, [4, 1], p]);
    }
  }
  for (const p of [0, 2]) {
    cases.push(['sumod-torus', [4, 2, 1], p]);
  }
  for (const n of [4, 6]) {
    for (const p of [0, 3]) {
      cases.push(['su-roots-reordered', [n], p]);
    }
  }
  return cases;
}

export function verifyUnitaryClassInventory(
  fixture: OracleFixtureMap['unitary-class-metadata.json'],
) {
  assert.equal(fixture.schema, 'chevie-unitary-class-metadata-v1');
  assert.equal(fixture.source.revision, forkRevision);
  assert.equal(fixture.source.url, forkUrl);
  assert.equal(fixture.source.license, 'MIT');
  assert.deepEqual(
    fixture.cases.map((c) => [c.family, c.parameters, c.characteristic]),
    unitaryClassCases(),
  );
  for (const c of fixture.cases) {
    assert.equal(c.closureCovers.length, c.classes.length);
    assert(c.fields.length > 0);
    for (const branch of [c.formal, ...c.fields]) {
      assert.equal(branch.rationalClasses.length, branch.rationalClassNames.length);
      assert.equal(branch.rationalClassCounts.length, c.classes.length);
      assert.equal(
        branch.rationalClasses.length,
        branch.rationalClassCounts.reduce((a, b) => a + b, 0),
      );
      assert.equal(branch.relativeRootFrames.length, branch.springerSeries.length);
      for (const [i, frame] of branch.relativeRootFrames.entries()) {
        const series = branch.springerSeries[i],
          roots = frame.relativeSimpleRootOrder;
        assert.deepEqual(
          [...roots].sort((a, b) => a - b),
          Array.from({ length: series.relativeRank }, (_, j) => j),
        );
        assert.deepEqual(
          series.relativeCartan,
          roots.map((a) => roots.map((b) => frame.sourceRelativeCartan[a][b])),
        );
        const action = roots.map((a) => roots.indexOf(frame.sourceRelativeFrobenius[a]));
        assert.deepEqual(action, frame.relativeFrobenius);
        if (action.every((a, j) => a === j)) {
          assert.equal(series.relativeFrobenius, undefined);
        } else {
          assert.deepEqual(series.relativeFrobenius, action);
        }
        for (const [support, character] of series.localSystems) {
          assert(support >= 0 && support < c.classes.length);
          assert(character >= 0 && character < c.classes[support].componentGroupOrder);
        }
      }
    }
  }
}

export function verifyUnitaryClassCase(
  api: FixtureAPI,
  entry: OracleFixtureMap['unitary-class-metadata.json']['cases'][number],
) {
  const input = iccUnitaryInput(api, entry);
  verifyAClassCase(api, entry, input);
  const group = datumOf(input);
  const F =
    ('F' in input ? input.F : undefined) ??
    Array.from({ length: group.rank }, (_, i) =>
      Array.from({ length: group.rank }, (_, j) => Number(i === j)),
    );
  assert.deepEqual(F, entry.F);
}

export function verifyUnitaryClassFixtures(api: FixtureAPI) {
  const fixture = readFixture(
    'unitary-class-metadata.json',
    new URL('./oracles/unitary-class-metadata.json', import.meta.url),
  );
  verifyUnitaryClassInventory(fixture);
  for (const entry of fixture.cases) {
    verifyUnitaryClassCase(api, entry);
  }
  return {
    cases: fixture.cases.length,
    classes: fixture.cases.reduce((n, c) => n + c.classes.length, 0),
    fields: fixture.cases.reduce((n, c) => n + c.fields.length, 0),
    series: fixture.cases.reduce((n, c) => n + c.formal.springerSeries.length, 0),
  };
}
