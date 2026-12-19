import { type LaurentPolynomial, q } from '../../../../../algebra/LaurentPolynomial.js';
import {
  equalMatrices,
  integerInverse,
  matrixPower,
  multiply,
} from '../../../../../algebra/Matrix.js';
import type { RootDatumCoset } from '../../../../../rootdata/RootDatumCoset.js';
import { subspets } from '../../../../../rootdata/RootDatumSubcoset.js';
import type { CyclicTorusCharacterParameter } from '../../../symbolic/CyclicTorusCharacters.js';
import type { TrialityOrdinaryClass } from '../classes/TrialityClassTypes.js';
import {
  certifyRationalComponents,
  trialityDomainInput,
  trialityNegativeTwist,
} from '../TrialityInput.js';
import {
  TrialityToralPairExpression,
  trialityRootBasis,
  trialityToralPairDomain,
  type TrialityToralPairAction,
  type TrialityToralPairCharacter,
  type TrialityToralPairCondition,
  type TrialityToralPairDomain,
} from './TrialityToralPair.js';
import { trialityToralNodes, trialityTorusDomain } from './TrialityTorusDomain.js';

const charts = {
  6: { direction: 1, cubicDegree: 3, baseDegree: 1 },
  15: { direction: -1, cubicDegree: 6, baseDegree: 2 },
} as const;
type FamilyIndex = keyof typeof charts;
type Chart<Family extends FamilyIndex> = (typeof charts)[Family];

/** Formal joint character of the two cyclic factors of [6,0] or [15,0]. */
export type TrialitySignedToralCharacter = TrialityToralPairCharacter;

/** The first character coordinate is cubic and the second uses the base field.
 * A negative return doubles each eigenvalue field degree. */
export type TrialitySignedToralCharacterCoordinate<Family extends FamilyIndex> =
  CyclicTorusCharacterParameter &
    (
      | { readonly coordinate: 0; readonly degree: Chart<Family>['cubicDegree'] }
      | { readonly coordinate: 1; readonly degree: Chart<Family>['baseDegree'] }
    );

/** Rational-normalizer action on row parameters (k,l), reduced in their respective cyclic moduli. */
export type TrialitySignedToralParameterAction = TrialityToralPairAction;

/** A named row exists only when no nonidentity rational-normalizer action fixes its parameter. */
export type TrialitySignedToralCharacterCondition = TrialityToralPairCondition;

interface SignedToralDomain extends TrialityToralPairDomain {
  readonly cubicModulus: LaurentPolynomial;
  readonly baseModulus: LaurentPolynomial;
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
  const { fixed, outer } = trialityToralNodes(
    input,
    'The signed toral family needs the fixed triality node',
  );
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
  const rootBasis = trialityRootBasis(input, basis);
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
  const result = Object.freeze({
    ...trialityToralPairDomain(torus, weights, data.normalizer, basis, 3),
    cubicModulus,
    baseModulus,
  });
  cache.set(input, result);
  return result;
}

/** Shared regular toral families [6,0] and [15,0], with positive Deligne–Lusztig sign.
 * The twelve rational actions identify equivalent labels. Only free orbits give regular rows. */
export class TrialitySignedToralCharacterExpression<
  Parameter extends TrialityOrdinaryClass,
  Family extends FamilyIndex,
> extends TrialityToralPairExpression<
  Parameter,
  Family,
  TrialitySignedToralCharacterCoordinate<Family>
> {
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
    super(input, character, parameter, family, domain, [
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
  }
}
