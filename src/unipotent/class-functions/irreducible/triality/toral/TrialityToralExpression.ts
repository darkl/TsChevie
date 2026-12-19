import type { RootDatum } from '../../../../../rootdata/RootDatum.js';
import type { RootDatumCoset } from '../../../../../rootdata/RootDatumCoset.js';
import type { RootDatumSubcoset } from '../../../../../rootdata/RootDatumSubcoset.js';
import type { Matrix } from '../../../../../algebra/Matrix.js';
import { integer } from '../../../../../algebra/Rational.js';
import type { LaurentPolynomial } from '../../../../../algebra/LaurentPolynomial.js';
import type { CyclicTorusCharacterParameter } from '../../../symbolic/CyclicTorusCharacters.js';
import { validatedEigenvalues } from '../../../symbolic/ConstrainedSpecialization.js';
import { specializeExpressionTerms } from '../../../symbolic/EigenvalueSpecialization.js';
import { symbolicConstant } from '../../../symbolic/SymbolicElements.js';
import type {
  SymbolicElement,
  SymbolicClassCondition,
} from '../../../symbolic/SymbolicElementTypes.js';
import type {
  DeligneLusztigExpressionSpecialization,
  DeligneLusztigExpressionTerm,
} from '../../../symbolic/ExpressionTypes.js';
import { trialityToralDomain, type TrialityToralDomain } from './TrialityToralDomain.js';
import { trialityCharacterIdentifier } from '../TrialityInput.js';
import { trialityCyclicPoint, trialityToralClassData } from './TrialityToralClasses.js';
import type {
  TrialityToralCharacter,
  TrialityToralClass,
  TrialityToralCharacterCondition,
  SpecializedTrialityToralCharacter,
} from './TrialityToralTypes.js';

/**
 * Actual regular toral irreducibles of triality D4, with q formal.
 * This first family is Deriziotis–Michler [14,0], on the Phi12 torus.
 * Supplied classes are native rational unipotents, regular semisimple points,
 * or certified marked Jordan classes, including coupled involution centralizers.
 */
export class TrialityToralCharacterExpression {
  readonly group: RootDatum;
  readonly coset: RootDatumCoset;
  readonly torus: RootDatumSubcoset;
  readonly character: TrialityToralCharacter;
  readonly parameter: TrialityToralClass;
  readonly degree: LaurentPolynomial;
  readonly characterCoordinates: readonly CyclicTorusCharacterParameter[];
  readonly characterConditions: readonly TrialityToralCharacterCondition[];
  readonly conditions: readonly SymbolicClassCondition[];
  readonly terms: readonly DeligneLusztigExpressionTerm[];
  /** Primitive lambda in the caller's original integral character lattice. */
  readonly cyclicWeight: readonly number[];
  /** Unimodular rows lambda F^-j, fixing the cyclic-coordinate and dual-pairing convention. */
  readonly cyclicBasis: Matrix;
  /** All four rational Weyl-normalizer actions, retained individually in the original frame. */
  readonly normalizerActions: readonly Matrix[];
  readonly #domain: TrialityToralDomain;
  readonly #elements: readonly SymbolicElement[];

  /** Construct a positive-degree irreducible without choosing q, theta or eigenvalues.
   * Nonzero residues modulo Phi12(q) are regular; identify labels under ±1 and ±q^3.
   * The sign is positive since both the ambient group and this torus have even split rank.
   * @throws RangeError for another family, nontriality input, incompatible lattice or class labels. */
  constructor(
    input: RootDatumCoset,
    character: TrialityToralCharacter,
    parameter: TrialityToralClass,
  ) {
    if (character.family !== 'phi12' || !trialityCharacterIdentifier(character.name)) {
      throw new RangeError('Select the Phi12 triality family and a formal character identifier');
    }
    const domain = trialityToralDomain(input, character.torus, character.cyclicWeight);
    const data = trialityToralClassData(input, domain, parameter);
    this.#domain = domain;
    this.#elements = data.elements;
    this.group = input.W;
    this.coset = input;
    this.torus = domain.torus;
    this.character = Object.freeze({
      family: 'phi12',
      name: character.name,
      torus: domain.torus,
      cyclicWeight: domain.weight,
    });
    this.parameter = data.parameter;
    this.degree = domain.degree;
    this.cyclicWeight = domain.weight;
    this.cyclicBasis = domain.basis;
    this.normalizerActions = domain.normalizer;
    this.characterCoordinates = Object.freeze([
      Object.freeze({
        name: character.name,
        coordinate: 0,
        modulus: domain.modulus,
      }),
    ]);
    this.characterConditions = Object.freeze([
      Object.freeze({
        kind: 'nontrivial',
        coordinate: 0,
        modulus: domain.modulus,
      }),
    ]);
    this.conditions = data.conditions;
    this.terms = data.terms;
    Object.freeze(this);
  }

  /** Full original-basis torus point with lambda(t)=element and lambda F^-j(t)=element^(q^j).
   * @throws RangeError when the declared field is not contained in F_(q^12). */
  torusPoint(element: SymbolicElement): readonly SymbolicElement[] {
    return trialityCyclicPoint(this.#domain, element);
  }

  /** Lift the one formal character exponent to an integral X weight, without choosing q.
   * @throws RangeError for a nonintegral or unsafe numeric exponent. */
  ambientCharacter(exponent: number | bigint): readonly bigint[] {
    const power = integer(exponent);
    return Object.freeze(this.cyclicWeight.map((x) => BigInt(x) * power));
  }

  /** Validate class existence and the nontrivial dual parameter before exact cyclotomic evaluation.
   * Both are checked even on an empty rational torus intersection.
   * @throws RangeError for an invalid class, field or trivial/nonintegral character residue. */
  specialize(options: DeligneLusztigExpressionSpecialization): SpecializedTrialityToralCharacter {
    const { q, values } = validatedEigenvalues(this.#elements, this.conditions, options);
    if (options.character === undefined || options.character.length !== 1) {
      throw new RangeError('Select one nontrivial Phi12 character exponent');
    }
    const exponent = integer(options.character[0]);
    const modulus = this.#domain.modulus.evaluate(q).toBigInt();
    if (exponent % modulus === 0n) {
      throw new RangeError('A Phi12 irreducible requires a nontrivial regular character');
    }
    const result = specializeExpressionTerms(
      q,
      values,
      symbolicConstant(1).expression,
      1,
      this.terms,
      [exponent],
    );
    return Object.freeze({ fieldSize: result.fieldSize, value: result.value, terms: result.terms });
  }
}

/** Evaluate the Phi12 regular toral family on a supplied triality class, retaining formal theta terms.
 * @throws RangeError outside the documented family, lattice and class domains. */
export function trialityToralCharacterExpression(
  input: RootDatumCoset,
  character: TrialityToralCharacter,
  parameter: TrialityToralClass,
): TrialityToralCharacterExpression {
  return new TrialityToralCharacterExpression(input, character, parameter);
}
