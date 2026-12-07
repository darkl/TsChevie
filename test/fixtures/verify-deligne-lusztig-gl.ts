import assert from 'node:assert/strict';
import type { GeneralLinearClassType } from '../../src/index.js';
import type { FixtureAPI } from './FixtureAPI.ts';
import { readFixture } from './FixtureIO.ts';
import type { OracleFixtureMap } from './OracleFixtureTypes.ts';
import { forkRevision, forkUrl } from './verify.ts';

export type DeligneLusztigGLCase = OracleFixtureMap['deligne-lusztig-gl.json']['cases'][number];

export function verifyDeligneLusztigGLInventory(
  f: OracleFixtureMap['deligne-lusztig-gl.json'],
): void {
  assert.equal(f.schema, 'chevie-deligne-lusztig-gl-v1');
  assert.equal(f.source.revision, forkRevision);
  assert.equal(f.source.url, forkUrl);
  assert.equal(f.source.license, 'MIT');
  assert.equal(f.cyclotomicOrder, 1);
  assert.deepEqual(
    f.cases.map((c) => c.dimension),
    [1, 2, 3, 4, 5, 6, 8],
  );
  assert.deepEqual(
    f.cases.map((c) => c.classes.length),
    [1, 4, 8, 22, 42, 4, 3],
  );
}

export function verifyDeligneLusztigGLRow(
  api: FixtureAPI,
  c: DeligneLusztigGLCase,
  row: number,
): void {
  const G = api.rootdatum('gl', c.dimension);
  const character = api.deligneLusztigCharacter(G, c.torusWords[row]);
  assert.equal(character.group, G);
  assert.deepEqual(character.torusPartition, c.torusPartitions[row]);
  assert.deepEqual(character.twistWord, c.torusWords[row]);
  assert.equal(character.torus.rank, G.rank);
  assert.equal(character.torus.semisimpleRank, 0);
  assert.deepEqual(character.characterNames, c.characterNames);
  assert.deepEqual(character.decomposition.map(String), c.decomposition[row].map(String));
  assert.deepEqual(
    api.CyclotomicHalfPolynomial.of(character.degree).toCanonical(1),
    c.degrees[row],
  );
  assert.deepEqual(
    api.CyclotomicHalfPolynomial.of(character.groupOrder).toCanonical(1),
    c.groupOrder,
  );
  for (const cl of c.classes) {
    assert.deepEqual(
      api.CyclotomicHalfPolynomial.of(character.value(cl.parameter)).toCanonical(1),
      cl.values[row],
      'full Jordan-class value',
    );
    const info = character.classInfo(cl.parameter);
    assert.deepEqual(
      api.CyclotomicHalfPolynomial.of(info.centralizerOrder).toCanonical(1),
      cl.centralizer,
      'centralizer order',
    );
    assert.deepEqual(
      api.CyclotomicHalfPolynomial.of(info.classSize).toCanonical(1),
      cl.classSize,
      'individual class size',
    );
    assert.deepEqual(
      api.CyclotomicHalfPolynomial.of(info.classMultiplicity).toCanonical(1),
      cl.multiplicity,
      'number of actual classes',
    );
  }
  if (c.completeTypes) {
    const key = (p: GeneralLinearClassType): string =>
      p
        .map((v) => v.degree + ':' + v.partition.join(','))
        .sort()
        .join('|');
    const order = character.classTypes.map((t) =>
      c.classes.findIndex((cl) => key(t.parameter) === key(cl.parameter)),
    );
    assert.equal(order.length, c.classes.length);
    assert.equal(new Set(order).size, c.classes.length);
    assert(order.every((i) => i >= 0));
    assert.deepEqual(
      character.values.map((p) => api.CyclotomicHalfPolynomial.of(p).toCanonical(1)),
      order.map((i) => c.classes[i].values[row]),
    );
  }
  assert(Object.isFrozen(character) && Object.isFrozen(character.decomposition));
}

export function verifyDeligneLusztigGLFixtures(api: FixtureAPI): void {
  const f = readFixture(
    'deligne-lusztig-gl.json',
    new URL('./oracles/deligne-lusztig-gl.json', import.meta.url),
  );
  verifyDeligneLusztigGLInventory(f);
  for (const c of f.cases) {
    for (const [row] of c.torusPartitions.entries()) {
      verifyDeligneLusztigGLRow(api, c, row);
    }
  }
}
