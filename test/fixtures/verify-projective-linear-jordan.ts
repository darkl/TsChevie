import assert from 'node:assert/strict';
import type { FixtureAPI } from './FixtureAPI.ts';
import { canonicalPolynomial } from './canonical.ts';

/** Changing one size-two partition kills the component swap of two opposite eigenspaces. */
export function verifyProjectiveJordanDescent(api: FixtureAPI): void {
  const G = api.rootdatum('pgl', 4);
  const catalog = api.projectiveLinearClassTypes(G, { scope: 'all' });
  assert.equal(catalog.scope, 'all');
  assert.equal(catalog.group, G);
  const equal = catalog.classInfo({
    primary: [
      { degree: 1, partition: [2] },
      { degree: 1, partition: [2] },
    ],
    scalarOrder: 2,
  });
  const broken = catalog.classInfo({
    primary: [
      { degree: 1, partition: [2] },
      { degree: 1, partition: [1, 1] },
    ],
    scalarOrder: 1,
  });
  const impossible = catalog.classInfo({ ...broken.profile, scalarOrder: 2 });
  assert.deepEqual(
    equal.classMultiplicity.terms.map((t) => [t.order, canonicalPolynomial(t.polynomial)]),
    [[2, [[0, '1', '0']]]],
  );
  assert.deepEqual(
    broken.classMultiplicity.terms.map((t) => [t.order, canonicalPolynomial(t.polynomial)]),
    [
      [
        1,
        [
          [0, '-2', '0'],
          [1, '1', '0'],
        ],
      ],
    ],
  );
  assert.equal(impossible.classExists(3), false);
  assert.equal(broken.classMultiplicity.evaluate(3).toBigInt(), 1n);
  assert.equal(broken.classMultiplicity.evaluate(5).toBigInt(), 3n);
  assert.deepEqual(canonicalPolynomial(equal.centralizerOrder), [
    [2, '-2', '0'],
    [3, '2', '0'],
  ]);
  assert.deepEqual(canonicalPolynomial(broken.centralizerOrder), [
    [2, '1', '0'],
    [3, '-1', '0'],
    [4, '-1', '0'],
    [5, '1', '0'],
  ]);
  const at = { fieldSize: 3, eigenvalues: { x1: 0, x2: new api.Rational(1, 2) } };
  const a = equal.rationalRepresentative(at);
  const b = broken.rationalRepresentative(at);
  for (const r of [a, b]) {
    assert.equal(r.element.W, G);
    assert.equal(r.semisimpleScalarStabilizer.geometricOrder, 2);
    assert.equal(r.semisimpleScalarStabilizer.rationalOrder, 2);
    assert.equal(r.connectedCentralizer.W.semisimpleRank, 2);
    assert.equal(r.semisimpleCentralizerOrder, 2304n);
  }
  assert.equal(a.scalarStabilizer.rationalOrder, 2);
  assert.equal(b.scalarStabilizer.rationalOrder, 1);
  assert.equal(b.scalarStabilizer.geometricOrder, 1);
  assert.equal(a.centralizerOrder, 36n);
  assert.equal(b.centralizerOrder, 144n);
  assert.equal(a.classSize, 336960n);
  assert.equal(b.classSize, 84240n);
  assert.notEqual(a.rationalKey, b.rationalKey);
  assert(broken.semisimplePart(at).equals(b.element));
  const shifted = broken.rationalRepresentative({
    ...at,
    eigenvalues: { x1: new api.Rational(1, 2), x2: 0 },
  });
  assert.equal(shifted.rationalKey, b.rationalKey);
  assert.throws(() => impossible.semisimplePart(at), /scalar/);

  const six = api.projectiveLinearClassTypes(api.rootdatum('pgl', 6), { scope: 'all' });
  const profile = {
    primary: [
      { degree: 1, partition: [2] },
      { degree: 1, partition: [2] },
      { degree: 1, partition: [1, 1] },
    ],
    scalarOrder: 1,
  };
  const varied = six.classInfo(profile);
  const c = varied.rationalRepresentative({
    fieldSize: 4,
    eigenvalues: { x1: 0, x2: new api.Rational(1, 3), x3: new api.Rational(2, 3) },
  });
  assert.equal(varied.classMultiplicity.evaluate(4).toBigInt(), 1n);
  assert.equal(c.semisimpleScalarStabilizer.rationalOrder, 3);
  assert.equal(c.scalarStabilizer.rationalOrder, 1);
  assert.equal(c.centralizerOrder, 8640n);
}

/** A repeated quadratic primary exchanges two rank-one centralizer factors over F9. */
export function verifyProjectiveJordanFrobenius(api: FixtureAPI): void {
  const G = api.rootdatum('pgl', 4);
  const catalog = api.projectiveLinearClassTypes(G, { scope: 'all' });
  const family = catalog.classInfo({ primary: [{ degree: 2, partition: [2] }], scalarOrder: 1 });
  const at = { fieldSize: 3, eigenvalues: { x1: new api.Rational(1, 8) } };
  const r = family.rationalRepresentative(at);
  assert.equal(r.connectedCentralizer.parent, catalog.coset);
  assert.equal(r.connectedCentralizer.W.semisimpleRank, 2);
  assert.equal(r.connectedCentralizer.W.components.length, 2);
  assert.equal(r.centralizerOrder, 36n);
  assert.equal(r.semisimpleCentralizerOrder, 2880n);
  assert.deepEqual(r.unipotentPartitions, [[2], [2]]);
  assert.equal(r.eigenvaluePhases.length, 2);
  assert(r.element.pow(3).act(r.frobeniusWord).equals(r.element));
  const again = family.rationalRepresentative({
    fieldSize: 3,
    eigenvalues: { x1: new api.Rational(3, 8) },
  });
  assert.equal(again.rationalKey, r.rationalKey);
  assert.equal(api.centralizer(G, r.element).connected.semisimpleRank, 2);
}
