import type { RootDatum } from '../../../../rootdata/RootDatum.js';
import { RootDatumCoset } from '../../../../rootdata/RootDatumCoset.js';
import { enumerationBudget } from '../../../../rootdata/semisimple/geometric/TorsionCoordinates.js';
import { generalLinearClassFrame } from '../../GeneralLinearClassFrame.js';
import { normalizedTypeAPrimary } from '../../symbolic/signed-cycles/TypeAPrimaryMatching.js';
import { orbitConditions } from '../../symbolic/PrimarySpectrum.js';
import { symbolicFrobenius } from '../../symbolic/SymbolicElements.js';
import { validatedEigenvalues } from '../../symbolic/ConstrainedSpecialization.js';
import { characterTermPhase } from '../even-symplectic/EvenCharacterSpecialization.js';
import { CyclotomicNumber } from '../../../../algebra/CyclotomicNumber.js';
import { Rational } from '../../../../algebra/Rational.js';
import type { Matrix } from '../../../../algebra/Matrix.js';
import type { ValuePolynomial } from '../../../../algebra/RationalLaurentPolynomial.js';
import type { DeligneLusztigExpressionSpecialization } from '../../symbolic/ExpressionTypes.js';
import type {
  SymbolicClassCondition,
  SymbolicElement,
} from '../../symbolic/SymbolicElementTypes.js';
import type {
  GeneralLinearJordanCharacter,
  LinearCharacterTerm,
  LinearCharacterCoordinate,
  LinearCharacterCondition,
  LinearJordanPrimary,
  SpecializedLinearCharacter,
} from './LinearCharacterTypes.js';
import { linearCharacterDomain, linearCharacterResidues } from './LinearCharacterDomain.js';
import { linearCharacterTerms } from './LinearCharacterExpansion.js';

/** An actual arbitrary-rank GL irreducible at an arbitrary supplied rational Jordan class. */
export class GeneralLinearCharacterExpression {
  readonly group: RootDatum;
  readonly coset?: RootDatumCoset;
  readonly naturalWeights: Matrix;
  readonly character: GeneralLinearJordanCharacter;
  readonly parameter: readonly LinearJordanPrimary[];
  readonly degree: ValuePolynomial;
  readonly characterCoordinates: readonly LinearCharacterCoordinate[];
  readonly characterConditions: readonly LinearCharacterCondition[];
  readonly conditions: readonly SymbolicClassCondition[];
  readonly terms: readonly LinearCharacterTerm[];
  readonly #elements: readonly SymbolicElement[];

  /** Construct exact coefficients and formal determinant characters without choosing q.
   * @throws RangeError for invalid full GL lattices, primary labels or a term budget overflow. */
  constructor(
    input: RootDatum | RootDatumCoset,
    character: GeneralLinearJordanCharacter,
    parameter: readonly LinearJordanPrimary[],
    maximumTerms: number = 100_000,
  ) {
    let group: RootDatum;
    let coset: RootDatumCoset | undefined;
    if (input instanceof RootDatumCoset) {
      group = input.W;
      coset = input;
    } else {
      group = input;
    }
    this.group = group;
    if (coset) {
      this.coset = coset;
    }
    this.naturalWeights = generalLinearClassFrame(group, coset);
    const n = this.naturalWeights.length;
    const budget = enumerationBudget(maximumTerms, 'maximumTerms');
    const primary = normalizedTypeAPrimary(n, parameter, 'GL');
    this.parameter = primary;
    this.#elements = Object.freeze(primary.map((p) => p.element));
    const orbits = primary.map((p) =>
      Array.from({ length: p.degree }, (_, j) => symbolicFrobenius(p.element, j)),
    );
    this.conditions = orbitConditions(orbits);
    const data = linearCharacterDomain(n, character);
    this.character = data.character;
    this.degree = data.degree;
    this.characterCoordinates = data.coordinates;
    this.characterConditions = data.conditions;
    this.terms = linearCharacterTerms(this.character, primary, orbits, budget);
    Object.freeze(this);
  }

  /** Validate exact primary and dual orbits, then evaluate in cyclotomic arithmetic. */
  specialize(options: DeligneLusztigExpressionSpecialization): SpecializedLinearCharacter {
    const { q, values } = validatedEigenvalues(this.#elements, this.conditions, options);
    return specializeLinearCharacter(this, q, values, options);
  }
}

/** Data shared by GL and its scalar or determinant-kernel transports. */
export interface LinearSpecializationData {
  readonly character: GeneralLinearJordanCharacter;
  readonly characterCoordinates: readonly LinearCharacterCoordinate[];
  readonly characterConditions: readonly LinearCharacterCondition[];
  readonly terms: readonly LinearCharacterTerm[];
}

/** Exact specialization after a caller has checked the class and its determinant constraint. */
export function specializeLinearCharacter(
  data: LinearSpecializationData,
  q: bigint,
  values: Parameters<typeof characterTermPhase>[2],
  options: DeligneLusztigExpressionSpecialization,
  step: 1 | -1 = 1,
): SpecializedLinearCharacter {
  const { residues } = linearCharacterResidues(
    data.character,
    data.characterCoordinates,
    data.characterConditions,
    q,
    options.character,
    step,
  );
  let value = CyclotomicNumber.of(0);
  const terms = data.terms.map((term) => {
    const theta = characterTermPhase(term, q, values, residues);
    const coefficient = Rational.of(term.coefficient.evaluate(q));
    const contribution = theta.mul(coefficient);
    value = value.add(contribution);
    return Object.freeze({ theta, coefficient, contribution });
  });
  return Object.freeze({ fieldSize: q, value, terms: Object.freeze(terms) });
}

/** Evaluate a supplied GL primary character at a rational Jordan class with q symbolic.
 * @throws RangeError for incompatible input or invalid class and character conditions at specialization. */
export function generalLinearCharacterExpression(
  input: RootDatum | RootDatumCoset,
  character: GeneralLinearJordanCharacter,
  parameter: readonly LinearJordanPrimary[],
  maximumTerms?: number,
): GeneralLinearCharacterExpression {
  return new GeneralLinearCharacterExpression(input, character, parameter, maximumTerms);
}
