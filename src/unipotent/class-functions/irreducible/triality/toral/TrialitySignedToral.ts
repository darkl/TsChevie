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
import { subspets, type RootDatumSubcoset } from '../../../../../rootdata/RootDatumSubcoset.js';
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
  trialityNegativeTwist,
  trialityWeightValue,
} from '../TrialityInput.js';
import { TrialityRegularTorusCharacterExpression } from './TrialityRegularTorus.js';
import type { SpecializedTrialityToralCharacter } from './TrialityToralTypes.js';
import { trialityTorusDomain } from './TrialityTorusDomain.js';

const charts = {
  6: { direction: 1, cubicDegree: 3, baseDegree: 1 },
  15: { direction: -1, cubicDegree: 6, baseDegree: 2 },
} as const;
type FamilyIndex = keyof typeof charts;
type Chart<Family extends FamilyIndex> = (typeof charts)[Family];

/** Formal joint character of the two cyclic factors of [6,0] or [15,0]. */
export interface TrialitySignedToralCharacter {
  readonly name: string;
}

/** The first character coordinate is cubic and the second uses the base field.
 * A negative return doubles each eigenvalue field degree. */
export type TrialitySignedToralCharacterCoordinate<Family extends FamilyIndex> =
  CyclicTorusCharacterParameter &
    (
      | { readonly coordinate: 0; readonly degree: Chart<Family>['cubicDegree'] }
      | { readonly coordinate: 1; readonly degree: Chart<Family>['baseDegree'] }
    );

/** Rational-normalizer action on row parameters (k,l), reduced in their respective cyclic moduli. */
export type TrialitySignedToralParameterAction = readonly [
  readonly [LaurentPolynomial, LaurentPolynomial],
  readonly [LaurentPolynomial, LaurentPolynomial],
];

/** A named row exists only when no nonidentity rational-normalizer action fixes its parameter. */
export interface TrialitySignedToralCharacterCondition {
  readonly kind: 'not-fixed';
  readonly action: TrialitySignedToralParameterAction;
}

interface SignedToralDomain {
  readonly torus: RootDatumSubcoset;
  readonly cubicModulus: LaurentPolynomial;
  readonly baseModulus: LaurentPolynomial;
  readonly weights: readonly [readonly number[], readonly number[]];
  readonly normalizer: readonly Matrix[];
  readonly parameters: readonly TrialitySignedToralParameterAction[];
  readonly conditions: readonly TrialitySignedToralCharacterCondition[];
}

const domains = {
  6: new WeakMap<RootDatumCoset, SignedToralDomain>(),
  15: new WeakMap<RootDatumCoset, SignedToralDomain>(),
};

/** Certify the source pairing in the actual root lattice before using its two cyclic coordinates.
 * An arm u, u F_T^-1, u F_T^-2 and the root sum v form a unimodular root basis.
 * The signed returns u F_T^3 = e u and v F_T = e v give periods q³−e and q−e.
 * The Weyl twist acts trivially modulo the roots, so the central-cover certificate
 * identifies the finite character module also for the simply connected form. */
function signedToralDomain(input: RootDatumCoset, family: FamilyIndex): SignedToralDomain {
  trialityDomainInput(input);
  const cache = domains[family];
  const prior = cache.get(input);
  if (prior !== undefined) {
    return prior;
  }
  certifyRationalComponents(input);
  const fixed = trialityFixedCentralNode(
    input,
    'The signed toral family needs the fixed triality node',
  );
  const outer = [0, 1, 2, 3].find((i) => i !== fixed);
  if (outer === undefined) {
    throw new RangeError('Missing triality arm');
  }
  const { direction } = charts[family];
  const cubicModulus = q.pow(3).sub(direction);
  const baseModulus = q.sub(direction);
  let twist: readonly number[] = [];
  if (direction === -1) {
    twist = trialityNegativeTwist(input);
  }
  const torus = subspets(input, [], twist);
  const data = trialityTorusDomain(input, torus);
  const weights = Object.freeze([
    Object.freeze([...input.W.simpleroots[outer]]),
    Object.freeze(
      input.W.simpleroots[fixed].map((_, j) =>
        input.W.simpleroots.reduce((sum, r) => sum + r[j], 0),
      ),
    ),
  ] as const);
  const step = integerInverse(torus.F);
  const basis = [
    weights[0],
    multiply([weights[0]], step)[0],
    multiply([weights[0]], matrixPower(step, 2))[0],
    weights[1],
  ];
  const rootBasis = rationalMultiply(fractions(basis), inverse(fractions(input.W.simpleroots))).map(
    (row) =>
      row.map((x) => {
        if (x.denominator !== 1n) {
          throw new RangeError('The signed toral certificate must use integral roots');
        }
        return safeNumber(x.numerator);
      }),
  );
  integerInverse(rootBasis);
  if (
    !data.modulus.equals(cubicModulus.mul(baseModulus)) ||
    data.sign !== 1 ||
    data.normalizer.length !== 12 ||
    !equalMatrices(multiply([weights[0]], matrixPower(torus.F, 3)), [
      weights[0].map((x) => direction * x),
    ]) ||
    !equalMatrices(multiply([weights[1]], torus.F), [weights[1].map((x) => direction * x)])
  ) {
    throw new RangeError(
      'The torus requires the signed cubic and base-field returns and twelve rational actions',
    );
  }
  // Modulo qF_T−I the inverse-Frobenius steps contribute q and q².
  // Keeping the v column separate retains the different period of the second slot.
  const toBasis = inverse(fractions(basis));
  const parameters = Object.freeze(
    data.normalizer.map((action) => {
      const rows = rationalMultiply(fractions(multiply(weights, action)), toBasis).map((row) =>
        row.map((x) => {
          if (x.denominator !== 1n) {
            throw new RangeError('The torus normalizer must preserve its integral source pairing');
          }
          return x.numerator;
        }),
      );
      return Object.freeze([
        Object.freeze([
          new LaurentPolynomial(rows[0].slice(0, 3)),
          LaurentPolynomial.of(rows[0][3]),
        ] as const),
        Object.freeze([
          new LaurentPolynomial(rows[1].slice(0, 3)),
          LaurentPolynomial.of(rows[1][3]),
        ] as const),
      ] as const);
    }),
  );
  const id = identity(input.W.rank);
  const result = Object.freeze({
    torus,
    cubicModulus,
    baseModulus,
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

/** Shared regular toral families [6,0] and [15,0], with positive Deligne–Lusztig sign.
 * The twelve rational-normalizer actions identify labels; every nontrivial stabilizer
 * is excluded independently of class availability, torus misses and cancellation. */
export class TrialitySignedToralCharacterExpression<
  Parameter extends TrialityOrdinaryClass,
  Family extends FamilyIndex,
> {
  readonly coset: RootDatumCoset;
  readonly torus: RootDatumSubcoset;
  readonly character: TrialitySignedToralCharacter;
  readonly parameter: Parameter;
  readonly publishedCharacter: readonly [Family, 0];
  readonly degree: LaurentPolynomial;
  readonly sign: 1;
  /** Primitive source coordinates as rows in the caller's original integral X basis. */
  readonly characterWeights: readonly [readonly number[], readonly number[]];
  readonly characterCoordinates: readonly TrialitySignedToralCharacterCoordinate<Family>[];
  /** Original-X relation matrix qF_T−I; the source pairing does not alter the lattice. */
  readonly characterRelations: readonly (readonly LaurentPolynomial[])[];
  readonly normalizerActions: readonly Matrix[];
  /** Actions in the two named coordinates, in the same order as normalizerActions. */
  readonly normalizerParameters: readonly TrialitySignedToralParameterAction[];
  readonly characterConditions: readonly TrialitySignedToralCharacterCondition[];
  readonly contributions: readonly TrialityJordanContribution[];
  readonly terms: readonly DeligneLusztigExpressionTerm[];
  readonly #base: TrialityRegularTorusCharacterExpression<Parameter>;

  /** Construct on a native unipotent, owned regular or certified marked rational class.
   * @throws RangeError for invalid owners, names, unsupported class data or an uncertified pairing. */
  constructor(
    input: RootDatumCoset,
    character: TrialitySignedToralCharacter,
    parameter: Parameter,
    family: Family,
  ) {
    const domain = signedToralDomain(input, family);
    const chart = charts[family];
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
        degree: chart.cubicDegree,
        modulus: domain.cubicModulus,
      }),
      Object.freeze({
        name: character.name,
        coordinate: 1 as const,
        degree: chart.baseDegree,
        modulus: domain.baseModulus,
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
      throw new RangeError('The signed toral family needs two cyclic character exponents');
    }
    return this.#base.specialize({
      ...options,
      character: this.ambientCharacter([options.character[0], options.character[1]]),
    });
  }
}
