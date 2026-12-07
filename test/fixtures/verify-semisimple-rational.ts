import assert from 'node:assert/strict';
import type { FixtureAPI } from './FixtureAPI.ts';
import type { OracleFixtureMap } from './OracleFixtureTypes.ts';
import { readFixture } from './FixtureIO.ts';
import { canonicalPolynomial } from './canonical.ts';
import { forkRevision, forkUrl } from './verify.ts';

export type Pgl3RationalFixture = OracleFixtureMap['semisimple-rational-pgl3.json'];
export type Pgl3RationalCase = Pgl3RationalFixture['cases'][number];

/** Read independent projective matrix centralizers and exact Galois torus actions. */
export function pgl3RationalFixture(): Pgl3RationalFixture {
  return readFixture(
    'semisimple-rational-pgl3.json',
    new URL('./oracles/semisimple-rational-pgl3.json', import.meta.url),
  );
}

/** Match the actual Galois matrix to a twisted component class, retaining its distinct label. */
export function verifyPgl3RationalCase(api: FixtureAPI, c: Pgl3RationalCase): string {
  const W = api.coxgroup('A', 2);
  const s = api.ss(W, [new api.Rational(1, 3), new api.Rational(1, 3)]);
  const result = api.rationalSemisimpleClasses(W, s, c.fieldSize);
  assert.equal(result.W, W);
  assert.equal(result.element, s);
  assert(result.frobeniusImage.act(result.transporter).equals(s));
  assert.equal(result.centralizer.connected.semisimpleRank, 0);
  assert.equal(result.connectedFrobenius.phi.length, 0);
  assert.equal(result.centralizer.componentGroupOrder, 3n);
  assert.equal(result.classes.length, Number(c.componentFixedOrder));
  assert.equal(
    result.componentAction.filter((image, i) => image === i).length,
    Number(c.componentFixedOrder),
  );
  const components = result.centralizer.componentRepresentatives;
  const component = components.findIndex((a) => {
    const F = a.matrix.map((row) => result.connectedFrobenius.actCharacter(row));
    return JSON.stringify(F) === JSON.stringify(c.connectedFrobenius);
  });
  assert(
    component >= 0,
    `${c.name}: exact finite-field Galois action occurs in the component coset`,
  );
  const matches = result.classes.filter((a) => a.members.includes(component));
  assert.equal(matches.length, 1);
  const cl = matches[0];
  assert.equal(cl.componentCentralizerOrder, BigInt(c.componentFixedOrder));
  assert.equal(cl.connectedOrder, BigInt(c.connectedOrder));
  assert.equal(cl.centralizerOrder, BigInt(c.centralizerOrder));
  assert.deepEqual(canonicalPolynomial(cl.connectedOrderPolynomial), c.connectedOrderPolynomial);
  assert.deepEqual(
    canonicalPolynomial(cl.centralizerOrderPolynomial),
    c.centralizerOrderPolynomial,
  );
  assert.deepEqual(
    cl.connectedFrobenius.F,
    cl.representative.matrix.map((row) => result.connectedFrobenius.actCharacter(row)),
  );
  assert.equal(cl.connectedFrobenius.W, result.centralizer.connected);
  return cl.label;
}

/** Compare all independent finite-field classes through source or installed public exports. */
export function verifyPgl3RationalFixtures(api: FixtureAPI): void {
  const fixture = pgl3RationalFixture();
  assert.equal(fixture.schema, 'semisimple-rational-pgl3-v1');
  assert.equal(fixture.source.kind, 'independent-finite-field-linear-algebra');
  assert.equal(fixture.source.license, 'MIT');
  assert.deepEqual(
    fixture.cases.map((c) => c.centralizerOrder),
    ['3', '27', '63', '63'],
  );
  const labels = fixture.cases.map((c) => verifyPgl3RationalCase(api, c));
  assert.equal(
    new Set(labels.slice(1)).size,
    3,
    'The two order-63 classes retain distinct rational labels',
  );
}

export type SemisimpleRationalFixture = OracleFixtureMap['semisimple-rational.json'];
export type SemisimpleRationalCase = SemisimpleRationalFixture['cases'][number];

/** Read complete native component actions, twisted classes and exact connected-order polynomials. */
export function semisimpleRationalFixture(): SemisimpleRationalFixture {
  return readFixture(
    'semisimple-rational.json',
    new URL('./oracles/semisimple-rational.json', import.meta.url),
  );
}

function matrixKey(matrix: readonly (readonly number[])[]): string {
  return JSON.stringify(matrix);
}

/** Compare every labeled twisted component class and its full centralizer Frobenius. */
export function verifySemisimpleRationalCase(api: FixtureAPI, c: SemisimpleRationalCase): void {
  const W = new api.RootDatum(c.simpleRoots, c.simpleCoroots, { rank: c.rank });
  const ambient = new api.RootDatumCoset(W, c.ambientFrobenius);
  const coordinates = c.coordinates.map((x) => {
    const [n, d = '1'] = x.split('/');
    return new api.Rational(BigInt(n), BigInt(d));
  });
  const s = api.ss(W, coordinates);
  const result = api.rationalSemisimpleClasses(ambient, s, c.fieldSize, {
    transporter: c.transporterWord,
  });
  assert.equal(result.ambient, ambient);
  assert.equal(result.W, W);
  assert.equal(result.element, s);
  assert.deepEqual(result.frobeniusImage.toJSON(), c.frobeniusImage);
  assert(result.frobeniusImage.act(result.transporter).equals(s));
  assert.deepEqual(result.transportedFrobenius, c.transportedFrobenius);
  assert.deepEqual(result.connectedFrobenius.F, c.connectedFrobenius);
  assert.deepEqual(result.centralizer.simpleRootIndices, c.simpleRootIndices);
  assert.deepEqual(result.centralizer.connected.simpleroots, c.connectedSimpleRoots);
  assert.deepEqual(result.centralizer.connected.simplecoroots, c.connectedSimpleCoroots);
  const components = result.centralizer.componentRepresentatives;
  const actions = components.map((a, i) => ({
    matrix: a.matrix,
    image: components[result.componentAction[i]].matrix,
  }));
  actions.sort((a, b) => matrixKey(a.matrix).localeCompare(matrixKey(b.matrix), 'en'));
  const expectedActions = [...c.componentActions].sort((a, b) =>
    matrixKey(a.matrix).localeCompare(matrixKey(b.matrix), 'en'),
  );
  assert.deepEqual(
    actions,
    expectedActions,
    `${c.name}: native Frobenius on the full component group`,
  );
  assert.equal(result.classes.length, c.classes.length);
  const used = new Set<number>();
  for (const cl of result.classes) {
    const expected = c.classes.find(
      (a) => matrixKey(a.representative) === matrixKey(cl.representative.matrix),
    );
    assert(expected !== undefined, `${c.name}: native canonical component representative`);
    assert.equal(cl.label, JSON.stringify(expected.labelWord));
    assert.equal(cl.representative, components[cl.componentIndex]);
    assert.deepEqual(cl.connectedFrobenius.F, expected.connectedFrobenius);
    assert.equal(cl.connectedFrobenius.W, result.centralizer.connected);
    assert.equal(cl.componentCentralizerOrder, BigInt(expected.componentCentralizerOrder));
    assert.equal(cl.connectedOrder, BigInt(expected.connectedOrder));
    assert.equal(cl.centralizerOrder, BigInt(expected.centralizerOrder));
    assert.deepEqual(
      canonicalPolynomial(cl.connectedOrderPolynomial),
      expected.connectedOrderPolynomial,
      `${c.name}: connected order coefficients`,
    );
    assert.deepEqual(
      canonicalPolynomial(cl.centralizerOrderPolynomial),
      expected.centralizerOrderPolynomial,
      `${c.name}: full order coefficients`,
    );
    const members = cl.members.map((i) => matrixKey(components[i].matrix)).sort();
    assert.deepEqual(members, expected.members.map(matrixKey).sort());
    for (const i of cl.members) {
      assert(!used.has(i), `${c.name}: rational classes remain disjoint`);
      used.add(i);
    }
  }
  assert.equal(used.size, components.length);

  // The computed transporter can differ from the supplied reference by a
  // component cocycle. Compare the full aF sets, retaining this affine change
  // of labels rather than identifying classes by their centralizer types.
  const computed = api.rationalSemisimpleClasses(ambient, s, c.fieldSize);
  const referenceBase = new api.RootDatumCoset(
    computed.centralizer.connected,
    c.connectedFrobenius,
  );
  const expectedSets = c.classes.map((cl) => ({
    cl,
    key: cl.members
      .map((a) => matrixKey(a.map((row) => referenceBase.actCharacter(row))))
      .sort()
      .join(';'),
  }));
  assert.equal(computed.classes.length, c.classes.length);
  for (const cl of computed.classes) {
    const key = cl.members
      .map((i) =>
        matrixKey(
          computed.centralizer.componentRepresentatives[i].matrix.map((row) =>
            computed.connectedFrobenius.actCharacter(row),
          ),
        ),
      )
      .sort()
      .join(';');
    const expected = expectedSets.find((entry) => entry.key === key);
    assert(
      expected !== undefined,
      `${c.name}: computed transporter preserves the exact rational Frobenius coset`,
    );
    assert.deepEqual(
      canonicalPolynomial(cl.centralizerOrderPolynomial),
      expected.cl.centralizerOrderPolynomial,
    );
    assert.equal(cl.centralizerOrder, BigInt(expected.cl.centralizerOrder));
  }
}

/** Check native provenance and all stored exact rational-descent cases. */
export function verifySemisimpleRationalFixtures(api: FixtureAPI): void {
  const fixture = semisimpleRationalFixture();
  assert.equal(fixture.schema, 'chevie-semisimple-rational-v1');
  assert.equal(fixture.source.revision, forkRevision);
  assert.equal(fixture.source.url, forkUrl);
  assert.equal(fixture.source.license, 'MIT');
  assert.equal(fixture.cases.length, 20);
  assert.deepEqual(
    fixture.sourceFiles.map((f) => f.path),
    [
      'src/Semisimple.jl',
      'src/Rootdata.jl',
      'src/Cosets.jl',
      'src/PermRoot.jl',
      'src/Weyl.jl',
      'src/CoxGroups.jl',
    ],
  );
  assert(fixture.sourceFiles.every((f) => /^[0-9a-f]{64}$/.test(f.sha256)));
  for (const c of fixture.cases) {
    verifySemisimpleRationalCase(api, c);
  }
}
