import { LaurentPolynomial } from '../../../../algebra/LaurentPolynomial.js';
import { Rational } from '../../../../algebra/Rational.js';
import { RootDatum } from '../../../../rootdata/RootDatum.js';
import { RootDatumCoset } from '../../../../rootdata/RootDatumCoset.js';
import { familySymbolicOrdinaryGreenRow } from '../../../green/ClassProviders.js';
import { unipotentClasses, greenTable } from '../../../green/ValueTables.js';
import type { SymplecticExpressionParameter } from '../ConstrainedExpressionTypes.js';
import type { SignedCycleFrame } from '../signed-cycles/SignedCycleFrame.js';

/**
 * Reuse the ambient exact Green provider for a scalar-times-unipotent class.
 * Scalar multiplication leaves the connected centralizer unchanged. The
 * ordinary torus row and rational column are selected in the caller's root
 * frame and characteristic branch; q remains a formal polynomial variable.
 * Omission of a named class selects identity, whose ordinary degree is
 * characteristic-independent. No sample field is used to construct the formula.
 * Root rows are transported to the certified C2 order before provider selection;
 * this fixes C2 partition conventions independently of the accidental B2 naming.
 * Ambient character/cocharacter bases and the full Frobenius matrix are unchanged.
 * @throws RangeError for a missing rational label or a nonintegral ordinary coefficient.
 */
export function symplecticScalarGreenCoefficient(
  input: RootDatum | RootDatumCoset,
  word: readonly number[],
  frame: SignedCycleFrame,
  parameter: Extract<SymplecticExpressionParameter, { readonly relation: 'scalar' }>,
): LaurentPolynomial {
  let characteristic: 0 | 2 = 0;
  if (parameter.unipotentClass !== undefined) {
    characteristic = parameter.unipotentClass.characteristic;
  }
  let group: RootDatum;
  if (input instanceof RootDatumCoset) {
    group = input.W;
  } else {
    group = input;
  }
  let model: RootDatum | RootDatumCoset = input;
  if (frame.rootOrder.some((root, i) => root !== i)) {
    const reordered = new RootDatum(
      frame.rootOrder.map((i) => group.simpleroots[i]),
      frame.rootOrder.map((i) => group.simplecoroots[i]),
    );
    model = reordered;
    if (input instanceof RootDatumCoset) {
      model = new RootDatumCoset(reordered, input.F);
    }
  }
  const uc = unipotentClasses(model, characteristic);
  const table = greenTable(uc, { exact: true });
  const row = familySymbolicOrdinaryGreenRow(
    uc,
    word.map((root) => frame.rootOrder.indexOf(root)),
  );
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
