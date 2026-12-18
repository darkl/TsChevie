// Lusztig–Srinivasan normalization as stated in Thiem–Vinroot,
// arXiv:math/0511220v1, Theorems 4.3 and 5.1. See docs/type-a-character-values.md.
import type { RootDatum } from '../../../../rootdata/RootDatum.js';
import type { RootDatumCoset } from '../../../../rootdata/RootDatumCoset.js';
import { enumerationBudget } from '../../../../rootdata/semisimple/geometric/TorsionCoordinates.js';
import { unitaryClassDomain } from '../../GeneralLinearClassFrame.js';
import {
  normalizedTypeAPrimary,
  unitaryPhases,
} from '../../symbolic/signed-cycles/TypeAPrimaryMatching.js';
import { orbitConditions } from '../../symbolic/PrimarySpectrum.js';
import { validatedEigenvalues } from '../../symbolic/ConstrainedSpecialization.js';
import type { SymbolicClassCondition } from '../../symbolic/SymbolicElementTypes.js';
import type { DeligneLusztigExpressionSpecialization } from '../../symbolic/ExpressionTypes.js';
import type { ValuePolynomial } from '../../../../algebra/RationalLaurentPolynomial.js';
import type { Matrix } from '../../../../algebra/Matrix.js';
import type {
  GeneralLinearJordanCharacter,
  LinearJordanPrimary,
  LinearCharacterCoordinate,
  LinearCharacterCondition,
  LinearCharacterTerm,
  SpecializedLinearCharacter,
} from './LinearCharacterTypes.js';
import { linearCharacterDomain } from './LinearCharacterDomain.js';
import { linearCharacterTerms } from './LinearCharacterExpansion.js';
import { specializeLinearCharacter } from './GeneralLinearCharacter.js';

/** An arbitrary-rank ordinary irreducible of GU_n(q), the full Hermitian isometry group. */
export class UnitaryCharacterExpression {
  readonly group: RootDatum;
  readonly coset: RootDatumCoset;
  readonly naturalWeights: Matrix;
  readonly character: GeneralLinearJordanCharacter;
  readonly parameter: readonly LinearJordanPrimary[];
  readonly degree: ValuePolynomial;
  readonly characterCoordinates: readonly LinearCharacterCoordinate[];
  readonly characterConditions: readonly LinearCharacterCondition[];
  readonly conditions: readonly SymbolicClassCondition[];
  readonly terms: readonly LinearCharacterTerm[];

  /** Construct signed-cycle ordinary values with q and the dual determinant characters formal.
   * GU denotes isometries. A degree-d dual coordinate has modulus q^d-(-1)^d.
   * @throws RangeError for a different lattice, Frobenius, invalid primary data or term budget overflow. */
  constructor(
    input: RootDatum | RootDatumCoset,
    character: GeneralLinearJordanCharacter,
    parameter: readonly LinearJordanPrimary[],
    maximumTerms: number = 100_000,
  ) {
    const domain = unitaryClassDomain(input);
    this.group = domain.group;
    this.coset = domain.coset;
    this.naturalWeights = domain.frame.weights;
    const budget = enumerationBudget(maximumTerms, 'maximumTerms');
    this.parameter = normalizedTypeAPrimary(this.naturalWeights.length, parameter, 'U');
    const orbits = this.parameter.map((p) => unitaryPhases(p.element, p.degree));
    this.conditions = orbitConditions(orbits);
    const data = linearCharacterDomain(this.naturalWeights.length, character, -1);
    this.character = data.character;
    this.degree = data.degree;
    this.characterCoordinates = data.coordinates;
    this.characterConditions = data.conditions;
    this.terms = linearCharacterTerms(this.character, this.parameter, orbits, budget, -1);
    Object.freeze(this);
  }

  /** Validate inverse-Frobenius primary and dual orbits and evaluate the exact character monomials. */
  specialize(options: DeligneLusztigExpressionSpecialization): SpecializedLinearCharacter {
    const { q, values } = validatedEigenvalues(
      this.parameter.map((p) => p.element),
      this.conditions,
      options,
    );
    return specializeLinearCharacter(this, q, values, options, -1);
  }
}

/** Evaluate an ordinary GU irreducible at a supplied rational Jordan class with q symbolic.
 * @throws RangeError for incompatible unitary lattices, invalid domains or a term budget overflow. */
export function unitaryCharacterExpression(
  input: RootDatum | RootDatumCoset,
  character: GeneralLinearJordanCharacter,
  parameter: readonly LinearJordanPrimary[],
  maximumTerms?: number,
): UnitaryCharacterExpression {
  return new UnitaryCharacterExpression(input, character, parameter, maximumTerms);
}
