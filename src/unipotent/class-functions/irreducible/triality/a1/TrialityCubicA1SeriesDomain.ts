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
} from '../TrialityInput.js';
import type { TrialityA1SeriesDomain } from './TrialityA1SeriesDomain.js';

const domains = new WeakMap<RootDatumCoset, TrialityA1SeriesDomain>();

/** Certify [5,*] in the actual paired lattice, without choosing q or a character residue.
 * For t an outer simple root, lambda=t+qtF+q^2tF^2 satisfies
 * lambda(qF-I)=(q^3-1)t. Its one zero coroot pairing is the fixed A1;
 * the other pairings are ±2q^i, ±Phi3, or units ±(Phi3-2q^i).
 * Thus precisely 2k=0 or (q-1)|k enlarges the dual centralizer. */
export function trialityCubicA1SeriesDomain(input: RootDatumCoset): TrialityA1SeriesDomain {
  trialityDomainInput(input);
  const prior = domains.get(input);
  if (prior !== undefined) {
    return prior;
  }
  certifyRationalComponents(input);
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
  const lambda = weight.map((x, i) => q.pow(2).mul(second[i]).add(q.mul(first[i])).add(x));
  const phi3 = q.pow(2).add(q).add(1);
  const allowed = [phi3, ...[0, 1, 2].flatMap((i) => [q.pow(i).mul(2), phi3.sub(q.pow(i).mul(2))])];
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
  const C = subspets(input, roots);
  if (
    roots.length !== 1 ||
    input.phi[roots[0]] !== roots[0] ||
    C.W.semisimpleRank !== 1 ||
    C.W.components[0].type !== 'A'
  ) {
    throw new RangeError('The cubic-center dual centralizer must be one fixed A1 over q');
  }
  const tori = [
    subspets(input, []),
    subspets(input, [], reflectionWord(input.W, roots[0])),
  ] as const;
  const modulus = q.pow(3).sub(1);
  const orders = [modulus.mul(q.sub(1)), modulus.mul(q.add(1))];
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
    centerSign: 1 as const,
    modulus,
    weight,
    dualLeviRoots: Object.freeze(roots),
    tori: Object.freeze(tori),
    degrees: Object.freeze([
      primePart.divExact(orders[0]),
      primePart.divExact(orders[1]).neg(),
    ] as const),
  });
  domains.set(input, result);
  return result;
}
