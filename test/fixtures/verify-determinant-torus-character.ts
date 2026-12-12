import assert from 'node:assert/strict';
import type {
  EigenvalueExpression,
  SpecialLinearExpression,
  SpecialUnitaryExpression,
} from '../../src/index.js';

/** Exact public operations shared by source and installed determinant-kernel checks. */
export type DeterminantCharacterAPI = Pick<
  typeof import('../../src/index.js'),
  | 'rootdatum'
  | 'specialLinearClassTypes'
  | 'specialUnitaryClassTypes'
  | 'torusCharacterPresentation'
  | 'cyclicTorusCharacterParameters'
  | 'Rational'
  | 'CyclotomicNumber'
>;

/** Keep the distinct SL/SU class catalogs and their original rational labels. */
export type DeterminantCharacterFormula = SpecialLinearExpression | SpecialUnitaryExpression;

/** The marked (2,3) torus has two extending residues but a rank-four restricted lattice. */
export function determinantCharacterFormula(
  api: DeterminantCharacterAPI,
  unitary: boolean,
): DeterminantCharacterFormula {
  const profile = {
    primary: [
      { degree: 2, partition: [1] },
      { degree: 3, partition: [1] },
    ],
  };
  if (unitary) {
    return api.specialUnitaryClassTypes(api.rootdatum('su', 5)).expression([1], profile);
  }
  return api.specialLinearClassTypes(api.rootdatum('sl', 5)).expression([0, 2, 3], profile);
}

/** Inspect the q-free relation on extending theta exponents before selecting q. */
export function verifyDeterminantCharacterRelation(
  api: DeterminantCharacterAPI,
  unitary: boolean,
): void {
  const formula = determinantCharacterFormula(api, unitary);
  const presentation = api.torusCharacterPresentation(formula, ['r', 's', 't', 'u']);
  assert.equal(presentation.torus, formula.torus);
  assert.equal(presentation.generators.length, 4);
  assert.deepEqual(
    presentation.generators.map((g) => g.weight),
    formula.weightFrame.slice(0, -1),
  );
  assert.equal(presentation.similitudeCoordinate, undefined);
  const relation = presentation.determinantRelation;
  assert(relation);
  assert(Object.isFrozen(relation));
  let sign = 1n;
  let second = 2;
  if (unitary) {
    sign = -1n;
    second = 1;
  }
  assert.deepEqual(
    relation.map((p) => [p.valuation, p.coefficients]),
    [
      [0, [1n, sign]],
      [0, [1n, sign, 1n]],
    ],
  );
  const coordinates = [
    [1, 0, 0, 0],
    [0, 0, 0, 0],
  ];
  coordinates[1][second] = 1;
  assert.deepEqual(presentation.argumentWeights, coordinates);
  assert.equal(formula.terms.length, 6);
  assert(formula.terms.every((term) => term.coefficient.equals(1)));
  const phase = formula.terms[3].theta.argument[0];
  if (unitary) {
    assert.deepEqual(phase, {
      kind: 'power',
      exponent: -1,
      value: { kind: 'frobenius', power: 1, value: { kind: 'eigenvalue', name: 'x1', degree: 2 } },
    });
  } else {
    assert.deepEqual(phase, {
      kind: 'frobenius',
      power: 1,
      value: { kind: 'eigenvalue', name: 'x1', degree: 2 },
    });
  }
  assert.deepEqual(formula.conditions.at(-1), {
    kind: 'equal',
    left: formula.determinant,
    right: { kind: 'constant', value: 1 },
  });
}

/** Determinant twists agree term by term, not just after an accidentally vanishing sum. */
export function verifyDeterminantCharacterRestriction(
  api: DeterminantCharacterAPI,
  unitary: boolean,
): void {
  const formula = determinantCharacterFormula(api, unitary);
  const presentation = api.torusCharacterPresentation(formula);
  const relation = presentation.determinantRelation;
  assert(relation);
  let secondOrder = 26;
  let firstReturn = 3;
  if (unitary) {
    secondOrder = 28;
    firstReturn = -3;
  }
  const options = {
    fieldSize: 3,
    eigenvalues: { x1: new api.Rational(1, 8), x2: new api.Rational(1, secondOrder) },
  };
  let firstExponent = 1;
  if (unitary) {
    firstExponent = 2;
  }
  const character = [BigInt(firstExponent), 2n];
  const z = api.CyclotomicNumber.rootOfUnity(8);
  const y = api.CyclotomicNumber.rootOfUnity(secondOrder);
  const expected = z
    .pow(firstExponent)
    .add(z.pow(firstExponent * firstReturn))
    .mul(
      y
        .pow(2)
        .add(y.pow(2 * firstReturn))
        .add(y.pow(18)),
    );
  assert(!expected.isZero);
  const original = formula.specialize({ ...options, character });
  assert(original.value.equals(expected));
  assert(original.determinant.equals(1));
  assert(formula.classExists(3));
  for (const twist of [-2n, 1n, 3n]) {
    const shifted = character.map((k, i) => k + twist * relation[i].evaluate(3).toBigInt());
    const restricted = formula.specialize({ ...options, character: shifted });
    assert(restricted.value.equals(original.value));
    assert(restricted.terms.every((term, i) => term.theta.equals(original.terms[i].theta)));
  }
}

/** Mixed (2,4) tori retain two rational labels while their uniform restrictions agree. */
export function mixedDeterminantCharacterFormula(
  api: DeterminantCharacterAPI,
  unitary: boolean,
): DeterminantCharacterFormula {
  if (unitary) {
    return api.specialUnitaryClassTypes(api.rootdatum('su', 6), { scope: 'all' }).expression([1], {
      primary: [
        { degree: 1, partition: [2] },
        { degree: 1, partition: [2, 2] },
      ],
    });
  }
  return api
    .specialLinearClassTypes(api.rootdatum('sl', 6), { scope: 'all' })
    .expression([0, 2, 3, 4], {
      primary: [
        { degree: 1, partition: [2] },
        { degree: 2, partition: [2] },
      ],
    });
}

/** Coefficients and theta arguments precede specialization; determinant descent preserves both labels. */
export function verifyMixedDeterminantCharacters(
  api: DeterminantCharacterAPI,
  unitary: boolean,
): void {
  const formula = mixedDeterminantCharacterFormula(api, unitary);
  const presentation = api.torusCharacterPresentation(formula);
  const relation = presentation.determinantRelation;
  assert(relation);
  let sign = 1n;
  let fieldSize = 7;
  let x = new api.Rational(-1, 6);
  let y = new api.Rational(1, 48);
  let character = [0n, 6n];
  let expected = api.CyclotomicNumber.rootOfUnity(8).add(api.CyclotomicNumber.rootOfUnity(8, -1));
  const degree = 2;
  if (unitary) {
    sign = -1n;
    fieldSize = 3;
    x = new api.Rational(0);
    y = new api.Rational(1, 4);
    character = [0n, 1n];
    expected = api.CyclotomicNumber.rootOfUnity(4).mul(4);
  }
  assert.deepEqual(
    relation.map((p) => [p.valuation, p.coefficients]),
    [
      [0, [1n, sign]],
      [0, [1n, sign, 1n, sign]],
    ],
  );
  const a: EigenvalueExpression = { kind: 'eigenvalue', name: 'x1', degree: 1 };
  const b: EigenvalueExpression = { kind: 'eigenvalue', name: 'x2', degree };
  let points: readonly (readonly EigenvalueExpression[])[] = [
    [a, b],
    [a, { kind: 'frobenius', value: b, power: 1 }],
  ];
  let coefficients: readonly bigint[] = [1n];
  if (unitary) {
    points = [[{ kind: 'eigenvalue', name: 'x1', degree: 2 }, b]];
    coefficients = [1n, 1n];
  }
  assert.deepEqual(
    formula.terms.map((term) => term.theta.argument),
    points,
  );
  assert.deepEqual(
    formula.terms.map((term) => [term.coefficient.valuation, term.coefficient.coefficients]),
    points.map(() => [0, coefficients]),
  );
  const options = { fieldSize, eigenvalues: { x1: x, x2: y }, character };
  const labels = formula.specializeLabels(options);
  assert.deepEqual(
    labels.map((row) => row.label),
    [
      { order: 2, power: 0, name: '11' },
      { order: 2, power: 1, name: '2' },
    ],
  );
  assert(labels.every((row) => row.value.equals(expected)));
  const shifted = character.map((k, i) => k + relation[i].evaluate(fieldSize).toBigInt());
  const twisted = formula.specializeLabels({ ...options, character: shifted });
  assert.deepEqual(
    twisted.map((row) => row.label),
    labels.map((row) => row.label),
  );
  for (const [i, row] of twisted.entries()) {
    assert(row.value.equals(labels[i].value));
    assert(row.terms.every((term, j) => term.theta.equals(labels[i].terms[j].theta)));
  }
}
