import * as library from 'tschevie';
import { rootdatum } from 'tschevie/rootdata';
import { deligneLusztigExpression, projectiveLinearClassTypes } from 'tschevie/unipotent';

/** Inspect characteristic guards and theta cancellation through the packed public entry point. */
export function checkSymbolicFieldBranches(): readonly string[] {
  const branches = [
    {
      label: '22(11)',
      characteristic: 0,
      kind: 'characteristic-not',
      coefficients: [1, 1],
      fieldSize: 3,
      value: 4,
      excludedFieldSize: 2,
    },
    {
      label: '(22)',
      characteristic: 2,
      kind: 'characteristic-is',
      coefficients: [1, 0, 1],
      fieldSize: 2,
      value: 5,
      excludedFieldSize: 3,
    },
  ] as const;
  for (const branch of branches) {
    const formula = deligneLusztigExpression(rootdatum('sp', 4), [0, 1, 0], {
      kind: 'symplectic',
      stratum: 'quadratic',
      relation: 'scalar',
      element: library.symbolicElement('a', { fieldDegree: 1 }),
      unipotentClass: { label: branch.label, characteristic: branch.characteristic },
    });
    const guards = formula.conditions.filter((condition) => 'prime' in condition);
    const argument = formula.terms[0]?.theta.argument;
    if (
      'fieldSize' in formula ||
      guards.length !== 1 ||
      guards[0].kind !== branch.kind ||
      guards[0].prime !== 2 ||
      formula.terms.length !== 1 ||
      !formula.terms[0].coefficient.equals(new library.LaurentPolynomial(branch.coefficients)) ||
      argument?.length !== 1 ||
      argument[0].kind !== 'eigenvalue' ||
      argument[0].name !== 'a' ||
      argument[0].degree !== 1
    ) {
      throw new Error(branch.label + ': exact symbolic characteristic branch');
    }
    const eigenvalues = { a: 0 };
    if (
      !formula.specialize({ fieldSize: branch.fieldSize, eigenvalues }).value.equals(branch.value)
    ) {
      throw new Error(branch.label + ': valid characteristic specialization');
    }
    let excluded = false;
    try {
      formula.specialize({ fieldSize: branch.excludedFieldSize, eigenvalues });
    } catch (error: unknown) {
      if (!(error instanceof RangeError)) {
        throw error;
      }
      excluded = true;
    }
    if (!excluded) {
      throw new Error(
        branch.label + ': wrong characteristic must reject instead of returning zero',
      );
    }
  }

  const formula = projectiveLinearClassTypes(rootdatum('pgl', 2)).expression([], {
    primary: [
      { degree: 1, partition: [1] },
      { degree: 1, partition: [1] },
    ],
    scalarOrder: 1,
  });
  const options = { fieldSize: 5, eigenvalues: { x1: 0, x2: new library.Rational(1, 4) } };
  if (
    !formula.classExists(5) ||
    formula.terms.length !== 2 ||
    !formula.terms.every((term) => term.coefficient.equals(new library.LaurentPolynomial([1]))) ||
    !formula.specialize(options).value.equals(2) ||
    !formula.specialize({ ...options, character: [1n] }).value.isZero ||
    !formula.classExists(5)
  ) {
    throw new Error('Theta cancellation of a nonempty sum keeps the class available');
  }
  return Object.freeze([
    'typed characteristic guards and exact Green branches',
    'theta cancellation on an existing class with nonempty terms',
  ]);
}
