import assert from 'node:assert/strict';
import type { FixtureAPI } from './FixtureAPI.ts';
import { canonicalPolynomial } from './canonical.ts';

/** Three rational PGU3(2) classes retain their distinct lift labels and Frobenius. */
export function verifyProjectiveUnitaryLabels(api: FixtureAPI): void {
  const input = api.rootdatum('psu', 3);
  const catalog = api.projectiveUnitaryClassTypes(input);
  assert.equal(catalog.scope, 'regular');
  assert.equal(catalog.coset, input);
  assert.equal(catalog.group, catalog.coset.W);
  const split = catalog.classInfo({
    primary: Array.from({ length: 3 }, () => ({ degree: 1, partition: [1] })),
    scalarOrder: 3,
  });
  const cubic = catalog.classInfo({ primary: [{ degree: 3, partition: [1] }], scalarOrder: 3 });
  assert.deepEqual(canonicalPolynomial(split.centralizerOrder), [
    [0, '3', '0'],
    [1, '6', '0'],
    [2, '3', '0'],
  ]);
  assert.deepEqual(canonicalPolynomial(cubic.centralizerOrder), [
    [0, '3', '0'],
    [1, '-3', '0'],
    [2, '3', '0'],
  ]);
  assert.deepEqual(
    split.classMultiplicity.terms.map((t) => [t.order, canonicalPolynomial(t.polynomial)]),
    [[3, [[0, '1', '0']]]],
  );
  assert.deepEqual(
    cubic.classMultiplicity.terms.map((t) => [t.order, canonicalPolynomial(t.polynomial)]),
    [[3, [[0, '2', '0']]]],
  );
  assert.equal(split.classMultiplicity.evaluate(2).toBigInt(), 1n);
  assert.equal(cubic.classMultiplicity.evaluate(2).toBigInt(), 2n);
  const a = split.rationalRepresentative({
    fieldSize: 2,
    eigenvalues: { x1: 0, x2: new api.Rational(1, 3), x3: new api.Rational(2, 3) },
  });
  const b = cubic.rationalRepresentative({
    fieldSize: 2,
    eigenvalues: { x1: new api.Rational(1, 9) },
  });
  const c = cubic.rationalRepresentative({
    fieldSize: 2,
    eigenvalues: { x1: new api.Rational(2, 9) },
  });
  assert.deepEqual([a.centralizerOrder, b.centralizerOrder, c.centralizerOrder], [27n, 9n, 9n]);
  assert.deepEqual([a.classSize, b.classSize, c.classSize], [8n, 24n, 24n]);
  assert.equal(new Set([a.rationalKey, b.rationalKey, c.rationalKey]).size, 3);
  for (const r of [a, b, c]) {
    assert.equal(r.group, catalog.group);
    assert.equal(r.element.W, catalog.group);
    assert.equal(r.connectedCentralizer.parent, catalog.coset);
    assert.equal(r.connectedCentralizer.W.semisimpleRank, 0);
    assert.equal(r.scalarStabilizer.geometricOrder, 3);
    assert.equal(r.scalarStabilizer.rationalOrder, 3);
    assert.equal(r.scalarStabilizer.frobeniusPower, 1);
    assert(r.element.pow(2).pullback(catalog.coset.F).act(r.frobeniusWord).equals(r.element));
    assert(r.element.pow(2).pullback(r.connectedCentralizer.F).equals(r.element));
    assert.equal(api.centralizer(catalog.group, r.element).componentGroupOrder, 3n);
  }
  const repeated = cubic.rationalRepresentative({
    fieldSize: 2,
    eigenvalues: { x1: new api.Rational(7, 9) },
  });
  assert.equal(repeated.rationalKey, b.rationalKey);
  assert.equal(cubic.parameter.kind, 'projective-unitary');
  assert.equal(cubic.parameter.primary[0].element.field.degree, 6);
  assert.deepEqual(cubic.parameter.primary[0].element.constraints, [
    {
      kind: 'norm',
      value: cubic.parameter.primary[0].element.expression,
      fromDegree: 6,
      toDegree: 3,
      equals: { kind: 'constant', value: 1 },
    },
  ]);
}

/** Norm-one shifts and the -q component action differ from the split scalar conventions. */
export function verifyProjectiveUnitaryScalars(api: FixtureAPI): void {
  const two = api.projectiveUnitaryClassTypes(api.rootdatum('psu', 2));
  const profile = {
    primary: [
      { degree: 1, partition: [1] },
      { degree: 1, partition: [1] },
    ],
    scalarOrder: 2,
  };
  const split = two.classInfo(profile);
  const a = split.rationalRepresentative({
    fieldSize: 3,
    eigenvalues: { x1: 0, x2: new api.Rational(1, 2) },
  });
  const shifted = split.rationalRepresentative({
    fieldSize: 3,
    eigenvalues: { x1: new api.Rational(1, 4), x2: new api.Rational(3, 4) },
  });
  assert.equal(a.centralizerOrder, 8n);
  assert.equal(a.classSize, 3n);
  assert.equal(a.rationalKey, shifted.rationalKey);
  assert.throws(
    () =>
      split.representative({
        fieldSize: 3,
        eigenvalues: { x1: new api.Rational(1, 8), x2: new api.Rational(5, 8) },
      }),
    /norm/,
  );
  const nonsplit = two.classInfo({ primary: [{ degree: 2, partition: [1] }], scalarOrder: 2 });
  const b = nonsplit.rationalRepresentative({
    fieldSize: 3,
    eigenvalues: { x1: new api.Rational(1, 8) },
  });
  assert.equal(b.centralizerOrder, 4n);
  assert.equal(b.classSize, 6n);
  assert.notEqual(a.rationalKey, b.rationalKey);

  const four = api.projectiveUnitaryClassTypes(api.rootdatum('psu', 4));
  const full = four.classInfo({
    primary: Array.from({ length: 4 }, () => ({ degree: 1, partition: [1] })),
    scalarOrder: 4,
  });
  const c = full.rationalRepresentative({
    fieldSize: 3,
    eigenvalues: {
      x1: 0,
      x2: new api.Rational(1, 4),
      x3: new api.Rational(1, 2),
      x4: new api.Rational(3, 4),
    },
  });
  assert.equal(c.centralizerOrder, 256n);
  assert.equal(c.classSize, 51030n);
  assert.equal(c.scalarStabilizer.frobeniusPower, 1);
  const descended = four
    .classInfo({
      primary: [
        { degree: 1, partition: [1] },
        { degree: 1, partition: [1] },
        { degree: 2, partition: [1] },
      ],
      scalarOrder: 2,
    })
    .rationalRepresentative({
      fieldSize: 5,
      eigenvalues: { x1: 0, x2: new api.Rational(1, 2), x3: new api.Rational(1, 4) },
    });
  assert.equal(descended.scalarStabilizer.geometricOrder, 4);
  assert.equal(descended.scalarStabilizer.rationalOrder, 2);
  assert.equal(descended.scalarStabilizer.frobeniusPower, 3);
  assert.equal(descended.centralizerOrder, 288n);
  assert(
    descended.element
      .pow(5)
      .pullback(four.coset.F)
      .act(descended.frobeniusWord)
      .equals(descended.element),
  );
}
