import { characteristicPolynomial } from '../../../../../algebra/CharacteristicPolynomial.js';
import { fractions, inverse, multiply, transpose } from '../../../../../algebra/Matrix.js';
import { q, type LaurentPolynomial } from '../../../../../algebra/LaurentPolynomial.js';
import { safeNumber } from '../../../../../algebra/Rational.js';
import type { RootDatumCoset } from '../../../../../rootdata/RootDatumCoset.js';
import { subspets, type RootDatumSubcoset } from '../../../../../rootdata/RootDatumSubcoset.js';
import { connectedOrderPolynomial } from '../../../../../rootdata/semisimple/rational/ReductiveOrder.js';
import { trialityDomainInput } from '../TrialityToralDomain.js';

/** Integral center weight and its split/nonsplit rank-one return tori in the caller's frame. */
export interface TrialityA1SeriesDomain {
  readonly weight: readonly number[];
  readonly dualLeviRoots: readonly number[];
  readonly tori: readonly [RootDatumSubcoset, RootDatumSubcoset];
  readonly degrees: readonly [LaurentPolynomial, LaurentPolynomial];
}

const domains = new WeakMap<RootDatumCoset, TrialityA1SeriesDomain>();

/** Certify the rank-one series without a field-size sample or a natural-vector model. */
export function trialityA1SeriesDomain(input: RootDatumCoset): TrialityA1SeriesDomain {
  trialityDomainInput(input);
  const cached = domains.get(input);
  if (cached !== undefined) {
    return cached;
  }
  const fixed = input.phi.slice(0, 4).flatMap((j, i) => (j === i ? [i] : []));
  if (fixed.length !== 1 || input.W.cartan[fixed[0]].filter((x) => x < 0).length !== 3) {
    throw new RangeError('The split A1 series requires the fixed central triality node');
  }
  const outer = [0, 1, 2, 3].filter((i) => i !== fixed[0]);
  const fundamental = inverse(fractions(transpose(input.W.simplecoroots)))[fixed[0]];
  if (fundamental.some((x) => x.denominator !== 1n)) {
    throw new RangeError('The split-center character weight must belong to the actual X lattice');
  }
  const weight = Object.freeze(fundamental.map((x) => safeNumber(x.numerator)));
  const pairings = input.W.coroots
    .slice(0, input.W.N)
    .map((r) => r.reduce((sum, x, i) => sum + x * weight[i], 0));
  if (
    pairings.filter((x) => x === 0).length !== 3 ||
    pairings.filter((x) => x === 1).length !== 8 ||
    pairings.filter((x) => x === 2).length !== 1
  ) {
    throw new RangeError('No A1^3 dual centralizer was certified for 2k nonzero');
  }
  const tori = [subspets(input, []), subspets(input, [], outer)] as const;
  const orders = [q.pow(3).sub(1).mul(q.sub(1)), q.pow(3).add(1).mul(q.sub(1))];
  for (const [i, torus] of tori.entries()) {
    if (
      !characteristicPolynomial(torus.F).equals(orders[i]) ||
      multiply([weight], torus.F)[0].some((x, j) => x !== weight[j])
    ) {
      throw new RangeError('The two return tori must retain the same split-center character');
    }
  }
  const primePart = connectedOrderPolynomial(input).shift(-input.W.N);
  const result = Object.freeze({
    weight,
    dualLeviRoots: Object.freeze(outer),
    tori: Object.freeze(tori),
    degrees: Object.freeze([
      primePart.divExact(orders[0]),
      primePart.divExact(orders[1]).neg(),
    ] as const),
  });
  domains.set(input, result);
  return result;
}
