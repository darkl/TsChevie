import assert from 'node:assert/strict';
import type { FixtureAPI } from './FixtureAPI.ts';
import { readFixture } from './FixtureIO.ts';
import type { OracleFixtureMap } from './OracleFixtureTypes.ts';

export type SemisimpleEnumerationFixture = OracleFixtureMap['semisimple-enumeration.json'];
export type SemisimpleEnumerationCase = SemisimpleEnumerationFixture['cases'][number];

/** Independent finite-field conjugacy classes and their exact spectral identities. */
export function semisimpleEnumerationFixture(): SemisimpleEnumerationFixture {
  return readFixture(
    'semisimple-enumeration.json',
    new URL('./oracles/semisimple-enumeration.json', import.meta.url),
  );
}

/** Match every rational class by geometric phases and its actual Frobenius, before comparing orders. */
export function verifySemisimpleEnumerationCase(
  api: FixtureAPI,
  c: SemisimpleEnumerationCase,
): void {
  const W = new api.RootDatum(c.simpleRoots, c.simpleCoroots, { rank: c.rank });
  const ambient = new api.RootDatumCoset(W, c.ambientFrobenius);
  const result = api.semisimpleClasses(ambient, c.fieldSize);
  assert.equal(result.W, W);
  assert.equal(result.ambient, ambient);
  assert.equal(result.fieldSize, BigInt(c.fieldSize));
  assert.equal(
    result.geometricClasses.length,
    c.geometricCount,
    `${c.name}: complete geometric count`,
  );
  assert.equal(result.classes.length, c.classes.length, `${c.name}: complete rational count`);
  assert.equal(new Set(result.classes.map((cl) => cl.label)).size, c.classes.length);
  const key = (coordinates: readonly string[]): string => JSON.stringify(coordinates);
  const expectedPoints = [...new Set(c.classes.map((cl) => key(cl.coordinates)))].sort();
  assert.deepEqual(
    result.geometricClasses.map((cl) => key(cl.element.toJSON())).sort(),
    expectedPoints,
  );

  const used = new Set<number>();
  for (const expected of c.classes) {
    const geometricIndex = result.geometricClasses.findIndex(
      (cl) => key(cl.element.toJSON()) === key(expected.coordinates),
    );
    assert(geometricIndex >= 0, `${c.name}: independent spectral class ${expected.id}`);
    const geometric = result.geometricClasses[geometricIndex];
    const connected = geometric.centralizer.connected;
    const expectedF = new api.RootDatumCoset(connected, expected.connectedFrobenius).F;
    const matches = result.classes.filter((cl) => {
      if (cl.geometricIndex !== geometricIndex) {
        return false;
      }
      // Match the finite-field eigenvalue action in the entire component
      // twisted class. Equal centralizer orders alone never identify a label.
      return cl.rationalClass.members.some((i) => {
        const component = geometric.centralizer.componentRepresentatives[i];
        const F = component.matrix.map((row) => geometric.connectedFrobenius.actCharacter(row));
        return JSON.stringify(F) === JSON.stringify(expectedF);
      });
    });
    assert.equal(matches.length, 1, `${c.name}: unique rational spectral identity ${expected.id}`);
    const cl = matches[0];
    assert(!used.has(cl.index), `${c.name}: distinct finite-group classes retain distinct labels`);
    used.add(cl.index);
    assert.equal(result.classes[cl.index], cl);
    assert.equal(cl.element, geometric.element);
    assert(geometric.classes.includes(cl.rationalClass));
    assert.equal(cl.element.order, BigInt(expected.elementOrder));
    assert.equal(cl.rationalClass.centralizerOrder, BigInt(expected.centralizerOrder));
    assert.equal(BigInt(c.groupOrder) % cl.rationalClass.centralizerOrder, 0n);
  }
  assert.equal(
    used.size,
    result.classes.length,
    `${c.name}: every rational class occurs exactly once`,
  );
  for (const geometric of result.geometricClasses) {
    assert(geometric.frobeniusImage.act(geometric.transporter).equals(geometric.element));
  }
  for (const torus of result.tori) {
    assert.equal(torus.coset.parent, ambient);
    assert.equal(torus.coset.W.rank, W.rank);
    assert.equal(torus.coset.W.semisimpleRank, 0);
    assert.equal(
      torus.invariants.reduce((product, d) => product * d, 1n),
      torus.order,
    );
  }
}

/** Check the complete committed finite-group oracle through source or installed exports. */
export function verifySemisimpleEnumerationFixtures(api: FixtureAPI): void {
  const fixture = semisimpleEnumerationFixture();
  assert.equal(fixture.schema, 'semisimple-enumeration-v1');
  assert.equal(fixture.source.kind, 'independent-finite-groups');
  assert.equal(fixture.source.license, 'MIT');
  assert.equal(fixture.cases.length, 13);
  assert.equal(
    fixture.cases.reduce((sum, c) => sum + c.classes.length, 0),
    88,
  );
  for (const c of fixture.cases) {
    verifySemisimpleEnumerationCase(api, c);
  }
}
