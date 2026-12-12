import assert from 'node:assert/strict';

/** Source and installed API boundary for the adjoint symplectic class-side catalog. */
export type ProjectiveSymplecticAPI = Pick<
  typeof import('../../src/index.js'),
  'rootdatum' | 'projectiveSymplecticClassTypes' | 'projectiveLinearClassTypes' | 'Rational'
>;

/** Exact congruence coefficients, full rational group orders and independent S4/S6 controls. */
export function verifyProjectiveSymplecticCounts(api: ProjectiveSymplecticAPI): void {
  const catalog = api.projectiveSymplecticClassTypes(api.rootdatum('psp', 6));
  const profile = {
    primary: [
      { degree: 2, sign: 1 as const },
      { degree: 1, sign: -1 as const },
    ],
    multiplierSquareClass: 'square' as const,
    scalarOrder: 2 as const,
  };
  const info = catalog.classInfo(profile);
  assert(Object.isFrozen(info));
  assert(Object.isFrozen(info.profile.primary));
  assert(Object.isFrozen(info.classMultiplicity.branches));
  assert.deepEqual(
    info.classMultiplicity.branches.map((b) => [b.modulus, b.residue, b.polynomial.toJSON()]),
    [
      [4, 1, { coefficients: [], valuation: 0 }],
      [4, 3, { coefficients: ['-1/2', '1/2'], valuation: 0 }],
    ],
  );
  assert(info.classExists(3));
  assert(!info.classExists(5));
  assert.equal(info.connectedOrderPolynomial.evaluate(3).toBigInt(), 32n);
  assert.equal(info.centralizerOrder.evaluate(3).toBigInt(), 64n);
  for (const q of [2, 3, 4, 5, 7, 8, 9]) {
    let characteristic: 0 | 2 = 0;
    if (q % 2 === 0) {
      characteristic = 2;
    }
    const adjoint = api.projectiveSymplecticClassTypes(api.rootdatum('psp', 2), { characteristic });
    const pgl = api.projectiveLinearClassTypes(api.rootdatum('pgl', 2));
    assert.equal(adjoint.classCount(q), pgl.classCount(q));
    assert(adjoint.groupOrder.equals(pgl.groupOrder));
  }
  // PGSp2(3)=PGL2(3)=S4: transpositions, double transpositions and four-cycles.
  const rankOne = api.projectiveSymplecticClassTypes(api.rootdatum('psp', 2));
  let mass = 0n;
  for (const entry of rankOne.specialize(3)) {
    mass += entry.classMultiplicity * entry.classSize.evaluate(3).toBigInt();
  }
  assert.equal(rankOne.classCount(3), 3n);
  assert.equal(mass, 15n);
  // Sp4(2)=S6: regular semisimple elements are the 144 five-cycles.
  const even = api.projectiveSymplecticClassTypes(api.rootdatum('psp', 4), { characteristic: 2 });
  assert.equal(even.classCount(2), 1n);
  assert.equal([...even.specialize(2)][0].classSize.evaluate(2).toBigInt(), 144n);
  assert.equal([...even.specialize(2)][0].centralizerOrder.evaluate(2).toBigInt(), 5n);
}

/** Rational lift branches, coupled multiplier covariance, scalar components and exact Frobenius words. */
export function verifyProjectiveSymplecticRepresentatives(api: ProjectiveSymplecticAPI): void {
  const rankOne = api.projectiveSymplecticClassTypes(api.rootdatum('psp', 2));
  const split = rankOne.classInfo({
    primary: [{ degree: 1, sign: 1 }],
    multiplierSquareClass: 'nonsquare',
    scalarOrder: 2,
  });
  const nonsplit = rankOne.classInfo({
    primary: [{ degree: 1, sign: -1 }],
    multiplierSquareClass: 'square',
    scalarOrder: 2,
  });
  const a = split.rationalRepresentative({
    fieldSize: 3,
    eigenvalues: { mu: new api.Rational(1, 2), x1: new api.Rational(0) },
  });
  const b = nonsplit.rationalRepresentative({
    fieldSize: 3,
    eigenvalues: { mu: new api.Rational(0), x1: new api.Rational(1, 4) },
  });
  assert(a.element.equals(b.element));
  assert.notEqual(a.rationalKey, b.rationalKey);
  assert.deepEqual([a.centralizerOrder, b.centralizerOrder], [4n, 8n]);
  assert.equal(a.frobeniusWord.length, 0);
  assert.equal(b.frobeniusWord.length, 1);
  const catalog = api.projectiveSymplecticClassTypes(api.rootdatum('psp', 6));
  const info = catalog.classInfo({
    primary: [
      { degree: 2, sign: 1 },
      { degree: 1, sign: -1 },
    ],
    multiplierSquareClass: 'square',
    scalarOrder: 2,
  });
  const value = info.rationalRepresentative({
    fieldSize: 3,
    eigenvalues: {
      mu: new api.Rational(0),
      x1: new api.Rational(1, 4),
      x2: new api.Rational(1, 8),
    },
  });
  assert.equal(value.element.W, catalog.group);
  assert(value.element.pow(3).act(value.frobeniusWord).equals(value.element));
  assert.equal(value.connectedCentralizer.parent, catalog.coset);
  assert.equal(value.scalarStabilizer.rationalOrder, 2);
  assert.equal(value.centralizerOrder, 64n);
  // Noninvolutive returns distinguish the transporter from its inverse.
  for (const sign of [1, -1] as const) {
    let order = 26;
    if (sign === -1) {
      order = 28;
    }
    const entry = catalog.classInfo({
      primary: [{ degree: 3, sign }],
      multiplierSquareClass: 'square',
      scalarOrder: 1,
    });
    const result = entry.rationalRepresentative({
      fieldSize: 3,
      eigenvalues: { mu: new api.Rational(0), x1: new api.Rational(1, order) },
    });
    assert(result.element.pow(3).act(result.frobeniusWord).equals(result.element));
    assert.equal(result.centralizerOrder, BigInt(order));
  }
  // A C4 symmetry of the bare spectrum restricts to C2 on the actual form.
  const n2 = api.projectiveSymplecticClassTypes(api.rootdatum('psp', 4));
  const c4 = n2.classInfo({
    primary: [
      { degree: 1, sign: 1 },
      { degree: 1, sign: 1 },
    ],
    multiplierSquareClass: 'nonsquare',
    scalarOrder: 2,
  });
  const marked = c4.rationalRepresentative({
    fieldSize: 5,
    eigenvalues: {
      mu: new api.Rational(1, 4),
      x1: new api.Rational(0),
      x2: new api.Rational(1, 2),
    },
  });
  assert.equal(marked.scalarStabilizer.geometricOrder, 2);
  assert.equal(marked.centralizerOrder, 32n);
  const free = n2.classInfo({
    primary: [
      { degree: 1, sign: 1 },
      { degree: 1, sign: -1 },
    ],
    multiplierSquareClass: 'square',
    scalarOrder: 1,
  });
  const first = free.rationalRepresentative({
    fieldSize: 5,
    eigenvalues: {
      mu: new api.Rational(0),
      x1: new api.Rational(1, 4),
      x2: new api.Rational(1, 6),
    },
  });
  const shifted = free.rationalRepresentative({
    fieldSize: 5,
    eigenvalues: {
      mu: new api.Rational(1, 2),
      x1: new api.Rational(1, 2),
      x2: new api.Rational(5, 12),
    },
  });
  assert(first.element.equals(shifted.element));
  assert.equal(first.rationalKey, shifted.rationalKey);
  assert.equal(first.centralizerOrder, 24n);
}
