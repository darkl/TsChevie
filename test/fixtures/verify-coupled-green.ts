import assert from 'node:assert/strict';
import type { FixtureAPI } from './FixtureAPI.ts';
import type { OracleFixtureMap } from './OracleFixtureTypes.ts';
import type { RootDatum } from '../../src/rootdata/RootDatum.js';
import type { RootDatumCoset } from '../../src/rootdata/RootDatumCoset.js';
import { readFixture } from './FixtureIO.ts';
import { canonicalPolynomial } from './canonical.ts';

type Fixture = OracleFixtureMap['value-central-torus-green.json'];
export type CoupledGreenCase = Fixture['cases'][number];

/** Independent flag and ordinary Springer formulas, stored coefficient by coefficient. */
export function coupledGreenFixture(): Fixture {
  return readFixture(
    'value-central-torus-green.json',
    new URL('./oracles/value-central-torus-green.json', import.meta.url),
  );
}

/** Embedded block centralizer in the original PGL lattice, with identity root Frobenius. */
export function coupledGreenInput(api: FixtureAPI, entry: CoupledGreenCase): RootDatumCoset {
  const W = api.rootdatum(
    'pgl',
    entry.blockDimensions.reduce((a, b) => a + b, 0),
  );
  let offset = 0;
  const roots: number[] = [];
  for (const dimension of entry.blockDimensions) {
    for (let i = 0; i < dimension - 1; i++) {
      roots.push(offset + i);
    }
    offset += dimension;
  }
  return api.subspets(W, roots);
}

/** Check both exact value and local-system columns; every component here is trivial. */
export function verifyCoupledGreenCase(
  api: FixtureAPI,
  entry: CoupledGreenCase,
  input: RootDatum | RootDatumCoset = coupledGreenInput(api, entry),
  kind: 'green' | 'unipotent' = 'green',
): void {
  const uc = api.unipotentClasses(input, 0);
  let table;
  if (kind === 'green') {
    table = api.greenTable(uc, { exact: true });
  } else {
    table = api.unipotentValues(uc, { exact: true });
  }
  let group: RootDatum;
  if (input instanceof api.RootDatumCoset) {
    group = input.W;
    assert.equal(uc.coset, input);
  } else {
    group = input;
  }
  assert.equal(table.uc, uc);
  assert.equal(uc.group, group);
  assert.deepEqual(table.rowNames, entry.rowNames);
  assert.deepEqual(table.columnNames, entry.columnNames);
  assert.deepEqual(table.factorRows, entry.factorRows);
  assert.deepEqual(table.classes, entry.rationalClasses);
  assert.deepEqual(uc.rationalClassesAt(entry.fieldSize), entry.rationalClasses);
  assert(uc.classes.every((c) => c.componentGroupOrder === 1));
  const local = uc.springerSeries.flatMap((s) => s.localSystems);
  assert.deepEqual(
    [...local].sort((a, b) => a[0] - b[0]),
    entry.localSystems,
  );
  const actual = table.scalar.map((r) => r.map((p) => p.toCanonical(1)));
  assert.deepEqual(actual, entry[kind], entry.name + ': complete rational columns');
  const localColumns = entry.localSystems.map(([c, a]) => {
    assert.equal(a, 0);
    return table.classes.findIndex(([g, component]) => g === c && component === 0);
  });
  assert(localColumns.every((c) => c >= 0));
  let localExpected = entry.localGreen;
  if (kind === 'unipotent') {
    localExpected = entry.localUnipotent;
  }
  assert.deepEqual(
    table.scalar.map((r) => localColumns.map((c) => r[c].toCanonical(1))),
    localExpected,
    entry.name + ': local-system columns',
  );
  assert.deepEqual(
    table.cardClass.map((p) => canonicalPolynomial(p).map(([e, a]) => [2 * e, [a]])),
    entry.classSizes,
  );
  let rational;
  if (kind === 'green') {
    rational = api.greenTable(uc);
  } else {
    rational = api.unipotentValues(uc);
  }
  assert.deepEqual(
    rational.scalar.map((r) => r.map((p) => canonicalPolynomial(p).map(([e, a]) => [2 * e, [a]]))),
    entry[kind],
  );
  assert(Object.isFrozen(table) && Object.isFrozen(table.scalar));
}

/** Keep the two PGL4 component transports attached to their different Green rows. */
export function verifyMixedInvolutionGreen(api: FixtureAPI): void {
  const fixture = coupledGreenFixture();
  const W = api.rootdatum('pgl', 4);
  const splitting = api.rationalSemisimpleClasses(W, api.ss(W, [0, new api.Rational(1, 2), 0]), 3);
  const mixed = api.mixedClasses(splitting);
  const table = api.greenTable(mixed.unipotentClasses, { exact: true });
  const intersection = api.semisimpleTorusIntersection(
    splitting,
    api.subspets(W, [], fixture.mixedInvolution.torusWord),
  );
  assert.equal(intersection.points.length, 1);
  const transports = intersection.points[0].transports;
  assert.equal(transports.length, 2);
  const geometric = fixture.mixedInvolution.geometricClass;
  assert.deepEqual(
    mixed.unipotentClasses.typeAClassParameters?.[geometric].map((p) => p.partition),
    fixture.mixedInvolution.rootedPartitions,
  );
  const column = table.classes.findIndex(([c, a]) => c === geometric && a === 0);
  assert(column >= 0);
  for (const [i, expected] of fixture.mixedInvolution.transports.entries()) {
    const transport = transports[i];
    assert.equal(transport.componentIndex, expected.component);
    assert.deepEqual(transport.relativeWord, expected.relativeWord);
    const row = table.factorRows?.findIndex(
      (r) => JSON.stringify(r) === JSON.stringify(expected.factorRow),
    );
    assert(row !== undefined && row >= 0);
    // In this A1 x A1 frame a single relative reflection changes exactly its
    // own torus factor from split (row 0) to nonsplit (row 1).
    assert.deepEqual(
      expected.factorRow,
      [0, 1].map((j) => Number(transport.relativeWord.includes(j))),
    );
    assert.deepEqual(table.scalar[row][column].toCanonical(1), expected.value);
  }
  assert.deepEqual(
    api.semisimpleTorusIntersection(
      splitting,
      api.subspets(W, [], fixture.mixedInvolution.torusWord),
      1,
    ).points,
    [],
  );
}
