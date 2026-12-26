import { CyclotomicNumber } from '../../../../../algebra/CyclotomicNumber.js';
import { RationalLaurentPolynomial } from '../../../../../algebra/RationalLaurentPolynomial.js';
import type { DeligneLusztigExpressionSpecialization } from '../../../symbolic/ExpressionTypes.js';
import type { GeneralLinearJordanCharacter } from '../LinearCharacterTypes.js';
import { compressedLinearResidues, orderedTraceSpecialization } from './LinearTraceDomain.js';
import { linearGaussProduct } from './LinearTraceGauss.js';
import type { OrderedSpecialLinearCharacterExpression } from './OrderedLinearCharacter.js';
import type { OrderedLinearComponent } from './OrderedLinearTypes.js';
import type { OrderedSpecialUnitaryCharacterExpression } from './OrderedUnitaryCharacter.js';
import type { OrderedUnitaryComponent } from './OrderedUnitaryTypes.js';
import { unitaryRegularScalar } from './TraceWeights.js';

type OrderedRow =
  | OrderedSpecialLinearCharacterExpression
  | OrderedSpecialUnitaryCharacterExpression;
type Component = OrderedLinearComponent | OrderedUnitaryComponent;

/** Keep formal finite-field factors on exactly the divisors that contribute them. */
export function orderedTerms(components: readonly Component[]) {
  return Object.freeze(
    components.flatMap((part) => {
      const a = part.coefficient;
      return part.source.terms.map(({ coefficient: b, theta }) =>
        Object.freeze({
          order: part.order,
          coefficient: new RationalLaurentPolynomial(
            a.numerator.mul(b.numerator),
            a.denominator * b.denominator,
          ),
          ...('gauss' in part && { gauss: part.gauss }),
          ...('regularScalar' in part && { regularScalar: part.regularScalar }),
          theta,
        }),
      );
    }),
  );
}

/** Transport one divisor's dual coordinates for both the exact and polynomial evaluations. */
export function traceResidues(
  part: Component,
  character: GeneralLinearJordanCharacter,
  fieldSize: bigint,
  residues: readonly bigint[],
  step: 1 | -1,
): readonly bigint[] {
  const degrees = part.source.character.factors.map((f) => f.degree);
  return compressedLinearResidues(character, part.coordinates, degrees, fieldSize, residues, step);
}

function finiteScalar(
  part: Component,
  fieldSize: bigint,
  square: 1 | -1,
  maximumTerms: number,
): CyclotomicNumber {
  if ('gauss' in part) {
    return linearGaussProduct(fieldSize, part.gauss.order, part.gauss.power, square, maximumTerms);
  }
  if ('regularScalar' in part) {
    return unitaryRegularScalar(part.regularScalar, fieldSize, square, maximumTerms);
  }
  return CyclotomicNumber.of(1);
}

/** Recover the individual value with its original determinant-fibre label.
 * Keep the family-specific finite-field scalar visible on each term. */
export function specializeOrderedTrace<
  T extends { gauss: CyclotomicNumber } | { regularScalar: CyclotomicNumber },
>(
  row: OrderedRow,
  options: DeligneLusztigExpressionSpecialization,
  maximumTerms: number,
  retain: (scalar: CyclotomicNumber) => T,
) {
  const step = traceStep(row);
  const { label, residues } = orderedTraceSpecialization(row, row.selection, options, step);
  const { fieldSize } = label;
  const square = row.selection.additiveCharacterSquareClass ?? 1;
  let value = CyclotomicNumber.of(0);
  const terms = [];
  for (const part of row.components) {
    const selected = traceResidues(part, row.character, fieldSize, residues, step);
    const smaller = part.source.specialize({ ...options, character: selected });
    const scalar = finiteScalar(part, fieldSize, square, maximumTerms);
    const scale = part.coefficient.evaluate(fieldSize);
    for (const term of smaller.terms) {
      const coefficient = scale.mul(term.coefficient);
      const contribution = term.theta.mul(coefficient).mul(scalar);
      value = value.add(contribution);
      terms.push(
        Object.freeze({
          order: part.order,
          coefficient,
          theta: term.theta,
          ...retain(scalar),
          contribution,
        }),
      );
    }
  }
  return Object.freeze({
    ...label,
    value,
    degree: row.degree.evaluate(fieldSize),
    terms: Object.freeze(terms),
  });
}

/** Frobenius on an ordered row and every one of its compressed factors. */
export function traceStep(row: OrderedRow): 1 | -1 {
  if (row.kind === 'su' || row.kind === 'psu') {
    return -1;
  }
  return 1;
}
