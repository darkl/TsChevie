import { enumerateWeylGroup } from '../../../../../coxeter/WeylEnumeration.js';
import { characteristicPolynomial } from '../../../../../algebra/CharacteristicPolynomial.js';
import { LaurentPolynomial, q } from '../../../../../algebra/LaurentPolynomial.js';
import { matrixPower, multiply } from '../../../../../algebra/Matrix.js';
import type { RootDatumCoset } from '../../../../../rootdata/RootDatumCoset.js';
import { subspets, type RootDatumSubcoset } from '../../../../../rootdata/RootDatumSubcoset.js';
import { reflectionWord } from '../../../../../rootdata/semisimple/geometric/SemisimpleWeyl.js';
import { connectedOrderPolynomial } from '../../../../../rootdata/semisimple/rational/ReductiveOrder.js';
import { trialityDomainInput, trialityFixedCentralNode } from '../TrialityInput.js';

/** One of the three rational torus types of the dual A2 centralizer. */
export interface TrialityA2ReturnTorus {
  readonly torus: RootDatumSubcoset;
  readonly cycleType: readonly number[];
  readonly rawDegree: LaurentPolynomial;
}

/** Original-lattice marking of the common cyclic character and its rational A2 dual centralizer. */
export interface TrialityA2SeriesDomain {
  readonly form: 'split' | 'unitary';
  readonly centralizer: RootDatumSubcoset;
  readonly weight: readonly number[];
  readonly modulus: LaurentPolynomial;
  readonly dualPointNumerator: readonly LaurentPolynomial[];
  readonly dualCentralizerRoots: readonly number[];
  readonly returns: readonly TrialityA2ReturnTorus[];
}

const caches = {
  split: new WeakMap<RootDatumCoset, TrialityA2SeriesDomain>(),
  unitary: new WeakMap<RootDatumCoset, TrialityA2SeriesDomain>(),
};

/** Certify the full A2 dual root pattern for every nonzero residue, without choosing q.
 * The split action F and the unitary action -F retain their entire original lattices.
 * For sign e=+1/-1, lambda=-t+e*q*tF^2 satisfies lambda(q*eF-I)=Phi_(3/6)*t;
 * the nonzero pairings ±2, ±2q, ±2(q+e) are units modulo the respective modulus. */
function a2Domain(input: RootDatumCoset, form: 'split' | 'unitary'): TrialityA2SeriesDomain {
  trialityDomainInput(input);
  const domains = caches[form];
  const prior = domains.get(input);
  if (prior !== undefined) {
    return prior;
  }
  let sign = 1;
  const twist: number[] = [];
  if (form === 'unitary') {
    sign = -1;
    const longest = enumerateWeylGroup(input.W).elements.find((w) => w.word.length === input.W.N);
    if (longest === undefined) {
      throw new RangeError('Missing minus-identity D4 element');
    }
    twist.push(...longest.word);
  }
  const fixed = trialityFixedCentralNode(input, 'The A2 series needs the fixed triality node');
  const outer = [0, 1, 2, 3].find((i) => i !== fixed);
  if (outer === undefined) {
    throw new RangeError('Missing triality arm');
  }
  const alpha = input.W.simpleroots[outer];
  const F2 = matrixPower(input.F, 2);
  const first = multiply([alpha], input.F)[0],
    second = multiply([alpha], F2)[0];
  const weight = Object.freeze(first.map((x, i) => x - second[i]));
  const image = multiply([weight], F2)[0];
  const lambda = Object.freeze(weight.map((x, i) => q.mul(sign * image[i]).sub(x)));
  const modulus = q.pow(2).add(q.mul(sign)).add(1);
  const units = [LaurentPolynomial.of(2), q.mul(2), q.add(sign).mul(2)];
  const roots: number[] = [];
  for (const [i, coroot] of input.W.coroots.slice(0, input.W.N).entries()) {
    const pairing = coroot.reduce((s, x, j) => s.add(lambda[j].mul(x)), LaurentPolynomial.of(0));
    if (pairing.isZero) {
      roots.push(i);
    } else if (!units.some((x) => pairing.equals(x) || pairing.equals(x.neg()))) {
      throw new RangeError('No all-q A2 dual-root certificate in this lattice frame');
    }
  }
  const C = subspets(input, roots, twist);
  if (
    roots.length !== 3 ||
    C.W.semisimpleRank !== 2 ||
    C.W.components.length !== 1 ||
    C.W.components[0].type !== 'A' ||
    C.phi.slice(0, 2).some((x, i) => x !== (form === 'split' ? i : 1 - i))
  ) {
    throw new RangeError('The dual centralizer must have the prescribed A2 diagram action');
  }
  const [r, s] = C.simpleRootIndices.map((i) => reflectionWord(input.W, i));
  const words = [[], r, [...r, ...s]];
  const cycles = [[1, 1, 1], [2, 1], [3]];
  const orders = [q.sub(sign).pow(2).mul(modulus), q.pow(2).sub(1).mul(modulus), modulus.pow(2)];
  const primePart = connectedOrderPolynomial(input).shift(-input.W.N);
  const returns = words.map((word, i) => {
    const torus = subspets(input, [], [...word, ...twist]);
    const transported = lambda.map((_, j) =>
      lambda.reduce((sum, x, k) => sum.add(x.mul(torus.F[k][j])), LaurentPolynomial.of(0)),
    );
    if (
      !characteristicPolynomial(torus.F).equals(orders[i]) ||
      transported.some((x, j) => !x.shift(1).sub(lambda[j]).equals(modulus.mul(weight[j])))
    ) {
      throw new RangeError('The A2 return torus must retain the same original-lattice pairing');
    }
    let sign = 1;
    if (i === 1) {
      sign = -1;
    }
    return Object.freeze({
      torus,
      cycleType: Object.freeze(cycles[i]),
      rawDegree: primePart.divExact(orders[i]).mul(sign),
    });
  });
  const result = Object.freeze({
    form,
    centralizer: C,
    weight,
    modulus,
    dualPointNumerator: lambda,
    dualCentralizerRoots: Object.freeze(roots),
    returns: Object.freeze(returns),
  });
  domains.set(input, result);
  return result;
}

/** Certified split A2 return tori and their common Phi3 pairing in the caller's original frame. */
export function trialityA2SeriesDomain(input: RootDatumCoset): TrialityA2SeriesDomain {
  return a2Domain(input, 'split');
}

/** Certified unitary A2 return tori: retain minus identity on the whole lattice, including the center. */
export function trialityUnitaryA2SeriesDomain(input: RootDatumCoset): TrialityA2SeriesDomain {
  return a2Domain(input, 'unitary');
}
