import { CyclotomicHalfPolynomial } from '../../../../../algebra/CyclotomicHalfPolynomial.js';
import { finiteField, type FiniteField } from '../../../../../algebra/FiniteField.js';
import type { Rational } from '../../../../../algebra/Rational.js';
import type { DeligneLusztigExpressionSpecialization } from '../../../symbolic/ExpressionTypes.js';
import { validatedEigenvalues } from '../../../symbolic/ConstrainedSpecialization.js';
import { characterPhasePolynomial } from '../../CharacterPhases.js';
import {
  symbolicConstant,
  symbolicElement,
  symbolicFrobenius,
} from '../../../symbolic/SymbolicElements.js';
import { unitaryPhases } from '../../../symbolic/signed-cycles/TypeAPrimaryMatching.js';
import { linearCharacterTerms } from '../LinearCharacterExpansion.js';
import type { GeneralLinearJordanCharacter, LinearJordanPrimary } from '../LinearCharacterTypes.js';
import type { OrderedLinearComponent } from './OrderedLinearTypes.js';
import type { OrderedUnitaryComponent, UnitaryRegularScalar } from './OrderedUnitaryTypes.js';
import { traceResidues, traceStep } from './TraceEvaluation.js';
import { orderedTraceSpecialization } from './LinearTraceDomain.js';
import { linearGaussPolynomial, quadraticGaussPower } from './LinearTraceGauss.js';
import type { OrderedSpecialLinearCharacterExpression } from './OrderedLinearCharacter.js';
import type { OrderedSpecialUnitaryCharacterExpression } from './OrderedUnitaryCharacter.js';
import { determinantFourierWeight, unitaryRegularSign } from './TraceWeights.js';

/** The smaller GL or GU label and the residues after determinant compression. */
export interface CompressedLinearRow {
  readonly character: GeneralLinearJordanCharacter;
  readonly residues: readonly bigint[];
}

/**
 * Evaluate a compressed determinant trace's ordinary factor on a given Jordan shape.
 * A unitary orbit of odd degree lives in the norm-one subgroup of the doubled field.
 */
export function compressedLinearValue(
  row: CompressedLinearRow,
  fieldSize: bigint,
  primaries: readonly { readonly degree: number; readonly phase: Rational }[],
  shape: readonly (readonly number[])[],
  maximumTerms: number,
  step: 1 | -1,
): {
  readonly primary: readonly LinearJordanPrimary[];
  readonly ordinary: CyclotomicHalfPolynomial;
} {
  const values = new Map(primaries.map(({ phase }, i) => ['x' + i, phase] as const));
  const { primary, terms } = compressedLinearTerms(
    row.character,
    primaries,
    shape,
    maximumTerms,
    step,
  );
  const ordinary = characterPhasePolynomial(terms, fieldSize, values, row.residues);
  return { primary, ordinary };
}

/** Expand the compressed full-group character before inserting its determinant residues. */
export function compressedLinearTerms(
  character: GeneralLinearJordanCharacter,
  primaries: readonly { readonly degree: number }[],
  shape: readonly (readonly number[])[],
  maximumTerms: number,
  step: 1 | -1,
) {
  const primary = primaries.map(({ degree }, i) => {
    const name = 'x' + i;
    let element;
    if (step === -1 && degree % 2 !== 0) {
      element = symbolicElement(name, { fieldDegree: 2 * degree, norm: symbolicConstant(1) });
    } else {
      element = symbolicElement(name, { fieldDegree: degree });
    }
    return { degree, partition: shape[i], element };
  });
  const orbits = primary.map(({ degree, element }) => {
    if (step === -1) {
      return unitaryPhases(element, degree);
    }
    return Array.from({ length: degree }, (_, j) => symbolicFrobenius(element, j));
  });

  const terms = linearCharacterTerms(character, primary, orbits, maximumTerms, step);
  return { primary, terms };
}

/** Apply the Hermitian regular sign and the possible middle quadratic Gauss factor. */
export function applyUnitaryRegularScalar(
  value: CyclotomicHalfPolynomial,
  scalar: UnitaryRegularScalar,
  field: FiniteField,
  square: 1 | -1,
): CyclotomicHalfPolynomial {
  const signed = value.scale(unitaryRegularSign(scalar, field.q));
  if (scalar.quadraticGauss) {
    return signed.mul(quadraticGaussPower(field, 1, square));
  }
  return signed;
}

/** Assemble existing ordered Fourier components with only their phases specialized.
 * Compression leaves the original class eigenvalues in the same extension fields. */
export function orderedTracePolynomial(
  row: OrderedSpecialLinearCharacterExpression | OrderedSpecialUnitaryCharacterExpression,
  options: DeligneLusztigExpressionSpecialization,
): CyclotomicHalfPolynomial {
  const step = traceStep(row);
  const { label, residues } = orderedTraceSpecialization(row, row.selection, options, step);
  const field = finiteField(label.fieldSize, 0);
  const square = row.selection.additiveCharacterSquareClass ?? 1;
  const { values } = validatedEigenvalues(
    row.parameter.parameter.primary.map((x) => x.element),
    row.conditions,
    options,
  );
  const parts = tracePolynomials(row.components, row.character, {
    field,
    phases: values,
    residues,
    step,
    square,
  });
  return sumTracePolynomials(parts);
}

/** Common specialization data for all divisors of a linear or Hermitian determinant packet. */
export interface TracePoint {
  readonly field: FiniteField;
  readonly phases: ReadonlyMap<string, Rational>;
  readonly residues: readonly bigint[];
  readonly step: 1 | -1;
  readonly square: 1 | -1;
}

interface TracePolynomial {
  readonly order: number;
  readonly value: CyclotomicHalfPolynomial;
}

/** A fixed selector already includes its Fourier weights. For a packet, apply
 * the requested power to the common divisor traces after compression. */
export function sumTracePolynomials(
  parts: readonly TracePolynomial[],
  power?: number,
): CyclotomicHalfPolynomial {
  let sum = new CyclotomicHalfPolynomial([]);
  for (const { order, value } of parts) {
    if (power === undefined) {
      sum = sum.add(value);
    } else {
      sum = sum.add(value.scale(determinantFourierWeight(order, power)));
    }
  }
  return sum;
}

/** Evaluate the full-group intertwiners on one validated linear or Hermitian class.
 * The support condition involves the Jordan lengths alone (Lemma 35.1). */
export function tracePolynomials(
  components: readonly (OrderedLinearComponent | OrderedUnitaryComponent)[],
  character: GeneralLinearJordanCharacter,
  point: TracePoint,
): readonly TracePolynomial[] {
  const { field, phases, residues, step, square } = point;
  const result = [];
  for (const part of components) {
    if (part.coefficient.isZero) {
      continue;
    }
    const smaller = traceResidues(part, character, field.q, residues, step);
    let weight = CyclotomicHalfPolynomial.of(part.coefficient);
    if ('gauss' in part && part.gauss !== undefined) {
      weight = weight.mul(linearGaussPolynomial(field, part.gauss.order, part.gauss.power, square));
    }
    if ('regularScalar' in part && part.regularScalar !== undefined) {
      weight = applyUnitaryRegularScalar(weight, part.regularScalar, field, square);
    }
    const value = weight.mul(characterPhasePolynomial(part.source.terms, field.q, phases, smaller));
    result.push({ order: part.order, value });
  }
  return result;
}
