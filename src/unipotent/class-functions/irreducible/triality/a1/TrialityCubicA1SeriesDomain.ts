import { characteristicPolynomial } from '../../../../../algebra/CharacteristicPolynomial.js';
import { LaurentPolynomial, q } from '../../../../../algebra/LaurentPolynomial.js';
import { matrixPower, multiply } from '../../../../../algebra/Matrix.js';
import type { RootDatumCoset } from '../../../../../rootdata/RootDatumCoset.js';
import { subspets } from '../../../../../rootdata/RootDatumSubcoset.js';
import { reflectionWord } from '../../../../../rootdata/semisimple/geometric/SemisimpleWeyl.js';
import { connectedOrderPolynomial } from '../../../../../rootdata/semisimple/rational/ReductiveOrder.js';
import {
  certifyRationalComponents,
  trialityDomainInput,
  trialityFixedCentralNode,
  trialityNegativeTwist,
} from '../TrialityInput.js';
import type { TrialityA1SeriesDomain } from './TrialityA1SeriesDomain.js';

const domains = {
  split: new WeakMap<RootDatumCoset, TrialityA1SeriesDomain>(),
  nonsplit: new WeakMap<RootDatumCoset, TrialityA1SeriesDomain>(),
};

/** Certify the cubic-center [5,*]/[10,*] domains on the full paired lattice.
 * For sign e and E=eF, lambda=e*t+q*tF+e*q^2*tF^2 obeys
 * lambda(qE-I)=(q^3-e)t. Its unique zero coroot pairing is the fixed A1.
 * Other pairings are ±2q^i, ±Phi_(3/6), or units ±(Phi_(3/6)-2(eq)^i).
 * Exactly 2k=0 or (q-e)|k enlarges the dual centralizer, at every q. */
function cubicDomain(input: RootDatumCoset, form: 'split' | 'nonsplit'): TrialityA1SeriesDomain {
  trialityDomainInput(input);
  const cache = domains[form];
  const prior = cache.get(input);
  if (prior !== undefined) {
    return prior;
  }
  certifyRationalComponents(input);
  let sign: 1 | -1 = 1;
  const twist: number[] = [];
  if (form === 'nonsplit') {
    sign = -1;
    twist.push(...trialityNegativeTwist(input));
  }
  const fixed = trialityFixedCentralNode(
    input,
    'The cubic-center A1 series needs the fixed triality node',
  );
  const outer = [0, 1, 2, 3].find((i) => i !== fixed);
  if (outer === undefined) {
    throw new RangeError('Missing triality arm');
  }
  const weight = input.W.simpleroots[outer];
  const first = multiply([weight], input.F)[0];
  const second = multiply([weight], matrixPower(input.F, 2))[0];
  const lambda = weight.map((x, i) =>
    q
      .pow(2)
      .mul(sign * second[i])
      .add(q.mul(first[i]))
      .add(sign * x),
  );
  const phi = q.pow(2).add(q.mul(sign)).add(1);
  const powers = [0, 1, 2].map((i) => q.pow(i).mul(sign ** i));
  const allowed = [phi, ...powers.flatMap((p) => [p.mul(2), phi.sub(p.mul(2))])];
  const roots: number[] = [];
  for (const [i, coroot] of input.W.coroots.slice(0, input.W.N).entries()) {
    const pairing = coroot.reduce(
      (sum, x, j) => sum.add(lambda[j].mul(x)),
      LaurentPolynomial.of(0),
    );
    if (pairing.isZero) {
      roots.push(i);
    } else if (!allowed.some((p) => pairing.equals(p) || pairing.equals(p.neg()))) {
      throw new RangeError('No all-q cubic-center A1 root certificate in this paired frame');
    }
  }
  const C = subspets(input, roots, twist);
  if (
    roots.length !== 1 ||
    input.phi[roots[0]] !== roots[0] ||
    C.W.semisimpleRank !== 1 ||
    C.W.components[0].type !== 'A' ||
    C.phi[0] !== 0
  ) {
    throw new RangeError('The cubic-center dual centralizer must be one fixed A1 over q');
  }
  const tori = [
    subspets(input, [], twist),
    subspets(input, [], [...reflectionWord(input.W, roots[0]), ...twist]),
  ] as const;
  const modulus = q.pow(3).sub(sign);
  const orders = [modulus.mul(q.sub(sign)), modulus.mul(q.add(sign))];
  for (const [i, torus] of tori.entries()) {
    const transported = lambda.map((_, j) =>
      lambda.reduce((sum, x, k) => sum.add(x.mul(torus.F[k][j])), LaurentPolynomial.of(0)),
    );
    if (
      !characteristicPolynomial(torus.F).equals(orders[i]) ||
      transported.some((x, j) => !x.shift(1).sub(lambda[j]).equals(modulus.mul(weight[j])))
    ) {
      throw new RangeError(
        'Both A1 return tori must retain the full cubic-center character pairing',
      );
    }
  }
  const primePart = connectedOrderPolynomial(input).shift(-input.W.N);
  const result = Object.freeze({
    centerSign: sign,
    modulus,
    weight,
    dualLeviRoots: Object.freeze(roots),
    tori: Object.freeze(tori),
    degrees: Object.freeze([
      primePart.divExact(orders[0]),
      primePart.divExact(orders[1]).neg(),
    ] as const),
  });
  cache.set(input, result);
  return result;
}

/** Certify the [5,*] primitive cubic center and its ordered physical return tori over q. */
export function trialityCubicA1SeriesDomain(input: RootDatumCoset): TrialityA1SeriesDomain {
  return cubicDomain(input, 'split');
}

/** Certify the [10,*] norm-one cubic center with full -F, including its central complement.
 * The ordered physical tori have orders (q^3+1)(q+1), (q^3+1)(q-1).
 * Their raw degrees retain signs +,-; the row facade supplies the nonsplit Fourier signs. */
export function trialityNonsplitCubicA1SeriesDomain(input: RootDatumCoset): TrialityA1SeriesDomain {
  return cubicDomain(input, 'nonsplit');
}
