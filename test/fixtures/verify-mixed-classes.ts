import assert from 'node:assert/strict';
import type { FixtureAPI } from './FixtureAPI.ts';
import type { RootDatum } from '../../src/rootdata/RootDatum.js';
import type { Matrix } from '../../src/algebra/Matrix.js';
import type { OracleFixtureMap } from './OracleFixtureTypes.ts';
import { readFixture } from './FixtureIO.ts';

export type MixedClassFixture = OracleFixtureMap['mixed-classes.json'];
export type MixedCase = MixedClassFixture['cases'][number];
export type MixedCatalog = ReturnType<FixtureAPI['mixedClasses']>;

type Splitting = ReturnType<FixtureAPI['rationalSemisimpleClasses']>;

/** Independent finite-matrix and cyclic-normalizer Jordan class fixtures. */
export function mixedClassFixture(): MixedClassFixture {
  return readFixture(
    'mixed-classes.json',
    new URL('./oracles/mixed-classes.json', import.meta.url),
  );
}

function rootsKey(roots: Matrix): string {
  return roots
    .map((root) => root.join(','))
    .sort()
    .join(';');
}

/** Preserve physical root blocks even when the paired simple roots are reordered. */
export function mixedFixtureInput(
  api: FixtureAPI,
  c: MixedCase,
  rootOrder?: readonly number[],
): { splitting: Splitting; rootBlocks: readonly Matrix[] } {
  let ambient = api.rootdatum(c.constructor, c.dimension);
  if (ambient instanceof api.ReeFrobenius) {
    throw new Error('The fixture requires an ordinary root datum');
  }
  let W: RootDatum;
  if (ambient instanceof api.RootDatumCoset) {
    W = ambient.W;
  } else {
    W = ambient;
  }
  if (!(W instanceof api.RootDatum)) {
    throw new Error('The fixture requires paired integral root data');
  }
  const rootBlocks = c.rootBlocks.map((block) => block.map((i) => W.simpleroots[i]));
  if (rootOrder !== undefined) {
    const changed = new api.RootDatum(
      rootOrder.map((i) => W.simpleroots[i]),
      rootOrder.map((i) => W.simplecoroots[i]),
      { rank: W.rank },
    );
    if (ambient instanceof api.RootDatumCoset) {
      ambient = new api.RootDatumCoset(changed, ambient.F);
    } else {
      ambient = changed;
    }
    W = changed;
  }
  const coordinates = c.coordinates.map((phase) => {
    const [n, d = '1'] = phase.split('/');
    return new api.Rational(BigInt(n), BigInt(d));
  });
  return {
    splitting: api.rationalSemisimpleClasses(ambient, api.ss(W, coordinates), c.fieldSize),
    rootBlocks,
  };
}

/** Rooted tuples distinguish class supports; the rational component index remains separate. */
export function mixedMemberKey(
  result: MixedCatalog,
  member: MixedCatalog['connectedClasses'][number],
  rootBlocks: readonly Matrix[],
): string {
  const parameters = result.unipotentClasses.typeAClassParameters?.[member.geometricIndex];
  assert(parameters !== undefined, 'Rooted type-A class parameters are part of the certificate');
  const partitions: (readonly number[] | undefined)[] = rootBlocks.map(() => undefined);
  for (const parameter of parameters) {
    const roots = parameter.rootIndices.map((i) => result.connectedCentralizer.W.simpleroots[i]);
    const index = rootBlocks.findIndex((block) => rootsKey(block) === rootsKey(roots));
    assert(index >= 0, 'The class parameter retains its actual embedded root block');
    assert(partitions[index] === undefined);
    partitions[index] = parameter.partition;
  }
  assert(partitions.every((partition) => partition !== undefined));
  return JSON.stringify([partitions, member.componentIndex]);
}

/** Compare the complete connected rational list and every certified component-fusion orbit. */
export function verifyMixedClassCase(
  api: FixtureAPI,
  c: MixedCase,
  rootOrder?: readonly number[],
): void {
  const { splitting, rootBlocks } = mixedFixtureInput(api, c, rootOrder);
  const selected = splitting.classes[c.semisimpleClassIndex];
  assert(selected !== undefined);
  assert.equal(selected.centralizerOrder, BigInt(c.fullSemisimpleCentralizerOrder));
  const result = api.mixedClasses(splitting, c.semisimpleClassIndex);
  assert.equal(result.semisimple, splitting);
  assert.equal(result.semisimpleClass, selected);
  assert.equal(result.connectedCentralizer, selected.connectedFrobenius);
  assert.equal(result.unipotentClasses.group, selected.connectedFrobenius.W);
  assert.equal(result.unipotentClasses.coset, selected.connectedFrobenius);
  assert.equal(result.fieldSize, BigInt(c.fieldSize));
  assert.equal(result.componentActions.length, Number(c.rationalComponentOrder));
  const pairs = result.unipotentClasses.rationalClassesAt(c.fieldSize);
  const names = result.unipotentClasses.rationalClassNamesAt(c.fieldSize);
  assert.equal(result.connectedClasses.length, pairs.length);
  for (const row of result.connectedClasses) {
    assert.deepEqual([row.geometricIndex, row.componentIndex], pairs[row.index]);
    assert.equal(row.name, names[row.index]);
  }
  const actualConnected = result.connectedClasses
    .map((row) => mixedMemberKey(result, row, rootBlocks))
    .sort();
  assert.deepEqual(actualConnected, c.connectedClasses);
  const actual = result.classes.map((cl) => ({
    members: cl.members.map((row) => mixedMemberKey(result, row, rootBlocks)).sort(),
    stabilizerOrder: String(cl.componentStabilizerOrder),
  }));
  const serialize = (record: {
    readonly members: readonly string[];
    readonly stabilizerOrder: string;
  }): string => JSON.stringify(record);
  assert.deepEqual(actual.map(serialize).sort(), c.mixedClasses.map(serialize).sort());
  const used = new Set<number>();
  for (const cl of result.classes) {
    assert.equal(cl.representative, cl.members[0]);
    assert.equal(
      cl.componentStabilizerOrder * BigInt(cl.members.length),
      BigInt(result.componentActions.length),
    );
    for (const member of cl.members) {
      assert.equal(member, result.connectedClasses[member.index]);
      assert(!used.has(member.index), 'Connected rational labels belong to one fusion orbit');
      used.add(member.index);
    }
  }
  assert.equal(used.size, result.connectedClasses.length);
  assert.equal(new Set(result.classes.map((cl) => cl.label)).size, result.classes.length);
  for (const action of result.componentActions) {
    assert.equal(
      action.representative,
      splitting.centralizer.componentRepresentatives[action.componentIndex],
    );
    assert.equal(new Set(action.permutation).size, result.connectedClasses.length);
    assert(action.permutation.every((i) => i >= 0 && i < result.connectedClasses.length));
  }
}

/** Exercise every independent Jordan-class case through source or installed public imports. */
export function verifyMixedClassFixtures(api: FixtureAPI): void {
  const fixture = mixedClassFixture();
  assert.equal(fixture.schema, 'mixed-classes-v1');
  assert.equal(fixture.source.kind, 'independent-finite-jordan-classes');
  assert.equal(fixture.source.license, 'MIT');
  assert.equal(fixture.cases.length, 20);
  assert.equal(
    fixture.cases.reduce((sum, c) => sum + c.connectedClasses.length, 0),
    110,
  );
  assert.equal(
    fixture.cases.reduce((sum, c) => sum + c.mixedClasses.length, 0),
    70,
  );
  for (const c of fixture.cases) {
    verifyMixedClassCase(api, c);
  }
}
