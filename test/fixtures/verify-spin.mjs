import assert from 'node:assert/strict';
import { forkRevision, forkUrl } from './verify.mjs';
export function verifySpinInventory(f) {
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
  ])
    for (const n of dimensions) for (const p of [0, 3, 5]) expected.push(`${family}:${n}:${p}:1`);
  assert.deepEqual(
    f.cases.map((c) => `${c.family}:${c.dimension}:${c.characteristic}:${c.fieldSize}`).sort(),
    expected.sort(),
  );
}
export function verifySpinCase(api, e) {
  const input = api.rootdatum(e.family, e.dimension),
    g = input.W ?? input;
  const uc = api.unipotentClasses(input, e.characteristic);
  assert.equal(uc.group, g);
  assert.equal(g.rank, e.rootRank);
  assert.equal(g.semisimpleRank, e.semisimpleRank);
  assert.deepEqual(g.simpleroots, e.simpleRoots);
  assert.deepEqual(g.simplecoroots, e.simpleCoroots);
  if (e.frobenius) {
    assert.equal(uc.coset, input);
    assert.deepEqual(input.F, e.frobenius);
  } else assert.equal(uc.coset, undefined);
  const geometric = (c) => ({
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
    // Component labels and Springer indices are withheld until independently verified.
    assert.equal(c.componentClassNames, undefined);
    assert.equal(c.componentCharacterNames, undefined);
    // Literal exceptional supports, checked independently by Clifford multiplication.
    const cyclic =
      e.family.startsWith('spin') &&
      (e.dimension === 10
        ? ['5221', '91', '73']
        : e.dimension === 14
          ? ['(13,1)', '(11,3)', '95', '9221', '7322', '5441', '522221']
          : []
      ).includes(c.name);
    assert.deepEqual(
      c.componentGroupInvariantFactors,
      cyclic ? [4] : (source.invariantFactors ?? undefined),
    );
    if (cyclic) assert.deepEqual(source.invariantFactors, [2, 2]);
  }
  assert.throws(() => uc.springerSeries, /Springer metadata/);
  assert.throws(() => uc.rationalClasses, /Rational-class metadata/);
  assert.throws(() => uc.rationalClassNames, /Rational-class metadata/);
  return {
    classes: uc.classes.length,
    covers: uc.closureCovers.reduce((n, row) => n + row.length, 0),
  };
}
