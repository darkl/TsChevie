import { characteristicPolynomial } from '../../../../../algebra/CharacteristicPolynomial.js';
import { smithNormalForm } from '../../../../../algebra/IntegerLattice.js';
import { LaurentPolynomial, q } from '../../../../../algebra/LaurentPolynomial.js';
import {
  equalMatrices,
  fractions,
  identity,
  integerInverse,
  inverse,
  matrixPower,
  multiply,
  rationalMultiply,
  type Matrix,
} from '../../../../../algebra/Matrix.js';
import { integer, safeNumber } from '../../../../../algebra/Rational.js';
import type { RootDatumCoset } from '../../../../../rootdata/RootDatumCoset.js';
import type { RootDatumSubcoset } from '../../../../../rootdata/RootDatumSubcoset.js';
import { twistings } from '../../../../../rootdata/Twistings.js';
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
import {
  certifyRationalComponents,
  trialityDomainInput,
  trialityFixedCentralNode,
  trialityWeightValue,
} from '../TrialityInput.js';
import { TrialityRegularTorusCharacterExpression } from './TrialityRegularTorus.js';
import type { SpecializedTrialityToralCharacter } from './TrialityToralTypes.js';
import { trialityTorusDomain } from './TrialityTorusDomain.js';

/** Formal joint character theta of the Phi3-squared torus in ordinary family [12,0]. */
export interface TrialityPhi3SquaredToralCharacter {
  readonly name: string;
}

/** Two independent cyclic residues modulo Phi3(q), in the corrected source k,l order. */
export interface TrialityPhi3SquaredToralCharacterCoordinate extends CyclicTorusCharacterParameter {
  readonly coordinate: 0 | 1;
  readonly degree: 3;
}

/** Rational-normalizer action on row parameters (k,l), reduced in their respective cyclic moduli. */
export type TrialityPhi3SquaredToralParameterAction = readonly [
  readonly [LaurentPolynomial, LaurentPolynomial],
  readonly [LaurentPolynomial, LaurentPolynomial],
];

/** A named row exists only when no nonidentity rational-normalizer action fixes its parameter. */
export interface TrialityPhi3SquaredToralCharacterCondition {
  readonly kind: 'not-fixed';
  readonly action: TrialityPhi3SquaredToralParameterAction;
}

interface Phi3SquaredToralDomain {
  readonly torus: RootDatumSubcoset;
  readonly weights: readonly [readonly number[], readonly number[]];
  readonly normalizer: readonly Matrix[];
  readonly parameters: readonly TrialityPhi3SquaredToralParameterAction[];
  readonly conditions: readonly TrialityPhi3SquaredToralCharacterCondition[];
}

const domains = new WeakMap<RootDatumCoset, Phi3SquaredToralDomain>();

/** Certify both source generators and their full rational normalizer in the original X lattice.
 * The weights u,v and their inverse-Frobenius images span an index-four root sublattice.
 * Its two Phi3 relation blocks give the full finite character group, since Phi3(q) is odd.
 * No scalar lifts are added, and each normalizer matrix is derived on that same lattice. */
function phi3SquaredToralDomain(input: RootDatumCoset): Phi3SquaredToralDomain {
  trialityDomainInput(input);
  const prior = domains.get(input);
  if (prior !== undefined) {
    return prior;
  }
  certifyRationalComponents(input);
  const modulus = q.pow(2).add(q).add(1);
  const candidates = twistings(input, []).filter((T) =>
    characteristicPolynomial(T.F).equals(modulus.pow(2)),
  );
  if (candidates.length !== 1) {
    throw new RangeError(
      'The named Phi3-squared family requires one certified rational torus type',
    );
  }
  const torus = candidates[0];
  const data = trialityTorusDomain(input, torus);
  const fixed = trialityFixedCentralNode(
    input,
    'The Phi3-squared family needs the fixed triality node',
  );
  const outer = [0, 1, 2, 3].find((i) => i !== fixed);
  if (outer === undefined) {
    throw new RangeError('Missing triality arm');
  }
  const arm = input.W.simpleroots[outer];
  const first = multiply([arm], input.F)[0],
    second = multiply([arm], matrixPower(input.F, 2))[0];
  const weights = Object.freeze([
    Object.freeze(first.map((x, i) => 0 - x - second[i])),
    Object.freeze(first.map((x, i) => second[i] - x)),
  ] as const);
  const step = integerInverse(torus.F);
  const basis = weights.flatMap((weight) => [weight, multiply([weight], step)[0]]);
  const rootBasis = rationalMultiply(fractions(basis), inverse(fractions(input.W.simpleroots))).map(
    (row) =>
      row.map((x) => {
        if (x.denominator !== 1n) {
          throw new RangeError('The Phi3-squared source certificate must retain integral roots');
        }
        return safeNumber(x.numerator);
      }),
  );
  const smith = smithNormalForm(rootBasis),
    square = matrixPower(torus.F, 2);
  if (
    smith.rank !== 4 ||
    smith.diagonal.some((row, i) => row[i] !== (i < 2 ? 1n : 2n)) ||
    data.sign !== 1 ||
    data.normalizer.length !== 24 ||
    torus.F.some((row, i) => row.some((x, j) => x + square[i][j] + (i === j ? 1 : 0) !== 0))
  ) {
    throw new RangeError(
      'The source weights must give two Phi3 blocks with the certified order-24 rational normalizer',
    );
  }
  const toBasis = inverse(fractions(basis));
  const parameters = Object.freeze(
    data.normalizer.map((action) => {
      const rows = rationalMultiply(fractions(multiply(weights, action)), toBasis).map((row) =>
        row.map((x) => {
          if (x.denominator !== 1n) {
            throw new RangeError(
              'The rational normalizer must preserve the named integral source sublattice',
            );
          }
          return x.numerator;
        }),
      );
      return Object.freeze([
        Object.freeze([
          new LaurentPolynomial(rows[0].slice(0, 2)),
          new LaurentPolynomial(rows[0].slice(2, 4)),
        ] as const),
        Object.freeze([
          new LaurentPolynomial(rows[1].slice(0, 2)),
          new LaurentPolynomial(rows[1].slice(2, 4)),
        ] as const),
      ] as const);
    }),
  );
  const id = identity(input.W.rank);
  const result = Object.freeze({
    torus,
    weights,
    normalizer: data.normalizer,
    parameters,
    conditions: Object.freeze(
      parameters.flatMap((action, i) =>
        equalMatrices(data.normalizer[i], id)
          ? []
          : [Object.freeze({ kind: 'not-fixed' as const, action })],
      ),
    ),
  });
  domains.set(input, result);
  return result;
}

/** Actual regular toral family [12,0], with positive Deligne–Lusztig sign.
 * theta(a,b) has ordered cyclic exponents k,l modulo q²+q+1.
 * The twenty-four rational-normalizer actions identify labels; every nontrivial stabilizer
 * is excluded independently of class availability, torus misses and cancellation. */
export class TrialityPhi3SquaredToralCharacterExpression<Parameter extends TrialityOrdinaryClass> {
  readonly coset: RootDatumCoset;
  readonly torus: RootDatumSubcoset;
  readonly character: TrialityPhi3SquaredToralCharacter;
  readonly parameter: Parameter;
  readonly publishedCharacter: readonly [12, 0];
  readonly degree: LaurentPolynomial;
  readonly sign: 1;
  /** Source weights in the caller's original X basis. Their Frobenius span has index four
   * in the root lattice and induces an isomorphism on the odd-order finite character group. */
  readonly characterWeights: readonly [readonly number[], readonly number[]];
  readonly characterCoordinates: readonly TrialityPhi3SquaredToralCharacterCoordinate[];
  /** Original-X relation matrix qF_T−I; the source pairing does not alter the lattice. */
  readonly characterRelations: readonly (readonly LaurentPolynomial[])[];
  readonly normalizerActions: readonly Matrix[];
  /** Actions in the two named coordinates, in the same order as normalizerActions. */
  readonly normalizerParameters: readonly TrialityPhi3SquaredToralParameterAction[];
  readonly characterConditions: readonly TrialityPhi3SquaredToralCharacterCondition[];
  readonly contributions: readonly TrialityJordanContribution[];
  readonly terms: readonly DeligneLusztigExpressionTerm[];
  readonly #base: TrialityRegularTorusCharacterExpression<Parameter>;

  /** Construct on a native unipotent, owned regular or certified marked rational class.
   * @throws RangeError for invalid owners, names, unsupported class data or an uncertified pairing. */
  constructor(
    input: RootDatumCoset,
    character: TrialityPhi3SquaredToralCharacter,
    parameter: Parameter,
  ) {
    const domain = phi3SquaredToralDomain(input);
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
    this.publishedCharacter = Object.freeze([12, 0] as const);
    this.degree = base.degree;
    this.sign = 1;
    this.characterWeights = domain.weights;
    this.characterCoordinates = Object.freeze([
      Object.freeze({
        name: character.name,
        coordinate: 0 as const,
        degree: 3 as const,
        modulus: q.pow(2).add(q).add(1),
      }),
      Object.freeze({
        name: character.name,
        coordinate: 1 as const,
        degree: 3 as const,
        modulus: q.pow(2).add(q).add(1),
      }),
    ]);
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

  /** Evaluate after full class and original-lattice normalizer checks; character is [k,l].
   * @throws RangeError for incompatible fields, unavailable classes, wrong character shape or nonregular residues. */
  specialize(options: DeligneLusztigExpressionSpecialization): SpecializedTrialityToralCharacter {
    if (options.character?.length !== 2) {
      throw new RangeError('The Phi3-squared toral family needs two cyclic character exponents');
    }
    return this.#base.specialize({
      ...options,
      character: this.ambientCharacter([options.character[0], options.character[1]]),
    });
  }
}

/** Evaluate named regular toral ordinary family [12,0] in its original triality torus lattice.
 * @throws RangeError outside the documented class or regular-character domain.
 * @example
 * const f = trialityPhi3SquaredToralCharacterExpression(rootdatum('3D4'), {name:'theta'},
 *   {kind:'unipotent', characteristic:0, label:'71'});
 * f.publishedCharacter.join(','); // "12,0"
 */
export function trialityPhi3SquaredToralCharacterExpression<
  Parameter extends TrialityOrdinaryClass,
>(
  input: RootDatumCoset,
  character: TrialityPhi3SquaredToralCharacter,
  parameter: Parameter,
): TrialityPhi3SquaredToralCharacterExpression<Parameter> {
  return new TrialityPhi3SquaredToralCharacterExpression(input, character, parameter);
}
