import assert from 'node:assert/strict';
import type { FixtureAPI } from './FixtureAPI.ts';
import { canonicalPolynomial } from './canonical.ts';

/** A norm-one component swap survives exactly when its two Jordan partitions agree. */
export function verifyProjectiveUnitaryJordanDescent(api: FixtureAPI): void {
  const input = api.rootdatum('psu', 4);
  const catalog = api.projectiveUnitaryClassTypes(input, { scope: 'all' });
  assert.equal(catalog.scope, 'all');
  assert.equal(catalog.coset, input);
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
    [[1, [[1, '1', '0']]]],
  );
  assert.equal(broken.classMultiplicity.evaluate(3).toBigInt(), 3n);
  assert.equal(broken.classMultiplicity.evaluate(5).toBigInt(), 5n);
  assert.equal(impossible.classExists(3), false);
  assert.deepEqual(canonicalPolynomial(equal.centralizerOrder), [
    [2, '2', '0'],
    [3, '2', '0'],
  ]);
  assert.deepEqual(canonicalPolynomial(broken.centralizerOrder), [
    [2, '-1', '0'],
    [3, '-1', '0'],
    [4, '1', '0'],
    [5, '1', '0'],
  ]);
  const at = { fieldSize: 3, eigenvalues: { x1: 0, x2: new api.Rational(1, 2) } };
  const a = equal.rationalRepresentative(at);
  const b = broken.rationalRepresentative(at);
  for (const r of [a, b]) {
    assert.equal(r.element.W, catalog.group);
    assert.equal(r.semisimpleScalarStabilizer.geometricOrder, 2);
    assert.equal(r.semisimpleScalarStabilizer.rationalOrder, 2);
    assert.equal(r.semisimpleCentralizerOrder, 4608n);
    assert.equal(r.connectedCentralizer.W.semisimpleRank, 2);
    assert.equal(r.connectedCentralizer.parent, catalog.coset);
  }
  assert.equal(a.scalarStabilizer.rationalOrder, 2);
  assert.equal(b.scalarStabilizer.rationalOrder, 1);
  assert.equal(b.scalarStabilizer.geometricOrder, 1);
  assert.equal(a.centralizerOrder, 72n);
  assert.equal(b.centralizerOrder, 288n);
  assert.equal(a.classSize, 181440n);
  assert.equal(b.classSize, 45360n);
  assert.notEqual(a.rationalKey, b.rationalKey);
  assert(broken.semisimplePart(at).equals(b.element));
  assert.equal(broken.semisimpleScalarStabilizer(at).rationalOrder, 2);
  const shifted = broken.rationalRepresentative({
    fieldSize: 3,
    eigenvalues: { x1: new api.Rational(1, 4), x2: new api.Rational(3, 4) },
  });
  assert.equal(shifted.rationalKey, b.rationalKey);
  assert.throws(() => impossible.semisimplePart(at), /scalar/);
  const higher = api.projectiveUnitaryClassTypes(api.rootdatum('psu', 6), { scope: 'all' });
  const varied = higher.classInfo({
    primary: [
      { degree: 1, partition: [2] },
      { degree: 1, partition: [2] },
      { degree: 1, partition: [1, 1] },
    ],
    scalarOrder: 1,
  });
  const c = varied.rationalRepresentative({
    fieldSize: 2,
    eigenvalues: { x1: 0, x2: new api.Rational(1, 3), x3: new api.Rational(2, 3) },
  });
  assert.equal(varied.classMultiplicity.evaluate(2).toBigInt(), 1n);
  assert.equal(c.semisimpleScalarStabilizer.rationalOrder, 3);
  assert.equal(c.scalarStabilizer.rationalOrder, 1);
  assert.equal(c.centralizerOrder, 216n);
  assert.equal(c.semisimpleCentralizerOrder, 5832n);
}

/** Even primary degrees give exchanged linear blocks, odd degrees give unitary return maps. */
export function verifyProjectiveUnitaryJordanFrobenius(api: FixtureAPI): void {
  for (const [n, degree, q, phase, scalarOrder, center, semisimple] of [
    [4, 2, 3, 8, 2, 36n, 2880n],
    [6, 3, 2, 9, 3, 72n, 4536n],
  ] as const) {
    const catalog = api.projectiveUnitaryClassTypes(api.rootdatum('psu', n), { scope: 'all' });
    const family = catalog.classInfo({ primary: [{ degree, partition: [2] }], scalarOrder });
    const at = { fieldSize: q, eigenvalues: { x1: new api.Rational(1, phase) } };
    const r = family.rationalRepresentative(at);
    assert.equal(r.connectedCentralizer.parent, catalog.coset);
    assert.equal(r.connectedCentralizer.W.semisimpleRank, degree);
    assert.equal(r.connectedCentralizer.W.components.length, degree);
    assert.equal(r.centralizerOrder, center);
    assert.equal(r.semisimpleCentralizerOrder, semisimple);
    assert.deepEqual(
      r.unipotentPartitions,
      Array.from({ length: degree }, () => [2]),
    );
    assert.equal(r.eigenvaluePhases.length, degree);
    assert(r.element.pow(q).pullback(catalog.coset.F).act(r.frobeniusWord).equals(r.element));
    assert(r.element.pow(q).pullback(r.connectedCentralizer.inputF).equals(r.element));
    assert(r.element.pow(q).pullback(r.connectedCentralizer.F).equals(r.element));
    const remade = family.rationalRepresentative({
      fieldSize: q,
      eigenvalues: { x1: new api.Rational(-q, phase) },
    });
    assert.equal(remade.rationalKey, r.rationalKey);
    assert.equal(api.centralizer(catalog.group, r.element).connected.semisimpleRank, degree);
  }
}
