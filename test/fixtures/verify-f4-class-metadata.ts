import assert from 'node:assert/strict';
import type { FixtureAPI } from './FixtureAPI.ts';
import { readFixture } from './FixtureIO.ts';
import type { OracleFixtureMap } from './OracleFixtureTypes.ts';
import { forkRevision, forkUrl } from './verify.ts';

const key = (
  c: Pick<
    OracleFixtureMap['f4-class-metadata.json']['cases'][number],
    'frame' | 'permutation' | 'characteristic'
  >,
) => `${c.frame}:${c.permutation.join(',')}:${c.characteristic}`;

export function verifyF4ClassInventory(fixture: OracleFixtureMap['f4-class-metadata.json']) {
  assert.equal(fixture.schema, 'chevie-f4-class-metadata-v1');
  assert.equal(fixture.source.revision, forkRevision);
  assert.equal(fixture.source.url, forkUrl);
  assert.equal(fixture.source.license, 'MIT');
  const expected = [0, 5, 7, 11].map((p) => `adjoint:0,1,2,3:${p}`);
  expected.push(
    'adjoint:3,1,0,2:5',
    'adjoint:3,2,1,0:5',
    'simply-connected:0,1,2,3:5',
    'central-torus:1,0,3,2:7',
    'shear:2,0,3,1:11',
  );
  assert.deepEqual(fixture.cases.map(key).sort(), expected.sort());

  for (const entry of fixture.cases) {
    assert.equal(entry.classes.length, 16);
    assert.equal(entry.metadata.rationalClasses.length, 26);
    assert.deepEqual(
      entry.metadata.springerSeries.map((s) => s.localSystems.length),
      [25, 1],
    );
    assert.equal(entry.components.length, 16);
    assert.equal(entry.weylCharacters.length, 25);
    assert.equal(entry.classes[10].name, 'F4(a3)');
    assert.equal(entry.classes[10].componentGroupOrder, 24);
    assert.deepEqual(entry.components[10].classSizes, [1, 6, 3, 8, 6]);
    const all = entry.classes.flatMap((c, i) =>
      c.componentCharacterNames.map((_, a) => `${i}:${a}`),
    );
    assert.deepEqual(
      entry.metadata.springerSeries.flatMap((s) => s.localSystems.map((x) => x.join(':'))).sort(),
      all.sort(),
    );
    assert.deepEqual(
      entry.metadata.springerSeries[0].characterNames,
      entry.weylCharacters.map((c) => c.kondo),
    );
    const expectedFields = [entry.characteristic, entry.characteristic ** 2];

    if (entry.characteristic === 0) {
      assert.deepEqual(
        entry.fields.map((f) => f.fieldSize),
        [5, 7, 25, 49],
      );
    } else {
      assert.deepEqual(
        entry.fields.map((f) => f.fieldSize),
        expectedFields,
      );
    }

    for (const field of entry.fields) {
      assert.deepEqual(field.metadata, entry.metadata);
    }

    for (const [i, component] of entry.components.entries()) {
      const order = BigInt(entry.classes[i].componentGroupOrder);
      assert.equal(
        component.classSizes.reduce((n, size) => n + BigInt(size), 0n),
        order,
      );

      for (const [a, row] of component.characters.entries()) {
        assert(row.every((x) => /^-?(0|[1-9][0-9]*)$/.test(x)));

        for (const [b, other] of component.characters.entries()) {
          const inner = row.reduce(
            (sum, x, j) => sum + BigInt(x) * BigInt(other[j]) * BigInt(component.classSizes[j]),
            0n,
          );
          let expected = 0n;

          if (a === b) {
            expected = order;
          }

          assert.equal(inner, expected);
        }
      }
    }
  }
}

export function verifyF4ClassCase(
  api: FixtureAPI,
  entry: OracleFixtureMap['f4-class-metadata.json' | 'f4-bad-class-metadata.json']['cases'][number],
) {
  const group = new api.RootDatum(entry.simpleRoots, entry.simpleCoroots);
  const uc = api.unipotentClasses(group, entry.characteristic);
  assert.equal(uc.group, group);
  assert.equal(group.rank, entry.rootRank);
  assert.deepEqual(group.components[0].indices, entry.canonicalRoots);
  assert.deepEqual(uc.classes, entry.classes);
  assert.deepEqual(uc.springerSeries, entry.metadata.springerSeries);
  assert.deepEqual(uc.closureCovers, entry.metadata.closureCovers);
  assert.deepEqual(uc.rationalClasses, entry.metadata.rationalClasses);
  assert.deepEqual(uc.rationalClassNames, entry.metadata.rationalClassNames);

  for (const field of entry.fields) {
    assert.deepEqual(uc.springerSeriesAt(field.fieldSize), field.metadata.springerSeries);
    assert.deepEqual(uc.rationalClassesAt(field.fieldSize), field.metadata.rationalClasses);
    assert.deepEqual(uc.rationalClassNamesAt(field.fieldSize), field.metadata.rationalClassNames);
    assert.deepEqual(uc.rationalClassCounts(field.fieldSize), field.metadata.rationalClassCounts);
  }

  const frozen = (value: unknown): void => {
    if (value !== null && typeof value === 'object') {
      assert(Object.isFrozen(value));

      const children: unknown[] = Object.values(value);
      for (const child of children) {
        frozen(child);
      }
    }
  };

  frozen(uc.classes);
  frozen(uc.springerSeries);
  frozen(uc.closureCovers);
  frozen(uc.rationalClasses);
  frozen(uc.rationalClassNames);

  for (const [i, covers] of uc.closureCovers.entries()) {
    for (const j of covers) {
      assert(uc.classes[j].dimension > uc.classes[i].dimension);
    }
  }

  return {
    classes: uc.classes.length,
    rationalColumns: uc.rationalClasses.length,
    localSystems: uc.springerSeries.flatMap((s) => s.localSystems).length,
    fields: entry.fields.length,
  };
}

export function verifyF4ClassFixtures(api: FixtureAPI) {
  const fixture = readFixture(
    'f4-class-metadata.json',
    new URL('./oracles/f4-class-metadata.json', import.meta.url),
  );
  verifyF4ClassInventory(fixture);
  const results = fixture.cases.map((c) => verifyF4ClassCase(api, c));
  return {
    cases: results.length,
    classes: results.reduce((n, c) => n + c.classes, 0),
    rationalColumns: results.reduce((n, c) => n + c.rationalColumns, 0),
    localSystems: results.reduce((n, c) => n + c.localSystems, 0),
    fields: results.reduce((n, c) => n + c.fields, 0),
  };
}
