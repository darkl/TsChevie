import assert from 'node:assert/strict';
import type { FixtureAPI } from './FixtureAPI.ts';
import { requiredFixture } from './FixtureIO.ts';
import { datumOf } from './FixtureTypes.ts';
import type { OracleFixtureMap } from './OracleFixtureTypes.ts';
import { forkRevision, forkUrl } from './verify.ts';
export function verifySpinInventory(f: OracleFixtureMap['spin-class-records.json']) {
  assert.equal(f.schema, 'chevie-spin-class-records-v1');
  assert.equal(f.status, 'field-parity');
  assert.equal(f.source.revision, forkRevision);
  assert.equal(f.source.url, forkUrl);
  assert.equal(f.source.license, 'MIT');
  const expected = [];
  for (const [family, dimensions] of [
    ['spin', [7, 9, 13, 15, 8, 10, 12, 14, 16]],
    ['halfspin', [8, 12, 16]],
    ['spin-', [8, 10, 12, 14, 16]],
  ] as const) {
    for (const n of dimensions) {
      for (const p of [0, 3, 5]) {
        expected.push(`${family}:${n}:${p}:1`);
      }
    }
  }
  assert.deepEqual(
    f.cases.map((c) => `${c.family}:${c.dimension}:${c.characteristic}:${c.fieldSize}`).sort(),
    expected.sort(),
  );
}

export function verifySpinCase(
  api: FixtureAPI,
  e: OracleFixtureMap['spin-class-records.json']['cases'][number],
) {
  const input = api.rootdatum(e.family, e.dimension),
    g = datumOf(input);
  const uc = api.unipotentClasses(input, e.characteristic);
  assert.equal(uc.group, g);
  assert.equal(g.rank, e.rootRank);
  assert.equal(g.semisimpleRank, e.semisimpleRank);
  assert.deepEqual(g.simpleroots, e.simpleRoots);
  assert.deepEqual(g.simplecoroots, e.simpleCoroots);
  if (e.frobenius) {
    assert.equal(uc.coset, input);
    assert('F' in input);
    assert.deepEqual(input.F, e.frobenius);
  } else {
    assert.equal(uc.coset, undefined);
  }
  const geometric = (
    c: Pick<
      import('../../src/index.js').UnipotentClass,
      'partition' | 'name' | 'dimension' | 'dimBu'
    >,
  ) => ({
    partition: c.partition,
    name: c.name,
    dimension: c.dimension,
    dimBu: c.dimBu,
  });
  assert.deepEqual(uc.classes.map(geometric), e.classes.map(geometric));
  assert.deepEqual(uc.closureCovers, e.closureCovers);
  for (let i = 0; i < uc.classes.length; i++) {
    const c = uc.classes[i],
      source = e.untwistedComponents[i];
    assert.equal(c.componentGroupOrder, source.order);
    assert.equal(c.componentGroupIsAbelian, source.invariantFactors !== null);
    // Normalized component indices are checked by the separate Spin B/D fixtures.
    assert(requiredFixture(c.componentClassNames).length > 0);
    assert.equal(
      requiredFixture(c.componentCharacterNames).length,
      requiredFixture(c.componentClassNames).length,
    );
    // Literal exceptional supports, checked independently by Clifford multiplication.
    let cyclicSupports: string[] = [];
    if (e.dimension === 10) {
      cyclicSupports = ['5221', '91', '73'];
    } else if (e.dimension === 14) {
      cyclicSupports = ['(13,1)', '(11,3)', '95', '9221', '7322', '5441', '522221'];
    }
    const cyclic = e.family.startsWith('spin') && cyclicSupports.includes(c.name);
    let invariantFactors = source.invariantFactors ?? undefined;
    if (cyclic) {
      invariantFactors = [4];
      assert.deepEqual(source.invariantFactors, [2, 2]);
    }
    assert.deepEqual(c.componentGroupInvariantFactors, invariantFactors);
  }

  assert(uc.springerSeries.length > 1);
  assert.equal(uc.rationalClasses.length, uc.rationalClassNames.length);
  let formalField = 9;

  if (e.characteristic !== 0) {
    formalField = e.characteristic ** 2;
  }

  assert.deepEqual(uc.rationalClasses, uc.rationalClassesAt(formalField));
  assert.deepEqual(uc.rationalClassNames, uc.rationalClassNamesAt(formalField));
  assert.equal(
    uc.rationalClasses.length,
    uc.rationalClassCounts(formalField).reduce((a, b) => a + b, 0),
  );

  return {
    classes: uc.classes.length,
    covers: uc.closureCovers.reduce((n, row) => n + row.length, 0),
  };
}
