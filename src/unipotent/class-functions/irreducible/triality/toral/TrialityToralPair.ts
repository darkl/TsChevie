import { LaurentPolynomial } from '../../../../../algebra/LaurentPolynomial.js';
import {
  equalMatrices,
  fractions,
  identity,
  inverse,
  multiply,
  rationalMultiply,
  type Matrix,
} from '../../../../../algebra/Matrix.js';
import { integer, safeNumber } from '../../../../../algebra/Rational.js';
import type { RootDatumCoset } from '../../../../../rootdata/RootDatumCoset.js';
import type { RootDatumSubcoset } from '../../../../../rootdata/RootDatumSubcoset.js';
import type { CyclicTorusCharacterParameter } from '../../../symbolic/CyclicTorusCharacters.js';
import type {
  DeligneLusztigExpressionSpecialization,
  DeligneLusztigExpressionTerm,
} from '../../../symbolic/ExpressionTypes.js';
import { thetaExpression } from '../../../symbolic/SymbolicElementArithmetic.js';
import type { SymbolicClassCondition } from '../../../symbolic/SymbolicElementTypes.js';
import type {
  TrialityJordanContribution,
  TrialityOrdinaryClass,
} from '../classes/TrialityClassTypes.js';
import { trialityWeightValue } from '../TrialityInput.js';
import { TrialityRegularTorusCharacterExpression } from './TrialityRegularTorus.js';
import type { SpecializedTrialityToralCharacter } from './TrialityToralTypes.js';

type WeightPair = readonly [readonly number[], readonly number[]];
type PolynomialPair = readonly [LaurentPolynomial, LaurentPolynomial];

/** A joint character in the source's ordered (k,l) coordinates. */
export interface TrialityToralPairCharacter {
  readonly name: string;
}

/** Row action on (k,l). Each column is reduced in the period of its own coordinate. */
export type TrialityToralPairAction = readonly [PolynomialPair, PolynomialPair];

/** Each nonidentity rational action must move the joint parameter. */
export interface TrialityToralPairCondition {
  readonly kind: 'not-fixed';
  readonly action: TrialityToralPairAction;
}

/** Common data after the family has certified its lattice index, sign and rational returns. */
export interface TrialityToralPairDomain {
  readonly torus: RootDatumSubcoset;
  readonly weights: WeightPair;
  readonly normalizer: readonly Matrix[];
  readonly parameters: readonly TrialityToralPairAction[];
  readonly conditions: readonly TrialityToralPairCondition[];
}

/** Express a proposed source basis in the root lattice before checking its index. */
export function trialityRootBasis(input: RootDatumCoset, basis: Matrix): Matrix {
  const toRoots = inverse(fractions(input.W.simpleroots));
  return rationalMultiply(fractions(basis), toRoots).map((row) =>
    row.map((x) => {
      if (x.denominator !== 1n) {
        throw new RangeError(
          'The two toral weights and their Frobenius translates must lie in the root lattice',
        );
      }
      return safeNumber(x.numerator);
    }),
  );
}

/** Convert the rational normalizer to the two source coordinates in its original order.
 * The basis concatenates the inverse-Frobenius chains of u and v. Modulo qF_T−I
 * each step contributes a power of q. The boundary is 3+1 for signed returns
 * and 2+2 for the two matching cyclotomic blocks. */
export function trialityToralPairDomain(
  torus: RootDatumSubcoset,
  weights: WeightPair,
  normalizer: readonly Matrix[],
  basis: Matrix,
  firstBlockSize: 2 | 3,
): TrialityToralPairDomain {
  const toBasis = inverse(fractions(basis));
  const parameters = normalizer.map((action): TrialityToralPairAction => {
    const rows = rationalMultiply(fractions(multiply(weights, action)), toBasis);
    const images = rows.map((row): PolynomialPair => {
      const coefficients = row.map((x) => {
        if (x.denominator !== 1n) {
          throw new RangeError(
            'The rational normalizer must preserve the named integral source sublattice',
          );
        }
        return x.numerator;
      });
      return Object.freeze([
        new LaurentPolynomial(coefficients.slice(0, firstBlockSize)),
        new LaurentPolynomial(coefficients.slice(firstBlockSize)),
      ] as const);
    });
    return Object.freeze([images[0], images[1]] as const);
  });
  const id = identity(torus.W.rank);
  const conditions = parameters.flatMap((action, i) =>
    equalMatrices(normalizer[i], id) ? [] : [Object.freeze({ kind: 'not-fixed' as const, action })],
  );
  return Object.freeze({
    torus,
    weights,
    normalizer,
    parameters: Object.freeze(parameters),
    conditions: Object.freeze(conditions),
  });
}

/** Project each original-X contribution onto the two marked weights. Specialization
 * pulls the two exponents back to X for the full regularity and lattice checks. */
export abstract class TrialityToralPairExpression<
  Parameter extends TrialityOrdinaryClass,
  Family extends 6 | 12 | 13 | 15,
  Coordinate extends CyclicTorusCharacterParameter,
> {
  readonly coset: RootDatumCoset;
  readonly torus: RootDatumSubcoset;
  readonly character: TrialityToralPairCharacter;
  readonly parameter: Parameter;
  readonly publishedCharacter: readonly [Family, 0];
  readonly degree: LaurentPolynomial;
  readonly sign: 1;
  /** Ordered source weights as rows in the caller's integral X basis. */
  readonly characterWeights: readonly [readonly number[], readonly number[]];
  readonly characterCoordinates: readonly Coordinate[];
  /** Original-X relation matrix qF_T−I; the source pairing does not alter the lattice. */
  readonly characterRelations: readonly (readonly LaurentPolynomial[])[];
  readonly normalizerActions: readonly Matrix[];
  /** Actions in the two named coordinates, in the same order as normalizerActions. */
  readonly normalizerParameters: readonly TrialityToralPairAction[];
  readonly characterConditions: readonly TrialityToralPairCondition[];
  readonly contributions: readonly TrialityJordanContribution[];
  readonly terms: readonly DeligneLusztigExpressionTerm[];
  readonly #base: TrialityRegularTorusCharacterExpression<Parameter>;

  /** Construct on a native unipotent, owned regular or certified marked rational class.
   * @throws RangeError for invalid owners, names, unsupported class data or an uncertified pairing. */
  protected constructor(
    input: RootDatumCoset,
    character: TrialityToralPairCharacter,
    parameter: Parameter,
    family: Family,
    domain: TrialityToralPairDomain,
    coordinates: readonly [Coordinate, Coordinate],
  ) {
    const base = new TrialityRegularTorusCharacterExpression(
      input,
      { ...character, torus: domain.torus },
      parameter,
    );
    this.#base = base;
    this.coset = input;
    this.torus = domain.torus;
    this.character = Object.freeze({ name: character.name });
    this.parameter = base.parameter;
    this.publishedCharacter = Object.freeze([family, 0] as const);
    this.degree = base.degree;
    this.sign = 1;
    this.characterWeights = domain.weights;
    this.characterCoordinates = Object.freeze(coordinates);
    this.characterRelations = base.characterRelations;
    this.normalizerActions = domain.normalizer;
    this.normalizerParameters = domain.parameters;
    this.characterConditions = domain.conditions;
    this.contributions = base.contributions;
    this.terms = Object.freeze(
      base.contributions.map((c) =>
        Object.freeze({
          coefficient: c.coefficient,
          theta: thetaExpression(
            domain.weights.map((weight) => trialityWeightValue(weight, c.point).expression),
          ),
        }),
      ),
    );
    Object.freeze(this);
  }

  /** Class availability conditions, independent of the separate character domain and value. */
  get conditions(): readonly SymbolicClassCondition[] {
    return this.#base.conditions;
  }

  /** Pull the ordered named parameters back to the original X lattice.
   * @throws RangeError for a nonintegral or unsafe numeric exponent. */
  ambientCharacter(exponents: readonly [number | bigint, number | bigint]): readonly bigint[] {
    const k = integer(exponents[0]),
      l = integer(exponents[1]);
    return Object.freeze(
      this.characterWeights[0].map(
        (x, i) => BigInt(x) * k + BigInt(this.characterWeights[1][i]) * l,
      ),
    );
  }

  /** Evaluate on the character pair [k,l] after class and original-lattice normalizer checks.
   * @throws RangeError for incompatible fields, unavailable classes, wrong character shape or nonregular residues. */
  specialize(options: DeligneLusztigExpressionSpecialization): SpecializedTrialityToralCharacter {
    if (options.character?.length !== 2) {
      throw new RangeError('A two-parameter toral family needs two cyclic character exponents');
    }
    return this.#base.specialize({
      ...options,
      character: this.ambientCharacter([options.character[0], options.character[1]]),
    });
  }
}
