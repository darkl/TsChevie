import type { RootDatum } from '../../../../rootdata/RootDatum.js';
import type { RootDatumCoset } from '../../../../rootdata/RootDatumCoset.js';
import type { DeligneLusztigExpressionSpecialization } from '../../symbolic/ExpressionTypes.js';
import { SymplecticCharacterExpression } from '../even-symplectic/SymplecticCharacterExpression.js';
import type {
  SymplecticCharacterExpressionData,
  SpecializedSymplecticCharacterExpression,
} from '../even-symplectic/EvenCharacterTypes.js';
import { oddOrthogonalPolarClass } from './PolarOrthogonalClass.js';
import type {
  OddOrthogonalPolarClass,
  OddOrthogonalPolarCharacter,
  OddOrthogonalPolarParameter,
} from './PolarOrthogonalTypes.js';

/**
 * Actual irreducible values in SO_(2n+1) at even q, pulled back from Sp_(2n).
 * A finite-group isomorphism preserves individual rows and rational classes.
 * The quotient labels retain their component indices, including nonuniform terms.
 */
export class OddOrthogonalPolarExpression {
  readonly group: RootDatum;
  readonly coset?: RootDatumCoset;
  readonly character: OddOrthogonalPolarCharacter;
  readonly parameter: OddOrthogonalPolarParameter;
  readonly polarClass: OddOrthogonalPolarClass;
  readonly degree: SymplecticCharacterExpressionData['degree'];
  readonly characterCoordinates: SymplecticCharacterExpressionData['characterCoordinates'];
  readonly characterConditions: SymplecticCharacterExpressionData['characterConditions'];
  readonly conditions: SymplecticCharacterExpressionData['conditions'];
  readonly terms: SymplecticCharacterExpressionData['terms'];
  readonly selfDualUnipotentOrbit: SymplecticCharacterExpressionData['selfDualUnipotentOrbit'];
  readonly #quotient: SymplecticCharacterExpression;

  /**
   * Retain the caller's SO vector lattice and full identity Frobenius.
   * The character uses the same residual indices and type-A determinant
   * characters as Sp, with characteristic explicitly equal to two.
   * @throws RangeError for an invalid SO frame, class, character, characteristic,
   * odd-only option or term-budget overflow.
   */
  constructor(
    input: RootDatum | RootDatumCoset,
    character: OddOrthogonalPolarCharacter,
    parameter: OddOrthogonalPolarParameter,
    maximumTerms: number = 100_000,
  ) {
    if (
      character.characteristic !== 2 ||
      parameter.kind !== 'odd-orthogonal' ||
      parameter.stratum !== 'polar-quotient' ||
      [
        'negative',
        'negativePlane',
        'constituent',
        'spinorTwist',
        'orientation',
        'orthogonal',
        'descent',
        'multiplierCharacter',
      ].some((key) => key in character)
    ) {
      throw new RangeError(
        'Even-field odd SO uses polar-quotient classes and symplectic character labels',
      );
    }
    this.polarClass = oddOrthogonalPolarClass(input, parameter.quotient);
    this.group = this.polarClass.group;
    if (this.polarClass.coset !== undefined) {
      this.coset = this.polarClass.coset;
    }
    this.parameter = this.polarClass.parameter;
    this.#quotient = new SymplecticCharacterExpression(
      this.polarClass.quotientGroup,
      character,
      this.parameter.quotient,
      maximumTerms,
    );
    const source = this.#quotient;
    let residual: Pick<OddOrthogonalPolarCharacter, 'residual'> = {};
    if (source.character.residual !== undefined) {
      residual = { residual: source.character.residual };
    }
    this.character = Object.freeze({
      characteristic: 2,
      factors: source.character.factors,
      ...residual,
    });
    this.degree = source.degree;
    this.characterCoordinates = source.characterCoordinates;
    this.characterConditions = source.characterConditions;
    this.conditions = source.conditions;
    this.terms = source.terms;
    this.selfDualUnipotentOrbit = source.selfDualUnipotentOrbit;
    Object.freeze(this);
  }

  /**
   * Check the even field, exact eigenvalues, class and dual-character conditions
   * before evaluating the transported cyclotomic sum.
   * @throws RangeError for an incompatible field, absent class or invalid character residue.
   */
  specialize(
    options: DeligneLusztigExpressionSpecialization,
  ): SpecializedSymplecticCharacterExpression {
    return this.#quotient.specialize(options);
  }
}
