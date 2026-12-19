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

/** Formal joint character theta of a Phi-squared or Phi6-squared torus. */
export interface TrialityPhiSquaredToralCharacter {
  readonly name: string;
}

/** Two independent cyclic residues in the corrected source k,l order. */
export interface TrialityPhiSquaredToralCharacterCoordinate<Degree extends 3 | 6>
  extends CyclicTorusCharacterParameter {
  readonly coordinate: 0 | 1;
  readonly degree: Degree;
}

/** Rational-normalizer action on row parameters (k,l), reduced in their respective cyclic moduli. */
export type TrialityPhiSquaredToralParameterAction = readonly [
  readonly [LaurentPolynomial, LaurentPolynomial],
  readonly [LaurentPolynomial, LaurentPolynomial],
];

/** A named row exists only when no nonidentity rational-normalizer action fixes its parameter. */
export interface TrialityPhiSquaredToralCharacterCondition {
  readonly kind: 'not-fixed';
  readonly action: TrialityPhiSquaredToralParameterAction;
}

interface PhiSquaredToralDomain {
  readonly torus: RootDatumSubcoset;
  readonly modulus: LaurentPolynomial;
  readonly weights: readonly [readonly number[], readonly number[]];
  readonly normalizer: readonly Matrix[];
  readonly parameters: readonly TrialityPhiSquaredToralParameterAction[];
  readonly conditions: readonly TrialityPhiSquaredToralCharacterCondition[];
}

const domains = {
  12: new WeakMap<RootDatumCoset, PhiSquaredToralDomain>(),
  13: new WeakMap<RootDatumCoset, PhiSquaredToralDomain>(),
};
const directions = { 12: 1, 13: -1 } as const;

/** Certify both source generators and their full rational normalizer in the original X lattice.
 * The weights u,v and their inverse-Frobenius images span an index-four root sublattice.
 * Its two matching cyclotomic relation blocks give the full finite character group, of odd order.
 * No scalar lifts are added, and each normalizer matrix is derived on that same lattice. */
function phiSquaredToralDomain(input: RootDatumCoset, family: 12 | 13): PhiSquaredToralDomain {
  trialityDomainInput(input);
  const cache = domains[family];
  const prior = cache.get(input);
  if (prior !== undefined) {
    return prior;
  }
  certifyRationalComponents(input);
  const direction = directions[family];
  const modulus = q.pow(2).add(q.mul(direction)).add(1);
  const candidates = twistings(input, []).filter((T) =>
    characteristicPolynomial(T.F).equals(modulus.pow(2)),
  );
  if (candidates.length !== 1) {
    throw new RangeError('The named Phi-squared family requires one certified rational torus type');
  }
  const torus = candidates[0];
  const data = trialityTorusDomain(input, torus);
  const fixed = trialityFixedCentralNode(
    input,
    'The Phi-squared family needs the fixed triality node',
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
          throw new RangeError('The Phi-squared source certificate must retain integral roots');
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
    torus.F.some((row, i) =>
      row.some((x, j) => direction * x + square[i][j] + (i === j ? 1 : 0) !== 0),
    )
  ) {
    throw new RangeError(
      'The source weights must give two matching cyclotomic blocks with the certified order-24 rational normalizer',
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
    modulus,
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
  cache.set(input, result);
  return result;
}

/** Shared actual regular toral construction for [12,0] and [13,0], with positive degree.
 * theta(a,b) has two ordered cyclic exponents k,l in the selected cyclotomic modulus.
 * The twenty-four rational-normalizer actions identify labels; every nontrivial stabilizer
 * is excluded independently of class availability, torus misses and cancellation. */
export class TrialityPhiSquaredToralCharacterExpression<
  Parameter extends TrialityOrdinaryClass,
  Family extends 12 | 13,
  Degree extends 3 | 6,
> {
  readonly coset: RootDatumCoset;
  readonly torus: RootDatumSubcoset;
  readonly character: TrialityPhiSquaredToralCharacter;
  readonly parameter: Parameter;
  readonly publishedCharacter: readonly [Family, 0];
  readonly degree: LaurentPolynomial;
  readonly sign: 1;
  /** Source weights in the caller's original X basis. Their Frobenius span has index four
   * in the root lattice and induces an isomorphism on the odd-order finite character group. */
  readonly characterWeights: readonly [readonly number[], readonly number[]];
  readonly characterCoordinates: readonly TrialityPhiSquaredToralCharacterCoordinate<Degree>[];
  /** Original-X relation matrix qF_T−I; the source pairing does not alter the lattice. */
  readonly characterRelations: readonly (readonly LaurentPolynomial[])[];
  readonly normalizerActions: readonly Matrix[];
  /** Actions in the two named coordinates, in the same order as normalizerActions. */
  readonly normalizerParameters: readonly TrialityPhiSquaredToralParameterAction[];
  readonly characterConditions: readonly TrialityPhiSquaredToralCharacterCondition[];
  readonly contributions: readonly TrialityJordanContribution[];
  readonly terms: readonly DeligneLusztigExpressionTerm[];
  readonly #base: TrialityRegularTorusCharacterExpression<Parameter>;

  /** Construct on a native unipotent, owned regular or certified marked rational class.
   * @throws RangeError for invalid owners, names, unsupported class data or an uncertified pairing. */
  constructor(
    input: RootDatumCoset,
    character: TrialityPhiSquaredToralCharacter,
    parameter: Parameter,
    family: Family,
    coordinateDegree: Degree,
  ) {
    if ((family === 12 && coordinateDegree !== 3) || (family === 13 && coordinateDegree !== 6)) {
      throw new RangeError('The cyclotomic character chart must match the named toral family');
    }
    const domain = phiSquaredToralDomain(input, family);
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
    this.characterCoordinates = Object.freeze([
      Object.freeze({
        name: character.name,
        coordinate: 0 as const,
        degree: coordinateDegree,
        modulus: domain.modulus,
      }),
      Object.freeze({
        name: character.name,
        coordinate: 1 as const,
        degree: coordinateDegree,
        modulus: domain.modulus,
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
      throw new RangeError('The Phi-squared toral family needs two cyclic character exponents');
    }
    return this.#base.specialize({
      ...options,
      character: this.ambientCharacter([options.character[0], options.character[1]]),
    });
  }
}
