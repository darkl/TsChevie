import { CyclotomicHalfPolynomial } from '../../../../algebra/CyclotomicHalfPolynomial.js';
import { finiteField } from '../../../../algebra/FiniteField.js';
import type { Rational } from '../../../../algebra/Rational.js';
import type { DeligneLusztigExpressionSpecialization } from '../../symbolic/ExpressionTypes.js';
import { validatedEigenvalues } from '../../symbolic/ConstrainedSpecialization.js';
import { characterTermPhase } from '../even-symplectic/EvenCharacterSpecialization.js';
import type { LinearCharacterTerm } from './LinearCharacterTypes.js';
import { compressedLinearResidues, orderedTraceSpecialization } from './LinearTraceDomain.js';
import { linearGaussPolynomial, quadraticGaussPower } from './LinearTraceGauss.js';
import type { OrderedSpecialLinearCharacterExpression } from './OrderedLinearCharacter.js';
import type { OrderedSpecialUnitaryCharacterExpression } from './OrderedUnitaryCharacter.js';
import { unitaryRegularSign } from './UnitaryTraceComponents.js';

/** Evaluate only the roots of unity in an ordinary GL or GU expansion on a validated domain. */
export function linearPhasePolynomial(
  terms: readonly LinearCharacterTerm[],
  fieldSize: bigint,
  values: ReadonlyMap<string, Rational>,
  residues: readonly bigint[],
): CyclotomicHalfPolynomial {
  let result = new CyclotomicHalfPolynomial([]);
  for (const term of terms) {
    const theta = characterTermPhase(term, fieldSize, values, residues);
    result = result.add(CyclotomicHalfPolynomial.of(term.coefficient).scale(theta));
  }
  return result;
}

/** Assemble existing ordered Fourier components with only their phases specialized.
 * Compression leaves the original class eigenvalues in the same extension fields. */
export function orderedTracePolynomial(
  row: OrderedSpecialLinearCharacterExpression | OrderedSpecialUnitaryCharacterExpression,
  options: DeligneLusztigExpressionSpecialization,
  step: 1 | -1,
): CyclotomicHalfPolynomial {
  const { label, residues } = orderedTraceSpecialization(row, row.selection, options, step);
  const field = finiteField(label.fieldSize, 0);
  const square = row.selection.additiveCharacterSquareClass ?? 1;
  const { values } = validatedEigenvalues(
    row.parameter.parameter.primary.map((x) => x.element),
    row.conditions,
    options,
  );
  let result = new CyclotomicHalfPolynomial([]);
  for (const part of row.components) {
    if (part.coefficient.isZero) {
      continue;
    }
    const smaller = compressedLinearResidues(
      row.character,
      part.coordinates,
      part.source.character.factors.map((f) => f.degree),
      field.q,
      residues,
      step,
    );
    let weight = CyclotomicHalfPolynomial.of(part.coefficient);
    if ('gauss' in part && part.gauss !== undefined) {
      weight = weight.mul(linearGaussPolynomial(field, part.gauss.order, part.gauss.power, square));
    }
    if ('regularScalar' in part && part.regularScalar !== undefined) {
      weight = weight.scale(unitaryRegularSign(part.regularScalar, field.q));
      if (part.regularScalar.quadraticGauss) {
        weight = weight.mul(quadraticGaussPower(field, 1, square));
      }
    }
    result = result.add(
      weight.mul(linearPhasePolynomial(part.source.terms, field.q, values, smaller)),
    );
  }
  return result;
}
