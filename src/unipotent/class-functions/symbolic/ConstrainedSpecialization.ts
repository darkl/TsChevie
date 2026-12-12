import { Rational } from '../../../algebra/Rational.js';
import { moduloOne } from '../../../rootdata/semisimple/geometric/TorsionCoordinates.js';
import type { SymbolicClassCondition, SymbolicElement } from './SymbolicElementTypes.js';
import { finiteField } from '../../FiniteField.js';
import { eigenvaluePhase, specializeExpressionTerms } from './EigenvalueSpecialization.js';
import { elementRecord } from './SymbolicElementArithmetic.js';
import type {
  ConstrainedExpressionData,
  ConstrainedParameter,
} from './ConstrainedExpressionTypes.js';
import type {
  DeligneLusztigExpressionSpecialization,
  SpecializedDeligneLusztigExpression,
} from './ExpressionTypes.js';

/** Resolve the eigenvalue phases only after checking the field, norms and class conditions. */
export function validatedEigenvalues(
  elements: readonly SymbolicElement[],
  conditions: readonly SymbolicClassCondition[],
  options: Pick<DeligneLusztigExpressionSpecialization, 'fieldSize' | 'eigenvalues'>,
) {
  const field = finiteField(options.fieldSize, 0);
  const q = field.q;
  const domain = elementRecord(Object.freeze({ kind: 'constant', value: 1 }), 1, elements);
  const values = new Map<string, Rational>();
  for (const variable of domain.variables) {
    if (!Object.hasOwn(options.eigenvalues, variable.name)) {
      throw new RangeError(`Missing eigenvalue parameter ${variable.name}`);
    }
    const value = moduloOne(options.eigenvalues[variable.name]);
    if (!moduloOne(value.mul(q ** BigInt(variable.degree) - 1n)).equals(0)) {
      throw new RangeError('A symbolic variable must belong to its declared field');
    }
    values.set(variable.name, value);
  }
  for (const constraint of domain.constraints) {
    if (constraint.kind === 'characteristic-not') {
      if (field.characteristic === constraint.prime) {
        throw new RangeError('A symbolic element requires a different defining characteristic');
      }
    } else {
      const norm = Object.freeze({
        kind: 'norm' as const,
        value: constraint.value,
        fromDegree: constraint.fromDegree,
        toDegree: constraint.toDegree,
      });
      if (!eigenvaluePhase(norm, q, values).equals(eigenvaluePhase(constraint.equals, q, values))) {
        throw new RangeError('A prescribed symbolic norm condition failed');
      }
    }
  }
  for (const condition of conditions) {
    if ('prime' in condition) {
      const equal = field.characteristic === condition.prime;
      if (
        (condition.kind === 'characteristic-not' && equal) ||
        (condition.kind === 'characteristic-is' && !equal)
      ) {
        throw new RangeError('This class stratum requires a different defining characteristic');
      }
    } else {
      const equal = eigenvaluePhase(condition.left, q, values).equals(
        eigenvaluePhase(condition.right, q, values),
      );
      if (condition.kind === 'equal' && !equal) {
        throw new RangeError('A symbolic class equality condition failed');
      }
      if (condition.kind === 'not-equal' && equal) {
        throw new RangeError('A symbolic class regularity condition failed');
      }
    }
  }
  return { q, values };
}

/** Validate symbolic domains first, then the separate class stratum, before exact evaluation. */
export function specializeConstrainedExpression(
  data: ConstrainedExpressionData<ConstrainedParameter>,
  options: DeligneLusztigExpressionSpecialization,
): SpecializedDeligneLusztigExpression {
  const { q, values } = validatedEigenvalues(data.elements, data.conditions, options);
  return specializeExpressionTerms(
    q,
    values,
    data.determinant,
    data.coordinateWeights.length,
    data.terms,
    options.character,
  );
}
