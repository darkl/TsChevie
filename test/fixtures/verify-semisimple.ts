import assert from 'node:assert/strict';
import type { FixtureAPI } from './FixtureAPI.ts';
import type { OracleFixtureMap } from './OracleFixtureTypes.ts';
import { readFixture } from './FixtureIO.ts';
import { forkRevision, forkUrl } from './verify.ts';

export type SemisimpleFixture = OracleFixtureMap['semisimple-elements.json'];
export type SemisimpleCase = SemisimpleFixture['cases'][number];

/** Read exact torsion coordinates, complete Weyl orbits and embedded centralizers. */
export function semisimpleFixture(): SemisimpleFixture {
  return readFixture(
    'semisimple-elements.json',
    new URL('./oracles/semisimple-elements.json', import.meta.url),
  );
}

/** Compare the full native geometric calculation in the caller's integral lattice basis. */
export function verifySemisimpleCase(api: FixtureAPI, c: SemisimpleCase): void {
  const W = new api.RootDatum(c.simpleRoots, c.simpleCoroots, { rank: c.rank });
  const fraction = (value: string): InstanceType<FixtureAPI['Rational']> => {
    const [n, d = '1'] = value.split('/');
    return new api.Rational(BigInt(n), BigInt(d));
  };
  const s = api.ss(W, c.inputCoordinates.map(fraction));
  assert.equal(s.W, W);
  assert.deepEqual(s.toJSON(), c.coordinates, `${c.name}: normalized phases`);
  assert.equal(s.order, BigInt(c.order));
  assert.deepEqual(W.roots, c.roots);
  assert.deepEqual(W.coroots, c.coroots);
  assert.deepEqual(
    W.roots.map((r) => s.evaluate(r).toString()),
    c.rootPhases,
    `${c.name}: all root phases`,
  );
  const points = api.orbit(W, s);
  assert.deepEqual(
    points.map((t) => t.toJSON()).sort((a, b) => a.join(',').localeCompare(b.join(','), 'en')),
    [...c.orbit].sort((a, b) => a.join(',').localeCompare(b.join(','), 'en')),
    `${c.name}: full Weyl orbit`,
  );
  for (const target of points) {
    const word = api.weylTransporter(W, s, target);
    assert(word !== undefined);
    assert(s.act(word).equals(target), `${c.name}: transporter direction`);
  }
  for (const action of c.actions) {
    assert.deepEqual(s.act(action.word).toJSON(), action.coordinates, `${c.name}: word pullback`);
    assert.deepEqual(
      s.pullback(action.matrix).toJSON(),
      action.coordinates,
      `${c.name}: matrix pullback`,
    );
  }
  if (c.pullback !== undefined) {
    assert.deepEqual(
      s.pullback(c.pullback.matrix).toJSON(),
      c.pullback.coordinates,
      `${c.name}: full Frobenius pullback`,
    );
  }
  const C = api.centralizer(W, s);
  assert.equal(C.W, W);
  assert.equal(C.element, s);
  const R = C.connected;
  const expected = c.connected;
  assert.equal(R.rank, W.rank);
  assert.deepEqual(C.simpleRootIndices, expected.simpleRootIndices);
  assert.deepEqual(C.rootInclusion, expected.rootInclusion);
  assert.deepEqual(R.simpleroots, expected.simpleRoots);
  assert.deepEqual(R.simplecoroots, expected.simpleCoroots);
  assert.deepEqual(R.cartan, expected.cartan);
  assert.deepEqual(R.roots, expected.roots);
  assert.deepEqual(R.coroots, expected.coroots);
  assert.equal(R.orderBigInt, BigInt(expected.weylOrder));
  const matrices = C.componentRepresentatives
    .map((r) => r.matrix)
    .sort((a, b) => JSON.stringify(a).localeCompare(JSON.stringify(b), 'en'));
  assert.deepEqual(
    matrices,
    [...c.componentMatrices].sort((a, b) =>
      JSON.stringify(a).localeCompare(JSON.stringify(b), 'en'),
    ),
    `${c.name}: complete component action`,
  );
  assert.equal(C.componentGroupOrder, BigInt(c.componentMatrices.length));
  assert.equal(C.weylGroupOrder, R.orderBigInt * C.componentGroupOrder);
  for (const representative of C.componentRepresentatives) {
    assert(s.act(representative.word).equals(s));
    assert.deepEqual(s.pullback(representative.matrix).toJSON(), s.toJSON());
    assert.deepEqual(
      C.simpleRootIndices.map((i) => representative.rootPermutation[i]).sort((a, b) => a - b),
      [...C.simpleRootIndices].sort((a, b) => a - b),
    );
  }
}

/** Verify provenance and every exact native coefficient through public package exports. */
export function verifySemisimpleFixtures(api: FixtureAPI): void {
  const fixture = semisimpleFixture();
  assert.equal(fixture.schema, 'chevie-semisimple-elements-v1');
  assert.equal(fixture.source.revision, forkRevision);
  assert.equal(fixture.source.url, forkUrl);
  assert.equal(fixture.source.license, 'MIT');
  assert.equal(fixture.cases.length, 14);
  assert.deepEqual(
    fixture.sourceFiles.map((f) => f.path),
    ['src/Semisimple.jl', 'src/Rootdata.jl', 'src/PermRoot.jl', 'src/Weyl.jl', 'src/CoxGroups.jl'],
  );
  assert(fixture.sourceFiles.every((f) => /^[0-9a-f]{64}$/.test(f.sha256)));
  for (const c of fixture.cases) {
    verifySemisimpleCase(api, c);
  }
}
