import assert from 'node:assert/strict';
import type {
  DeligneLusztigExpression,
  ProjectiveDeligneLusztigExpression,
  ProjectiveUnitaryDeligneLusztigExpression,
  ConstrainedDeligneLusztigExpression,
  UnitaryJordanParameter,
  RootDatumCoset,
  ProjectiveLinearParameter,
  ProjectiveUnitaryParameter,
} from '../../src/index.js';

/** Public operations used unchanged by source and installed-package checks. */
export type ProjectiveCharacterAPI = Pick<
  typeof import('../../src/index.js'),
  | 'rootdatum'
  | 'projectiveLinearClassTypes'
  | 'projectiveUnitaryClassTypes'
  | 'unitaryClassTypes'
  | 'deligneLusztigExpression'
  | 'torusCharacterPresentation'
  | 'cyclicTorusCharacterParameters'
  | 'symbolicConstant'
  | 'LaurentPolynomial'
  | 'Rational'
  | 'CyclotomicNumber'
>;

/** Original adjoint-lattice formulas, with their rational scalar-orbit identity. */
export type ProjectiveCharacterFormula =
  | ProjectiveDeligneLusztigExpression
  | ProjectiveUnitaryDeligneLusztigExpression;

/** Resolve the overload for a precise split or unitary projective parameter. */
export function projectiveCharacterExpression(
  api: ProjectiveCharacterAPI,
  coset: RootDatumCoset,
  word: readonly number[],
  parameter: ProjectiveLinearParameter | ProjectiveUnitaryParameter,
): ProjectiveCharacterFormula {
  if (parameter.kind === 'projective-linear') {
    return api.deligneLusztigExpression(coset, word, parameter);
  }
  return api.deligneLusztigExpression(coset, word, parameter);
}

/** The mixed (2,3) torus retains a rank-four projective character lattice. */
export function projectiveCharacterFormula(
  api: ProjectiveCharacterAPI,
  unitary: boolean,
): ProjectiveCharacterFormula {
  const profile = {
    primary: [
      { degree: 2, partition: [1] },
      { degree: 3, partition: [1] },
    ],
    scalarOrder: 1,
  };
  if (unitary) {
    return api.projectiveUnitaryClassTypes(api.rootdatum('psu', 5)).expression([1], profile);
  }
  return api.projectiveLinearClassTypes(api.rootdatum('pgl', 5)).expression([0, 2, 3], profile);
}

/** Independent covering GL/U charts with the same natural permutation. */
export function coveringCharacterFormula(
  api: ProjectiveCharacterAPI,
  unitary: boolean,
): DeligneLusztigExpression | ConstrainedDeligneLusztigExpression<UnitaryJordanParameter> {
  if (unitary) {
    return api.unitaryClassTypes(api.rootdatum('u', 5)).expression([1], {
      primary: [
        { degree: 2, partition: [1] },
        { degree: 3, partition: [1] },
      ],
    });
  }
  return api.deligneLusztigExpression(
    api.rootdatum('gl', 5),
    [0, 2, 3],
    [
      { degree: 2, partition: [1], eigenvalue: 'x1' },
      { degree: 3, partition: [1], eigenvalue: 'x2' },
    ],
  );
}

/** Scalar pullback has total weight zero before q or a residue is selected. */
export function verifyProjectiveCharacterLattice(
  api: ProjectiveCharacterAPI,
  unitary: boolean,
): void {
  const formula = projectiveCharacterFormula(api, unitary);
  const presentation = api.torusCharacterPresentation(formula, ['r', 's', 't', 'u']);
  const pullback = presentation.scalarPullback;
  assert(pullback);
  assert.equal(presentation.torus, formula.torus);
  assert.equal(presentation.determinantRelation, undefined);
  assert.equal(presentation.similitudeCoordinate, undefined);
  assert.deepEqual(
    presentation.generators.map((g) => g.weight),
    formula.weightFrame.slice(0, -1),
  );
  assert.deepEqual(pullback.weights, [
    [1, 0, 0, 0, -1],
    [0, 1, 0, 0, -1],
    [0, 0, 1, 0, -1],
    [0, 0, 0, 1, -1],
  ]);
  let constant = -1n;
  if (unitary) {
    constant = 1n;
  }
  assert.deepEqual(
    [pullback.scalarModulus.valuation, pullback.scalarModulus.coefficients],
    [0, [constant, 1n]],
  );
  assert.deepEqual(pullback.frobenius, coveringCharacterFormula(api, unitary).torus.F);
  // On e_i−e_n, the covering action is row_i(F)−row_n(F).
  // Compare the complete symbolic relation, including valuation and zero terms.
  const expectedRelations = pullback.weights.map((_, i) =>
    pullback.weights.map(
      (_, j) =>
        new api.LaurentPolynomial([
          -Number(i === j),
          pullback.frobenius[i][j] - pullback.frobenius[4][j],
        ]),
    ),
  );
  assert.deepEqual(
    presentation.relations.map((row) => row.map((p) => [p.valuation, p.coefficients])),
    expectedRelations.map((row) => row.map((p) => [p.valuation, p.coefficients])),
  );
  assert.deepEqual(pullback.character([1, -2, 3, -4]), [1n, -2n, 3n, -4n, 2n]);
  assert.equal(
    pullback.character([1, -2, 3, -4]).reduce((s, k) => s + k, 0n),
    0n,
  );
  assert(Object.isFrozen(presentation));
  assert(Object.isFrozen(pullback));
  assert(Object.isFrozen(pullback.weights));
  assert(pullback.weights.every(Object.isFrozen));
  assert(Object.isFrozen(pullback.frobenius));
  assert(Object.isFrozen(pullback.character([0, 0, 0, 0])));
  assert.throws(() => pullback.character([1]), /one exponent/);
  assert.throws(() => pullback.character([1.5, 0, 0, 0]), RangeError);
  assert.throws(() => pullback.character([Number.MAX_SAFE_INTEGER + 1, 0, 0, 0]), RangeError);
  assert.equal(formula.terms.length, 6);
  assert(formula.terms.every((term) => term.coefficient.equals(1)));
}

/** Inverse-q U transport and ordinary GL transport agree term by term after scalar descent. */
export function verifyProjectiveCharacterTransport(
  api: ProjectiveCharacterAPI,
  unitary: boolean,
): void {
  const formula = projectiveCharacterFormula(api, unitary);
  const cover = coveringCharacterFormula(api, unitary);
  const presentation = api.torusCharacterPresentation(formula);
  const pullback = presentation.scalarPullback;
  assert(pullback);
  const finite = presentation.specialize(3);
  const coverFinite = api.torusCharacterPresentation(cover).specialize(3);
  const moduli = api
    .cyclicTorusCharacterParameters(cover)
    .map((p) => p.modulus.evaluate(3).toBigInt());
  let secondOrder = 26;
  let expectedResidues = [3n, -9n];
  let scalarOrder = 2n;
  if (unitary) {
    secondOrder = 28;
    expectedResidues = [3n, 1n];
    scalarOrder = 4n;
  }
  const options = {
    fieldSize: 3,
    eigenvalues: { x1: new api.Rational(1, 8), x2: new api.Rational(1, secondOrder) },
  };
  const tuple = [0, 1, 0, 0];
  const coveringResidues = coverFinite.argumentExponents(pullback.character(tuple));
  const modulo = (k: bigint, modulus: bigint) => ((k % modulus) + modulus) % modulus;
  assert.deepEqual(
    coveringResidues.map((k, i) => modulo(k, moduli[i])),
    expectedResidues.map((k, i) => modulo(k, moduli[i])),
  );
  assert.equal(
    modulo(
      coveringResidues.reduce((s, k) => s + k, 0n),
      scalarOrder,
    ),
    0n,
  );
  const restricted = formula.specialize({ ...options, character: finite.argumentExponents(tuple) });
  const lifted = cover.specialize({ ...options, character: coveringResidues });
  assert(restricted.value.equals(lifted.value));
  // The U trace can vanish; the individual theta values still expose the Frobenius sign.
  assert.deepEqual(
    restricted.terms.map((t) => t.theta.toString()),
    lifted.terms.map((t) => t.theta.toString()),
  );
  for (const row of finite.relations) {
    const equivalent = tuple.map((k, i) => BigInt(k) + row[i]);
    const result = formula.specialize({
      ...options,
      character: finite.argumentExponents(equivalent),
    });
    assert(result.value.equals(restricted.value));
    assert.equal(result.rationalKey, restricted.rationalKey);
  }
  const nonzero = [1, 0, 0, 0];
  const original = formula.specialize({ ...options, character: finite.argumentExponents(nonzero) });
  const comparison = cover.specialize({
    ...options,
    character: coverFinite.argumentExponents(pullback.character(nonzero)),
  });
  assert(!original.value.isZero);
  assert(original.value.equals(comparison.value));
}

/** A C2 scalar stabilizer does not multiply the projected Green contribution a second time. */
export function verifyProjectiveMixedCharacters(
  api: ProjectiveCharacterAPI,
  unitary: boolean,
): void {
  const profile = {
    primary: [
      { degree: 1, partition: [2] },
      { degree: 1, partition: [2] },
    ],
    scalarOrder: 2,
  };
  let formula: ProjectiveCharacterFormula;
  let tuple = [0, 1, -1];
  let word = [0];
  let argument = [1, -1, 1];
  let expectedOrder = 16n;
  if (unitary) {
    formula = api
      .projectiveUnitaryClassTypes(api.rootdatum('psu', 4), { scope: 'all' })
      .expression([1], profile);
    tuple = [1, -1, 0];
    word = [1];
    argument = [-1, 1, -1];
    expectedOrder = 32n;
  } else {
    formula = api
      .projectiveLinearClassTypes(api.rootdatum('pgl', 4), { scope: 'all' })
      .expression([0], profile);
  }
  const marked = {
    ...formula.parameter,
    primary: formula.parameter.primary.map((p, i) => {
      let element = api.symbolicConstant(1);
      if (i === 1) {
        element = api.symbolicConstant(-1);
      }
      return { ...p, element: { ...element, field: p.element.field } };
    }),
    conditions: [],
  };
  const combined = projectiveCharacterExpression(api, formula.coset, word, marked);
  assert.equal(combined.terms.length, 1);
  assert.deepEqual(
    combined.terms[0].theta.argument,
    argument.map((value) => ({ kind: 'constant', value })),
  );
  assert.deepEqual(
    [combined.terms[0].coefficient.valuation, combined.terms[0].coefficient.coefficients],
    [0, [2n]],
  );
  const presentation = api.torusCharacterPresentation(combined);
  const finite = presentation.specialize(3);
  const pullback = presentation.scalarPullback;
  assert(pullback);
  assert.equal(finite.order, expectedOrder);
  let natural = [0n, 1n, -1n, 0n];
  let residues = [3, -1, 0];
  let cover: DeligneLusztigExpression | ConstrainedDeligneLusztigExpression<UnitaryJordanParameter>;
  if (unitary) {
    natural = [1n, -1n, 0n, 0n];
    residues = [1, -1, 0];
    cover = api.unitaryClassTypes(api.rootdatum('u', 4)).expression([1], profile);
  } else {
    cover = api.deligneLusztigExpression(
      api.rootdatum('gl', 4),
      [0],
      [
        { degree: 1, partition: [2], eigenvalue: 'x1' },
        { degree: 1, partition: [2], eigenvalue: 'x2' },
      ],
    );
  }
  assert.deepEqual(pullback.character(tuple), natural);
  const original = combined.specialize({
    fieldSize: 3,
    eigenvalues: {},
    character: finite.argumentExponents(tuple),
  });
  assert(original.value.equals(-2));
  const options = {
    fieldSize: 3,
    eigenvalues: { x1: new api.Rational(0), x2: new api.Rational(1, 2) },
  };
  const lifted = cover.specialize({ ...options, character: residues });
  assert(lifted.value.equals(original.value));
  const generic = formula.specialize({ ...options, character: finite.argumentExponents(tuple) });
  assert.equal(generic.rationalKey, original.rationalKey);
  assert(generic.value.equals(original.value));
  // Multiplication by the common scalar -1 changes the chosen lift, not its rational label.
  const shifted = formula.specialize({
    ...options,
    eigenvalues: { x1: options.eigenvalues.x2, x2: options.eigenvalues.x1 },
    character: finite.argumentExponents(tuple),
  });
  assert.equal(shifted.rationalKey, original.rationalKey);
  assert(shifted.value.equals(original.value));
}
