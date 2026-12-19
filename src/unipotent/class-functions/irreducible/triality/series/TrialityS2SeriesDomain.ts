import { characteristicPolynomial } from '../../../../../algebra/CharacteristicPolynomial.js';
import { q, type LaurentPolynomial } from '../../../../../algebra/LaurentPolynomial.js';
import { equalMatrices, multiply } from '../../../../../algebra/Matrix.js';
import type { RootDatumCoset } from '../../../../../rootdata/RootDatumCoset.js';
import { subspets, type RootDatumSubcoset } from '../../../../../rootdata/RootDatumSubcoset.js';
import { reflectionWord } from '../../../../../rootdata/semisimple/geometric/SemisimpleWeyl.js';
import { connectedOrderPolynomial } from '../../../../../rootdata/semisimple/rational/ReductiveOrder.js';
import { trialityInvolutionClasses } from '../involution/TrialityInvolutionClass.js';
import {
  trialityDomainInput,
  trialityFixedCentralNode,
  trialityWeylActions,
} from '../TrialityInput.js';

/** One return torus and the exact quadratic weight associated with the same dual involution. */
export interface TrialityS2ReturnTorus {
  readonly torus: RootDatumSubcoset;
  readonly splitOverQ: boolean;
  readonly splitOverQ3: boolean;
  readonly twiceCharacterWeight: readonly LaurentPolynomial[];
  readonly rawDegree: LaurentPolynomial;
}

/** Certified dual involution and its four original-lattice torus characters. */
export interface TrialityS2SeriesDomain {
  readonly dualPointNumerator: readonly number[];
  readonly dualCentralizerRoots: readonly number[];
  readonly returns: readonly TrialityS2ReturnTorus[];
}

const domains = new WeakMap<RootDatumCoset, TrialityS2SeriesDomain>();

/** Retain the coupled lattice: a torus character is lambda*(qF_T-I)/2, not an independent sign
 * on each rank-one factor. Root pairings and the rational stabilizer certify its series. */
export function trialityS2SeriesDomain(input: RootDatumCoset): TrialityS2SeriesDomain {
  trialityDomainInput(input);
  const prior = domains.get(input);
  if (prior !== undefined) {
    return prior;
  }
  const fixed = trialityFixedCentralNode(input, 'The s2 series requires the fixed triality node');
  const lambda = input.W.simpleroots[fixed];
  const roots = input.W.coroots
    .slice(0, input.W.N)
    .flatMap((r, i) => (r.reduce((sum, x, j) => sum + x * lambda[j], 0) % 2 === 0 ? [i] : []));
  const frame = trialityInvolutionClasses(input)[0];
  if (
    lambda.every((x) => x % 2 === 0) ||
    roots.length !== 4 ||
    roots.some((i) => !frame.centralizer.rootInclusion.includes(i))
  ) {
    throw new RangeError('No coupled four-A1 dual involution was certified in the actual lattice');
  }
  const one = frame.factors.find((f) => f.extensionDegree === 1);
  const three = frame.factors.find((f) => f.extensionDegree === 3);
  if (one === undefined || three === undefined) {
    throw new RangeError('The s2 series requires distinct q and q^3 rank-one return factors');
  }
  const fixedWord = reflectionWord(input.W, one.ambientRootIndices[0]);
  const cycledWord = reflectionWord(input.W, three.ambientRootIndices[0]);
  const primePart = connectedOrderPolynomial(input).shift(-input.W.N);
  const returns = [0, 1, 2, 3].map((bits) => {
    const splitOverQ = (bits & 1) === 0,
      splitOverQ3 = (bits & 2) === 0;
    const word: number[] = [];
    let fixedSign = 1,
      cycledSign = 1;
    if (!splitOverQ) {
      fixedSign = -1;
      word.push(...fixedWord);
    }
    if (!splitOverQ3) {
      cycledSign = -1;
      word.push(...cycledWord);
    }
    const torus = subspets(input, [], word);
    const order = q.sub(fixedSign).mul(q.pow(3).sub(cycledSign));
    const image = multiply([lambda], torus.F)[0];
    const stabilizer = trialityWeylActions(input.W).filter(
      (A) =>
        equalMatrices(multiply(A, torus.F), multiply(torus.F, A)) &&
        multiply([lambda], A)[0].every((x, i) => (x - lambda[i]) % 2 === 0),
    );
    if (
      !characteristicPolynomial(torus.F).equals(order) ||
      image.some((x, i) => (x - lambda[i]) % 2 !== 0) ||
      stabilizer.length !== 4
    ) {
      throw new RangeError(
        'The s2 return torus lacks its prescribed quadratic character or stabilizer',
      );
    }
    let sign = 1;
    if (splitOverQ !== splitOverQ3) {
      sign = -1;
    }
    return Object.freeze({
      torus,
      splitOverQ,
      splitOverQ3,
      twiceCharacterWeight: Object.freeze(image.map((x, i) => q.mul(x).sub(lambda[i]))),
      rawDegree: primePart.divExact(order).mul(sign),
    });
  });
  const result = Object.freeze({
    dualPointNumerator: Object.freeze([...lambda]),
    dualCentralizerRoots: Object.freeze(roots),
    returns: Object.freeze(returns),
  });
  domains.set(input, result);
  return result;
}
