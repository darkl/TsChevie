import { enumerateWeylGroup } from '../../../../../coxeter/WeylEnumeration.js';
import { characteristicPolynomial } from '../../../../../algebra/CharacteristicPolynomial.js';
import { fractions, inverse, multiply, transpose } from '../../../../../algebra/Matrix.js';
import { q, type LaurentPolynomial } from '../../../../../algebra/LaurentPolynomial.js';
import { safeNumber } from '../../../../../algebra/Rational.js';
import type { RootDatumCoset } from '../../../../../rootdata/RootDatumCoset.js';
import { subspets, type RootDatumSubcoset } from '../../../../../rootdata/RootDatumSubcoset.js';
import { connectedOrderPolynomial } from '../../../../../rootdata/semisimple/rational/ReductiveOrder.js';
import { trialityDomainInput, trialityFixedCentralNode } from '../TrialityInput.js';

/** Integral center weight and its split/nonsplit rank-one return tori in the caller's frame. */
export interface TrialityA1SeriesDomain {
  readonly centerSign: 1 | -1;
  readonly modulus: LaurentPolynomial;
  readonly weight: readonly number[];
  readonly dualLeviRoots: readonly number[];
  readonly tori: readonly [RootDatumSubcoset, RootDatumSubcoset];
  readonly degrees: readonly [LaurentPolynomial, LaurentPolynomial];
}

const caches = {
  split: new WeakMap<RootDatumCoset, TrialityA1SeriesDomain>(),
  nonsplit: new WeakMap<RootDatumCoset, TrialityA1SeriesDomain>(),
};

/** Certify the rank-one series without a field-size sample or a natural-vector model. */
function a1Domain(input: RootDatumCoset, form: 'split' | 'nonsplit'): TrialityA1SeriesDomain {
  const domains = caches[form];
  trialityDomainInput(input);
  const cached = domains.get(input);
  if (cached !== undefined) {
    return cached;
  }
  const fixed = trialityFixedCentralNode(
    input,
    'The A1 series requires the fixed central triality node',
  );
  const outer = [0, 1, 2, 3].filter((i) => i !== fixed);
  const fundamental = inverse(fractions(transpose(input.W.simplecoroots)))[fixed];
  if (fundamental.some((x) => x.denominator !== 1n)) {
    throw new RangeError('The central character weight must belong to the actual X lattice');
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
  let centerSign: 1 | -1 = 1;
  const twist: number[] = [];
  if (form === 'nonsplit') {
    centerSign = -1;
    const longest = enumerateWeylGroup(input.W).elements.find((w) => w.word.length === input.W.N);
    if (longest === undefined) {
      throw new RangeError('Missing minus-identity D4 element');
    }
    twist.push(...longest.word);
  }
  const levi = subspets(input, outer, twist);
  if (
    levi.W.components.length !== 3 ||
    levi.W.components.some((c) => c.type !== 'A' || c.indices.length !== 1) ||
    levi.phi.slice(0, 3).some((x, i) => x >= 3 || x === i)
  ) {
    throw new RangeError('The dual A1 factors need one certified three-cycle over q^3');
  }
  const tori = [subspets(input, [], twist), subspets(input, [], [...outer, ...twist])] as const;
  const modulus = q.sub(centerSign);
  const orders = [q.pow(3).sub(centerSign).mul(modulus), q.pow(3).add(centerSign).mul(modulus)];
  for (const [i, torus] of tori.entries()) {
    if (
      !characteristicPolynomial(torus.F).equals(orders[i]) ||
      multiply([weight], torus.F)[0].some((x, j) => x !== centerSign * weight[j])
    ) {
      throw new RangeError('The two return tori must retain the same central character');
    }
  }
  const primePart = connectedOrderPolynomial(input).shift(-input.W.N);
  const result = Object.freeze({
    centerSign,
    modulus,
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

/** Integral split-center weight and its two return tori, in the original paired frame. */
export function trialityA1SeriesDomain(input: RootDatumCoset): TrialityA1SeriesDomain {
  return a1Domain(input, 'split');
}

/** Nonsplit-center return tori with the full minus-identity action, including the central complement. */
export function trialityNonsplitA1SeriesDomain(input: RootDatumCoset): TrialityA1SeriesDomain {
  return a1Domain(input, 'nonsplit');
}
