import assert from 'node:assert/strict';
import type {
  MixedClass,
  MixedClasses,
  MixedUnipotentClass,
  RootDatum,
  RootDatumSubcoset,
} from '../../src/index.js';
import type { FixtureAPI } from './FixtureAPI.ts';
import type { OracleFixtureMap } from './OracleFixtureTypes.ts';
import { readFixture } from './FixtureIO.ts';

export type DeligneLusztigSpCase =
  OracleFixtureMap['value-deligne-lusztig-sp.json']['cases'][number];

export interface SymplecticMixedInput {
  readonly group: RootDatum;
  readonly mixed: MixedClasses;
  readonly selected: MixedClass;
  readonly representative: MixedUnipotentClass;
  readonly torus: RootDatumSubcoset;
}

/** Independent complete/partial isotropic flags, with both rational transvection labels. */
export function deligneLusztigSpFixture(): OracleFixtureMap['value-deligne-lusztig-sp.json'] {
  return readFixture(
    'value-deligne-lusztig-sp.json',
    new URL('./oracles/value-deligne-lusztig-sp.json', import.meta.url),
  );
}

/** Select the prescribed rational transvection before evaluating any Green table. */
export function deligneLusztigSpInput(
  api: FixtureAPI,
  c: DeligneLusztigSpCase,
): SymplecticMixedInput {
  const group = api.rootdatum(c.family, c.dimension);
  const point = api.ss(
    group,
    c.coordinates.map((phase) => {
      if (phase === '0') {
        return 0;
      }
      assert.equal(phase, '1/2');
      return new api.Rational(1, 2);
    }),
  );
  assert(group.simpleroots.every((root) => point.evaluate(root).equals(0)));
  const splitting = api.rationalSemisimpleClasses(group, point, c.fieldSize);
  assert.equal(splitting.classes.length, 1);
  assert.equal(splitting.centralizer.componentGroupOrder, 1n);
  const mixed = api.mixedClasses(splitting);
  const geometricIndex = mixed.unipotentClasses.classes.findIndex(
    (cl) => JSON.stringify(cl.partition) === JSON.stringify(c.partition),
  );
  assert(geometricIndex >= 0);
  const rational = mixed.connectedClasses.filter((cl) => cl.geometricIndex === geometricIndex);
  assert.equal(rational.length, 2);
  const representative = rational.find((cl) => cl.componentIndex === c.componentIndex);
  assert(representative !== undefined);
  assert.equal(representative.name, c.columnName);
  const selected = mixed.classes.find((cl) => cl.members.includes(representative));
  assert(selected !== undefined);
  assert.deepEqual(selected.members, [representative]);
  const torus = api.subspets(group, [], c.torusWord);
  assert.deepEqual(torus.F, c.torusFrobenius);
  return { group, mixed, selected, representative, torus };
}

/** Compare exact Green coefficients, central character phase, labels and the final mixed value. */
export function verifyDeligneLusztigSpCase(api: FixtureAPI, c: DeligneLusztigSpCase): void {
  const { group, mixed, selected, representative, torus } = deligneLusztigSpInput(api, c);
  const result = api.deligneLusztigMixedValue(mixed, torus, selected, {
    character: c.character,
  });
  assert.equal(result.mixedClass, selected);
  assert.equal(result.representative, representative);
  assert.equal(result.intersection.W, group);
  assert.equal(result.intersection.torusOrder.toString(), c.torusOrder);
  assert.equal(result.intersection.points.length, 1);
  assert.equal(result.terms.length, 1);
  assert.deepEqual(result.value.toCanonical(1), c.expected);
  const term = result.terms[0];
  assert.deepEqual(term.point.point.toJSON(), c.coordinates);
  assert.equal(term.transport.componentIndex, 0);
  assert.deepEqual(term.transport.weylWord, []);
  assert.deepEqual(term.transport.relativeWord, c.torusWord);
  assert.equal(term.transport.centralizerTorus.parent, mixed.connectedCentralizer);
  assert.equal(term.transport.centralizerTorus.W.rank, group.rank);
  assert.equal(term.weight.toString(), '1');
  assert.deepEqual(term.theta.toCanonical(1), c.theta);
  assert.deepEqual(term.green.toCanonical(1), c.green);
  assert.equal(term.greenValue.toBigInt(), BigInt(c.expected[0]) * BigInt(c.theta[0]));
  assert.deepEqual(term.contribution.toCanonical(1), c.expected);
  assert(Object.isFrozen(result) && Object.isFrozen(result.terms));
}

/** The existing table is checked against independent expectations separately from row lookup. */
export function verifyExistingSymplecticGreen(api: FixtureAPI, c: DeligneLusztigSpCase): void {
  const { mixed, representative } = deligneLusztigSpInput(api, c);
  const table = api.greenTable(mixed.unipotentClasses, { exact: true, fieldSize: c.fieldSize });
  const expected = JSON.stringify([c.positiveCycles, c.negativeCycles]);
  const row = table.rowBipartitions?.findIndex((pair) => JSON.stringify(pair) === expected);
  assert(row !== undefined && row >= 0);
  const column = table.classes.findIndex(
    ([cl, component]) =>
      cl === representative.geometricIndex && component === representative.componentIndex,
  );
  assert(column >= 0);
  assert.deepEqual(table.scalar[row][column].toCanonical(1), c.green);
}
