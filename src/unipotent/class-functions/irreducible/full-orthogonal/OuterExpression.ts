import type { RootDatum } from '../../../../rootdata/RootDatum.js';
import type { RootDatumCoset } from '../../../../rootdata/RootDatumCoset.js';
import { enumerationBudget } from '../../../../rootdata/semisimple/geometric/TorsionCoordinates.js';
import type { ValuePolynomial } from '../../../../algebra/RationalLaurentPolynomial.js';
import { LaurentPolynomial } from '../../../../algebra/LaurentPolynomial.js';
import { valueProduct } from '../../../green/factorization/GreenPolynomials.js';
import type { DeligneLusztigExpressionSpecialization } from '../../symbolic/ExpressionTypes.js';
import type {
  SymbolicElement,
  SymbolicClassCondition,
} from '../../symbolic/SymbolicElementTypes.js';
import type { EvenOrthogonalCharacteristicTwoCharacter } from '../../catalogs/orthogonal/CharacteristicTwoTypes.js';
import {
  normalizedEvenFieldCharacter,
  normalizedOrthogonalCharacter,
  orthogonalCharacterDomain,
  orthogonalCharacterDegree,
  orthogonalCharacterCoordinates,
} from '../orthogonal/OrthogonalCharacterDomain.js';
import { markedSymbol } from '../orthogonal/OrthogonalPairedExpansion.js';
import { specializeOrthogonalCharacter } from '../orthogonal/OrthogonalCharacterTerms.js';
import type {
  OrthogonalCharacterTerm,
  OrthogonalCharacterCoordinate,
  OrthogonalCharacterCondition,
  OrthogonalJordanCharacter,
  SpecializedOrthogonalCharacterExpression,
} from '../orthogonal/OrthogonalCharacterTypes.js';
import { outerClassData } from './OuterClasses.js';
import { oddOuterTerms } from './OddFieldTraces.js';
import { evenOuterTerms } from './EvenFieldTraces.js';
import type {
  OddFieldOrthogonalOuterClass,
  EvenFieldOrthogonalOuterClass,
  OrthogonalExtension,
  OuterSymbols,
} from './OuterTypes.js';

/** Certify the graph stabilizer and fixed-symbol ordering of an SO label. */
export function outerSymbols(character: OrthogonalJordanCharacter): OuterSymbols {
  let negative = character.negative;
  if (character.negativePlane !== undefined) {
    negative = { ...character.negativePlane, rank: 1, characterIndex: 0 };
  }
  const a = markedSymbol(character.residual),
    b = markedSymbol(negative);
  if ((!a.degenerate && !b.degenerate) !== (character.constituent !== undefined)) {
    throw new RangeError('Choose a constituent exactly when both fixed symbols are nondegenerate');
  }
  return {
    first: a.rows,
    second: b.rows,
    negative,
    firstDegenerate: a.degenerate,
    secondDegenerate: b.degenerate,
    induced: a.degenerate && b.degenerate,
  };
}

/** One extension choice applies on both Dickson components of the full isometry group. */
export function checkedOrthogonalExtension(
  labels: OuterSymbols,
  extension: OrthogonalExtension,
): OrthogonalExtension {
  if (labels.induced) {
    if (extension !== 'induced') {
      throw new RangeError('The SO row is not invariant. Select induced');
    }
  } else if (extension !== 1 && extension !== -1) {
    throw new RangeError('An invariant SO label requires an extension sign');
  }
  return extension;
}

/** An ordinary O(2n) row on the nonidentity component, in its supplied SO vector frame. */
export class EvenOrthogonalOuterCharacterExpression {
  readonly group: RootDatum;
  readonly coset?: RootDatumCoset;
  /** An SO label, with the original characteristic and determinant coordinates. */
  readonly character: OrthogonalJordanCharacter | EvenOrthogonalCharacteristicTwoCharacter;
  /** Rational fixed-space marks and nonfixed primaries of the supplied outer class. */
  readonly parameter: OddFieldOrthogonalOuterClass | EvenFieldOrthogonalOuterClass;
  /** Two extensions differ by the determinant or Dickson character. */
  readonly extension: OrthogonalExtension;
  /** The O degree. Induction doubles the SO degree. */
  readonly degree: ValuePolynomial;
  /** Determinant-character exponents on the free GL/unitary dual factors, in factor order. */
  readonly characterCoordinates: readonly OrthogonalCharacterCoordinate[];
  /** Full-orbit and disjointness constraints on those dual character exponents. */
  readonly characterConditions: readonly OrthogonalCharacterCondition[];
  /** Field and eigenvalue constraints are checked even on a zero trace. */
  readonly conditions: readonly SymbolicClassCondition[];
  /** Nonzero traces with exact polynomial coefficients and formal determinant arguments. */
  readonly terms: readonly OrthogonalCharacterTerm[];
  readonly #elements: readonly SymbolicElement[];

  /**
   * Construct a twisted trace without fixing a finite field.
   * @param input Split or nonsplit SO vector datum of the identity component.
   * @param character The connected row. Use characteristic: 2 for even fields.
   * @param parameter Rational outer class with its fixed primary labels.
   * @param extension Choose 1 or −1 for an invariant row, induced otherwise.
   * @param maximumTerms Limit on the expansion and matched points.
   * @throws RangeError on incompatible labels, unsupported traces or budget overflow.
   */
  constructor(
    input: RootDatum | RootDatumCoset,
    character: OrthogonalJordanCharacter | EvenOrthogonalCharacteristicTwoCharacter,
    parameter: OddFieldOrthogonalOuterClass | EvenFieldOrthogonalOuterClass,
    extension: OrthogonalExtension,
    maximumTerms: number = 100_000,
  ) {
    const domain = orthogonalCharacterDomain(input, { kind: 'even-orthogonal' });
    const budget = enumerationBudget(maximumTerms, 'maximumTerms');
    let row;
    if ('characteristic' in character) {
      if (parameter.kind !== 'even-field') {
        throw new RangeError('Select compatible characteristic-two outer class and character data');
      }
      row = normalizedEvenFieldCharacter(character, domain);
    } else {
      if (parameter.kind !== 'odd-field') {
        throw new RangeError('Select an odd-field outer class for this SO label');
      }
      row = normalizedOrthogonalCharacter(character, domain);
    }
    const symbols = outerSymbols(row);
    const data = outerClassData(domain, parameter);
    this.group = domain.group;
    if (domain.coset !== undefined) {
      this.coset = domain.coset;
    }
    this.character = row;
    this.parameter = data.parameter;
    this.extension = checkedOrthogonalExtension(symbols, extension);
    const { coordinates, conditions } = orthogonalCharacterCoordinates(row);
    this.characterCoordinates = coordinates;
    this.characterConditions = conditions;
    this.conditions = data.conditions;
    this.#elements = data.elements;
    const degree = orthogonalCharacterDegree(row, domain);
    if (this.extension === 'induced') {
      this.degree = valueProduct([degree, new LaurentPolynomial([2])]);
      this.terms = Object.freeze([]);
    } else {
      this.degree = degree;
      if ('plus' in data) {
        this.terms = oddOuterTerms(domain, row, symbols, data, this.extension, budget);
      } else {
        this.terms = evenOuterTerms(domain, row, symbols.first, data, this.extension, budget);
      }
    }
    Object.freeze(this);
  }

  /** Check field and dual orbits, then evaluate every phase in exact cyclotomic arithmetic.
   * @throws RangeError for incompatible field, class or character coordinates. */
  specialize(
    options: DeligneLusztigExpressionSpecialization,
  ): SpecializedOrthogonalCharacterExpression {
    return specializeOrthogonalCharacter(this, this.#elements, options);
  }
}

/**
 * Evaluate an O(2n) irreducible on a determinant-negative or Dickson-odd class.
 * In odd characteristic +1 uses the marked Waldspurger extension. In characteristic
 * two +1 uses the marked symbol and folded rank sign. Pass the sign returned by
 * `evenOrthogonalOuterExtensionData` for the connected-induction order of Theorem 8.1.
 * For a single raw torus use `evenOrthogonalOuterTorusExpression`.
 * Induction from a noninvariant SO row gives zero throughout the outer component.
 * @throws RangeError for incompatible extension choices or unsupported labels.
 */
export function evenOrthogonalOuterCharacterExpression(
  input: RootDatum | RootDatumCoset,
  character: OrthogonalJordanCharacter | EvenOrthogonalCharacteristicTwoCharacter,
  parameter: OddFieldOrthogonalOuterClass | EvenFieldOrthogonalOuterClass,
  extension: OrthogonalExtension,
  maximumTerms?: number,
): EvenOrthogonalOuterCharacterExpression {
  return new EvenOrthogonalOuterCharacterExpression(
    input,
    character,
    parameter,
    extension,
    maximumTerms,
  );
}
