import { characteristicPolynomial } from '../../../../../algebra/CharacteristicPolynomial.js';
import { smithNormalForm } from '../../../../../algebra/IntegerLattice.js';
import { type LaurentPolynomial, q } from '../../../../../algebra/LaurentPolynomial.js';
import { integerInverse, matrixPower, multiply } from '../../../../../algebra/Matrix.js';
import type { RootDatumCoset } from '../../../../../rootdata/RootDatumCoset.js';
import { embeddedTwistings } from '../../../../../rootdata/Twistings.js';
import type { CyclicTorusCharacterParameter } from '../../../symbolic/CyclicTorusCharacters.js';
import type { TrialityOrdinaryClass } from '../classes/TrialityClassTypes.js';
import { certifyRationalComponents, trialityDomainInput } from '../TrialityInput.js';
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

/** Formal joint character theta of a Phi3-squared or Phi6-squared torus. */
export type TrialityPhiSquaredToralCharacter = TrialityToralPairCharacter;

/** Two independent cyclic residues in the corrected source k,l order. */
export interface TrialityPhiSquaredToralCharacterCoordinate<Degree extends 3 | 6>
  extends CyclicTorusCharacterParameter {
  readonly coordinate: 0 | 1;
  readonly degree: Degree;
}

/** Rational-normalizer action on row parameters (k,l), reduced in their respective cyclic moduli. */
export type TrialityPhiSquaredToralParameterAction = TrialityToralPairAction;

/** A named row exists only when no nonidentity rational-normalizer action fixes its parameter. */
export type TrialityPhiSquaredToralCharacterCondition = TrialityToralPairCondition;

interface PhiSquaredToralDomain extends TrialityToralPairDomain {
  readonly modulus: LaurentPolynomial;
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
  const candidates = embeddedTwistings(input, []).filter((T) =>
    characteristicPolynomial(T.F).equals(modulus.pow(2)),
  );
  if (candidates.length !== 1) {
    throw new RangeError('The named Phi-squared family requires one certified rational torus type');
  }
  const torus = candidates[0];
  const data = trialityTorusDomain(input, torus);
  const { outer } = trialityToralNodes(
    input,
    'The Phi-squared family needs the fixed triality node',
  );
  const arm = input.W.simpleroots[outer];
  const first = multiply([arm], input.F)[0],
    second = multiply([arm], matrixPower(input.F, 2))[0];
  const weights = Object.freeze([
    Object.freeze(first.map((x, i) => 0 - x - second[i])),
    Object.freeze(first.map((x, i) => second[i] - x)),
  ] as const);
  const step = integerInverse(torus.F);
  const basis = weights.flatMap((weight) => [weight, multiply([weight], step)[0]]);
  const rootBasis = trialityRootBasis(input, basis);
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
  const result = Object.freeze({
    ...trialityToralPairDomain(torus, weights, data.normalizer, basis, 2),
    modulus,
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
> extends TrialityToralPairExpression<
  Parameter,
  Family,
  TrialityPhiSquaredToralCharacterCoordinate<Degree>
> {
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
    super(input, character, parameter, family, domain, [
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
  }
}
