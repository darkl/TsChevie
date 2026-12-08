import { LaurentPolynomial } from '../../../../algebra/LaurentPolynomial.js';
import { Rational } from '../../../../algebra/Rational.js';
import type { RootDatum } from '../../../../rootdata/RootDatum.js';
import type { RootDatumCoset } from '../../../../rootdata/RootDatumCoset.js';
import { familySymbolicOrdinaryGreenRow } from '../../../green/ClassProviders.js';
import { unipotentClasses, greenTable } from '../../../green/ValueTables.js';
import type { SymplecticExpressionParameter } from '../ConstrainedExpressionTypes.js';

/**
 * Reuse the ambient exact Green provider for a scalar-times-unipotent class.
 * Scalar multiplication leaves the connected centralizer unchanged. The
 * ordinary torus row and rational column are selected in the caller's root
 * frame and characteristic branch; q remains a formal polynomial variable.
 * Omission of a named class selects identity, whose ordinary degree is
 * characteristic-independent. No sample field is used to construct the formula.
 * @throws RangeError for a missing rational label or a nonintegral ordinary coefficient.
 */
export function symplecticScalarGreenCoefficient(
  input: RootDatum | RootDatumCoset,
  word: readonly number[],
  parameter: Extract<SymplecticExpressionParameter, { readonly relation: 'scalar' }>,
): LaurentPolynomial {
  let characteristic: 0 | 2 = 0;
  if (parameter.unipotentClass !== undefined) {
    characteristic = parameter.unipotentClass.characteristic;
  }
  const uc = unipotentClasses(input, characteristic);
  const table = greenTable(uc, { exact: true });
  const row = familySymbolicOrdinaryGreenRow(uc, word);
  let column: number;
  if (parameter.unipotentClass !== undefined) {
    column = table.columnNames.indexOf(parameter.unipotentClass.label);
  } else {
    column = table.columnPartitions.findIndex((partition) => partition.every((part) => part === 1));
  }
  if (column < 0) {
    throw new RangeError(
      'Select an exact rational unipotent label in the recorded characteristic branch',
    );
  }
  const rational = table.scalar[row][column].toRationalPolynomial();
  return new LaurentPolynomial(
    rational.coefficients.map((coefficient) => Rational.of(coefficient).toBigInt()),
    rational.valuation,
  );
}
