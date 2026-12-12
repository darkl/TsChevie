import assert from 'node:assert/strict';
import type { FixtureAPI } from './FixtureAPI.ts';
import { canonicalPolynomial } from './canonical.ts';

/** Exact congruence polynomials and S4 controls, before any eigenvalues are selected. */
export function verifyProjectiveLinearCounts(api: FixtureAPI): void {
  const two = api.projectiveLinearClassTypes(api.rootdatum('pgl', 2));
  assert.deepEqual(
    two.classCountFormula.terms.map((t) => [t.order, canonicalPolynomial(t.polynomial)]),
    [
      [
        1,
        [
          [0, '-1', '0'],
          [1, '1', '0'],
        ],
      ],
      [2, [[0, '1', '0']]],
    ],
  );
  const three = api.projectiveLinearClassTypes(api.rootdatum('pgl', 3));
  assert.deepEqual(
    three.classCountFormula.terms.map((t) => [t.order, canonicalPolynomial(t.polynomial)]),
    [
      [
        1,
        [
          [0, '1', '0'],
          [1, '-1', '0'],
          [2, '1', '0'],
        ],
      ],
      [3, [[0, '2', '0']]],
    ],
  );
  const split = two.classInfo({
    primary: [
      { degree: 1, partition: [1] },
      { degree: 1, partition: [1] },
    ],
    scalarOrder: 2,
  });
  const nonsplit = two.classInfo({ primary: [{ degree: 2, partition: [1] }], scalarOrder: 2 });
  assert.deepEqual(canonicalPolynomial(split.centralizerOrder), [
    [0, '-2', '0'],
    [1, '2', '0'],
  ]);
  assert.deepEqual(canonicalPolynomial(nonsplit.centralizerOrder), [
    [0, '2', '0'],
    [1, '2', '0'],
  ]);
  assert.deepEqual(canonicalPolynomial(split.classSize), [
    [1, '1/2', '0'],
    [2, '1/2', '0'],
  ]);
  assert.deepEqual(canonicalPolynomial(nonsplit.classSize), [
    [1, '-1/2', '0'],
    [2, '1/2', '0'],
  ]);
  assert.equal(split.classExists(4), false);
  assert.equal(split.classMultiplicity.evaluate(3).toBigInt(), 1n);
  assert.equal(nonsplit.classMultiplicity.evaluate(3).toBigInt(), 1n);
  // PGL2(3)=S4 has two involution classes of sizes 6 and 3.
  assert.equal(split.classSize.evaluate(3).toBigInt(), 6n);
  assert.equal(nonsplit.classSize.evaluate(3).toBigInt(), 3n);
  assert.equal(two.classCount(3), 3n);
  assert.equal(two.classCount(4), 3n);
  assert.equal(three.classCount(2), 3n);
  assert.equal(three.classCount(4), 15n);
}

/** One geometric C3 centralizer, three rational F4 labels, and inversion by F2. */
export function verifyProjectiveLinearStabilizers(api: FixtureAPI): void {
  const G = api.rootdatum('pgl', 3);
  const catalog = api.projectiveLinearClassTypes(G);
  assert.equal(catalog.group, G);
  assert.equal(catalog.coset.W, G);
  assert.equal(catalog.rank, 2);
  assert.equal(catalog.dimension, 3);
  assert.deepEqual(catalog.weightFrame, [
    [1, 1],
    [0, 1],
    [0, 0],
  ]);
  const split = catalog.classInfo({
    primary: [
      { degree: 1, partition: [1] },
      { degree: 1, partition: [1] },
      { degree: 1, partition: [1] },
    ],
    scalarOrder: 3,
  });
  const atSplit = {
    fieldSize: 4,
    eigenvalues: { x1: 0, x2: new api.Rational(1, 3), x3: new api.Rational(2, 3) },
  };
  const rational = split.rationalRepresentative(atSplit);
  assert.equal(rational.element.W, G);
  assert.equal(rational.scalarStabilizer.geometricOrder, 3);
  assert.equal(rational.scalarStabilizer.rationalOrder, 3);
  assert.equal(rational.scalarStabilizer.frobeniusPower, 1);
  assert.deepEqual(rational.scalarStabilizer.generatorPermutation, [1, 2, 0]);
  assert.equal(rational.centralizerOrder, 27n);
  assert.equal(rational.classSize, 2240n);
  assert.equal(rational.connectedCentralizer.parent, catalog.coset);
  assert.equal(rational.connectedCentralizer.W.semisimpleRank, 0);
  assert(rational.element.pow(4).act(rational.frobeniusWord).equals(rational.element));
  assert(split.representative(atSplit).equals(rational.element));
  assert.equal(split.classMultiplicity.evaluate(4).toBigInt(), 1n);

  const cubic = catalog.classInfo({ primary: [{ degree: 3, partition: [1] }], scalarOrder: 3 });
  const one = cubic.rationalRepresentative({
    fieldSize: 4,
    eigenvalues: { x1: new api.Rational(1, 9) },
  });
  const two = cubic.rationalRepresentative({
    fieldSize: 4,
    eigenvalues: { x1: new api.Rational(2, 9) },
  });
  assert.equal(cubic.classMultiplicity.evaluate(4).toBigInt(), 2n);
  assert(one.element.equals(rational.element));
  assert.equal(one.centralizerOrder, 63n);
  assert.equal(two.centralizerOrder, 63n);
  assert.equal(new Set([rational.rationalKey, one.rationalKey, two.rationalKey]).size, 3);
  assert(one.element.pow(4).act(one.frobeniusWord).equals(one.element));
  assert(two.element.pow(4).act(two.frobeniusWord).equals(two.element));
  assert.equal(api.centralizer(G, one.element).componentGroupOrder, 3n);

  const shift = split.rationalRepresentative({
    ...atSplit,
    eigenvalues: { x1: new api.Rational(1, 3), x2: new api.Rational(2, 3), x3: 0 },
  });
  assert.equal(shift.rationalKey, rational.rationalKey);
  assert(shift.element.equals(rational.element));
  assert.equal(
    cubic.rationalRepresentative({ fieldSize: 4, eigenvalues: { x1: new api.Rational(4, 9) } })
      .rationalKey,
    one.rationalKey,
  );

  const atTwo = catalog.classInfo({
    primary: [
      { degree: 1, partition: [1] },
      { degree: 2, partition: [1] },
    ],
    scalarOrder: 1,
  });
  const marked = atTwo.rationalRepresentative({
    fieldSize: 2,
    eigenvalues: { x1: 0, x2: new api.Rational(1, 3) },
  });
  assert.equal(marked.scalarStabilizer.geometricOrder, 3);
  assert.equal(marked.scalarStabilizer.rationalOrder, 1);
  assert.equal(marked.scalarStabilizer.frobeniusPower, 2);
  assert.equal(marked.centralizerOrder, 3n);
  assert.equal(api.centralizer(G, marked.element).componentGroupOrder, 3n);
  assert.throws(() => atTwo.representative(atSplit), /regularity/);

  const six = api.projectiveLinearClassTypes(api.rootdatum('pgl', 6));
  const sixth = six.classInfo({ primary: [{ degree: 6, partition: [1] }], scalarOrder: 6 });
  const sixthMark = sixth.rationalRepresentative({
    fieldSize: 7,
    eigenvalues: { x1: new api.Rational(1, 36) },
  });
  assert.equal(sixth.classMultiplicity.evaluate(7).toBigInt(), 2n);
  assert.equal(sixthMark.scalarStabilizer.geometricOrder, 6);
  assert.equal(sixthMark.scalarStabilizer.rationalOrder, 6);
  assert.deepEqual(sixthMark.scalarStabilizer.generatorPermutation, [1, 2, 3, 4, 5, 0]);
  assert.equal(sixthMark.centralizerOrder, 117648n);

  // The roots of x^4+1 over F3 form two quadratic factors. The
  // geometric C4 has only C2 rational points and Frobenius inverts it.
  const fourth = api.projectiveLinearClassTypes(api.rootdatum('pgl', 4)).classInfo({
    primary: [
      { degree: 2, partition: [1] },
      { degree: 2, partition: [1] },
    ],
    scalarOrder: 2,
  });
  const fourthMark = fourth.rationalRepresentative({
    fieldSize: 3,
    eigenvalues: { x1: new api.Rational(1, 8), x2: new api.Rational(5, 8) },
  });
  assert.equal(fourthMark.scalarStabilizer.geometricOrder, 4);
  assert.equal(fourthMark.scalarStabilizer.rationalOrder, 2);
  assert.equal(fourthMark.scalarStabilizer.frobeniusPower, 3);
  assert.equal(fourthMark.centralizerOrder, 64n);
}
