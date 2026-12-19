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
  trialityWeightValue,
} from '../TrialityInput.js';
import { TrialityRegularTorusCharacterExpression } from './TrialityRegularTorus.js';
import type { SpecializedTrialityToralCharacter } from './TrialityToralTypes.js';
import { trialityTorusDomain } from './TrialityTorusDomain.js';

/** Formal joint character theta of the split cubic torus in ordinary family [6,0]. */
export interface TrialitySplitToralCharacter {
  readonly name: string;
}

/** Independent cyclic residues k modulo q³−1 and l modulo q−1, in source order. */
export type TrialitySplitToralCharacterCoordinate = CyclicTorusCharacterParameter &
  ({ readonly coordinate: 0; readonly degree: 3 } | { readonly coordinate: 1; readonly degree: 1 });

/** Rational-normalizer action on row parameters (k,l), reduced in their respective cyclic moduli. */
export type TrialitySplitToralParameterAction = readonly [
  readonly [LaurentPolynomial, LaurentPolynomial],
  readonly [LaurentPolynomial, LaurentPolynomial],
];

/** A named row exists only when no nonidentity rational-normalizer action fixes its parameter. */
export interface TrialitySplitToralCharacterCondition {
  readonly kind: 'not-fixed';
  readonly action: TrialitySplitToralParameterAction;
}

interface SplitToralDomain {
  readonly torus: RootDatumSubcoset;
  readonly weights: readonly [readonly number[], readonly number[]];
  readonly normalizer: readonly Matrix[];
  readonly parameters: readonly TrialitySplitToralParameterAction[];
  readonly conditions: readonly TrialitySplitToralCharacterCondition[];
}

const domains = new WeakMap<RootDatumCoset, SplitToralDomain>();

/** Certify the source pairing in the actual root lattice before using its two cyclic coordinates.
 * An arm lambda, lambda F^-1, lambda F^-2 and the sum of the four simple roots form
 * a unimodular root basis. Its relation module is Z/(q³−1) plus Z/(q−1).
 * The central-cover certificate identifies this module with the full fixed-point
 * character lattice also for the simply connected form; no lattice is replaced. */
function splitToralDomain(input: RootDatumCoset): SplitToralDomain {
  trialityDomainInput(input);
  const prior = domains.get(input);
  if (prior !== undefined) {
    return prior;
  }
  certifyRationalComponents(input);
  const fixed = trialityFixedCentralNode(
    input,
    'The split toral family needs the fixed triality node',
  );
  const outer = [0, 1, 2, 3].find((i) => i !== fixed);
  if (outer === undefined) {
    throw new RangeError('Missing triality arm');
  }
  const torus = subspets(input, []);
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
          throw new RangeError('The split toral certificate must use integral roots');
        }
        return safeNumber(x.numerator);
      }),
  );
  integerInverse(rootBasis);
  if (
    !data.modulus.equals(q.pow(3).sub(1).mul(q.sub(1))) ||
    data.sign !== 1 ||
    data.normalizer.length !== 12 ||
    !equalMatrices(multiply([weights[0]], matrixPower(torus.F, 3)), [weights[0]]) ||
    !equalMatrices(multiply([weights[1]], torus.F), [weights[1]])
  ) {
    throw new RangeError(
      'The split torus requires its full cubic/base-field pairing and twelve rational actions',
    );
  }
  const toBasis = inverse(fractions(basis));
  const parameters = Object.freeze(
    data.normalizer.map((action) => {
      const rows = rationalMultiply(fractions(multiply(weights, action)), toBasis).map((row) =>
        row.map((x) => {
          if (x.denominator !== 1n) {
            throw new RangeError(
              'The split torus normalizer must preserve its integral source pairing',
            );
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

/** Actual regular toral family [6,0], with positive Deligne–Lusztig sign.
 * theta(a,b) has ordered cyclic exponents k modulo q³−1 and l modulo q−1.
 * The twelve rational-normalizer actions identify labels; every nontrivial stabilizer
 * is excluded independently of class availability, torus misses and cancellation. */
export class TrialitySplitToralCharacterExpression<Parameter extends TrialityOrdinaryClass> {
  readonly coset: RootDatumCoset;
  readonly torus: RootDatumSubcoset;
  readonly character: TrialitySplitToralCharacter;
  readonly parameter: Parameter;
  readonly publishedCharacter: readonly [6, 0];
  readonly degree: LaurentPolynomial;
  readonly sign: 1;
  /** Primitive source coordinates as rows in the caller's original integral X basis. */
  readonly characterWeights: readonly [readonly number[], readonly number[]];
  readonly characterCoordinates: readonly TrialitySplitToralCharacterCoordinate[];
  /** Original-X relation matrix qF_T−I; the source pairing does not alter the lattice. */
  readonly characterRelations: readonly (readonly LaurentPolynomial[])[];
  readonly normalizerActions: readonly Matrix[];
  /** Actions in the two named coordinates, in the same order as normalizerActions. */
  readonly normalizerParameters: readonly TrialitySplitToralParameterAction[];
  readonly characterConditions: readonly TrialitySplitToralCharacterCondition[];
  readonly contributions: readonly TrialityJordanContribution[];
  readonly terms: readonly DeligneLusztigExpressionTerm[];
  readonly #base: TrialityRegularTorusCharacterExpression<Parameter>;

  /** Construct on a native unipotent, owned regular or certified marked rational class.
   * @throws RangeError for invalid owners, names, unsupported class data or an uncertified pairing. */
  constructor(input: RootDatumCoset, character: TrialitySplitToralCharacter, parameter: Parameter) {
    const domain = splitToralDomain(input);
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
    this.publishedCharacter = Object.freeze([6, 0] as const);
    this.degree = base.degree;
    this.sign = 1;
    this.characterWeights = domain.weights;
    this.characterCoordinates = Object.freeze([
      Object.freeze({
        name: character.name,
        coordinate: 0 as const,
        degree: 3 as const,
        modulus: q.pow(3).sub(1),
      }),
      Object.freeze({
        name: character.name,
        coordinate: 1 as const,
        degree: 1 as const,
        modulus: q.sub(1),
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
      throw new RangeError('The split toral family needs two cyclic character exponents');
    }
    return this.#base.specialize({
      ...options,
      character: this.ambientCharacter([options.character[0], options.character[1]]),
    });
  }
}

/** Evaluate named regular toral ordinary family [6,0] in its original triality torus lattice.
 * @throws RangeError outside the documented class or regular-character domain.
 * @example
 * const f = trialitySplitToralCharacterExpression(rootdatum('3D4'), {name:'theta'},
 *   {kind:'unipotent', characteristic:0, label:'71'});
 * f.publishedCharacter.join(','); // "6,0"
 */
export function trialitySplitToralCharacterExpression<Parameter extends TrialityOrdinaryClass>(
  input: RootDatumCoset,
  character: TrialitySplitToralCharacter,
  parameter: Parameter,
): TrialitySplitToralCharacterExpression<Parameter> {
  return new TrialitySplitToralCharacterExpression(input, character, parameter);
}
