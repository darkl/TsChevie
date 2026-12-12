import assert from 'node:assert/strict';
import type {
  ConstrainedDeligneLusztigExpression,
  ProjectiveLinearClassCatalog,
  ProjectiveLinearClassInfo,
  ProjectiveLinearExpression,
  ProjectiveUnitaryClassCatalog,
  ProjectiveUnitaryClassInfo,
  ProjectiveUnitaryExpression,
} from '../../src/index.js';

type PublicAPI = Pick<
  typeof import('../../src/index.js'),
  | 'rootdatum'
  | 'projectiveLinearClassTypes'
  | 'projectiveUnitaryClassTypes'
  | 'symbolicElement'
  | 'deligneLusztigExpression'
  | 'Rational'
>;

type CongruenceFormula =
  | ProjectiveLinearExpression<ProjectiveLinearClassInfo>
  | ProjectiveUnitaryExpression<ProjectiveUnitaryClassInfo>;

/** One marked scalar-stabilized family, with availability independent of its torus formulas. */
export interface CongruenceWorkflow {
  readonly selected: ProjectiveLinearClassInfo | ProjectiveUnitaryClassInfo;
  readonly formula: CongruenceFormula;
  readonly missed: CongruenceFormula;
  readonly presentField: 2 | 4;
  readonly absentField: 2 | 4;
}

/** A three-element scalar orbit exists exactly when 3 divides q−sign. */
export function verifyFormalCongruenceWorkflow(
  api: PublicAPI,
  unitary: boolean,
): CongruenceWorkflow {
  let catalog: ProjectiveLinearClassCatalog | ProjectiveUnitaryClassCatalog =
    api.projectiveLinearClassTypes(api.rootdatum('pgl', 3));
  let word: number[] = [];
  let missedWord = [0, 1];
  let sign: 1 | -1 = 1;
  let presentField: 2 | 4 = 4;
  let absentField: 2 | 4 = 2;
  if (unitary) {
    catalog = api.projectiveUnitaryClassTypes(api.rootdatum('psu', 3));
    word = [0, 1, 0];
    missedWord = [0];
    sign = -1;
    presentField = 2;
    absentField = 4;
  }
  const profile = {
    primary: Array.from({ length: 3 }, () => ({ degree: 1, partition: [1] })),
    scalarOrder: 3,
  };
  const selected = catalog.classInfo(profile);
  const formula = catalog.expression(word, selected.profile);
  const missed = catalog.expression(missedWord, selected.profile);
  const count = selected.classMultiplicity;
  const divisibilitySign: 1 | -1 = count.divisibilitySign;
  assert.equal(divisibilitySign, sign);
  assert.equal(count.terms.length, 1);
  assert.equal(count.terms[0].order, 3);
  assert.equal(count.terms[0].polynomial.denominator, 1n);
  assert.equal(count.terms[0].polynomial.numerator.valuation, 0);
  assert.deepEqual(count.terms[0].polynomial.numerator.coefficients, [1n]);
  assert.deepEqual(
    selected.conditions.find((condition) => condition.kind === 'rational-scalar-order'),
    {
      kind: 'rational-scalar-order',
      order: 3,
    },
  );
  assert.equal(formula.classInfo.classMultiplicity.divisibilitySign, sign);
  assert.equal(missed.classInfo.classMultiplicity.divisibilitySign, sign);
  assert.equal(formula.terms.length, 6);
  for (const term of formula.terms) {
    assert.equal(term.coefficient.valuation, 0);
    assert.deepEqual(term.coefficient.coefficients, [1n]);
  }
  assert.equal(missed.terms.length, 0);
  assert.equal('fieldSize' in selected, false);
  assert.equal('fieldSize' in formula, false);
  assert(Object.isFrozen(count));
  return { selected, formula, missed, presentField, absentField };
}

/** Check congruence-dependent existence independently of both the nonzero sum and a valid torus miss. */
export function verifyCongruenceSpecialization(api: PublicAPI, unitary: boolean): void {
  const workflow = verifyFormalCongruenceWorkflow(api, unitary);
  for (const fieldSize of [2, 3, 4, 5, 7, 8]) {
    const sign = workflow.selected.classMultiplicity.divisibilitySign;
    const expected = (fieldSize - sign) % 3 === 0;
    assert.equal(workflow.selected.classExists(fieldSize), expected);
    assert.equal(workflow.formula.classExists(fieldSize), expected);
    assert.equal(workflow.missed.classExists(fieldSize), expected);
    assert.equal(
      workflow.selected.classMultiplicity.evaluate(fieldSize).toBigInt(),
      BigInt(expected),
    );
  }
  const eigenvalues = { x1: 0, x2: new api.Rational(1, 3), x3: new api.Rational(2, 3) };
  const options = { fieldSize: workflow.presentField, eigenvalues };
  assert(workflow.formula.specialize(options).value.equals(6));
  assert(workflow.missed.specialize(options).value.isZero);
  assert.throws(
    () => workflow.formula.specialize({ ...options, fieldSize: workflow.absentField }),
    RangeError,
  );
}

/** Checked Sp4 two-cycle Green branches: 1+q on 22(11) and 1+q² on (22). */
export function verifyFormalCharacteristicBranches(
  api: PublicAPI,
): readonly ConstrainedDeligneLusztigExpression[] {
  const inputs = [
    {
      label: '22(11)',
      characteristic: 0 as const,
      coefficients: [1n, 1n],
      kind: 'characteristic-not',
    },
    {
      label: '(22)',
      characteristic: 2 as const,
      coefficients: [1n, 0n, 1n],
      kind: 'characteristic-is',
    },
  ];
  return inputs.map((input) => {
    const formula = api.deligneLusztigExpression(api.rootdatum('sp', 4), [0, 1, 0], {
      kind: 'symplectic',
      stratum: 'quadratic',
      relation: 'scalar',
      element: api.symbolicElement('a', { fieldDegree: 1 }),
      unipotentClass: { label: input.label, characteristic: input.characteristic },
    });
    assert.equal('fieldSize' in formula, false);
    assert.deepEqual(
      formula.conditions.filter((condition) => 'prime' in condition),
      [{ kind: input.kind, prime: 2 }],
    );
    assert.equal(formula.terms.length, 1);
    assert.equal(formula.terms[0].coefficient.valuation, 0);
    assert.deepEqual(formula.terms[0].coefficient.coefficients, input.coefficients);
    assert.deepEqual(formula.terms[0].theta.argument, [
      { kind: 'eigenvalue', name: 'a', degree: 1 },
    ]);
    return formula;
  });
}

/** A characteristic guard selects the class/Green branch; it is not a zero-valued formula. */
export function verifyCharacteristicSpecialization(api: PublicAPI): void {
  const [odd, even] = verifyFormalCharacteristicBranches(api);
  const eigenvalues = { a: 0 };
  assert(odd.specialize({ fieldSize: 3, eigenvalues }).value.equals(4));
  assert(even.specialize({ fieldSize: 2, eigenvalues }).value.equals(5));
  assert.throws(() => odd.specialize({ fieldSize: 2, eigenvalues }), RangeError);
  assert.throws(() => even.specialize({ fieldSize: 3, eigenvalues }), RangeError);
}

/** A valid nonempty PGL2 torus sum can cancel under theta without changing class availability. */
export function verifyExistingZeroValue(api: PublicAPI): void {
  const catalog = api.projectiveLinearClassTypes(api.rootdatum('pgl', 2));
  const formula = catalog.expression([], {
    primary: [
      { degree: 1, partition: [1] },
      { degree: 1, partition: [1] },
    ],
    scalarOrder: 1,
  });
  assert.equal(formula.classExists(5), true);
  assert.equal(formula.terms.length, 2);
  const options = { fieldSize: 5, eigenvalues: { x1: 0, x2: new api.Rational(1, 4) } };
  assert(formula.specialize(options).value.equals(2));
  assert(formula.specialize({ ...options, character: [1n] }).value.isZero);
}
