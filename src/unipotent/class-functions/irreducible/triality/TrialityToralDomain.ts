import { characteristicPolynomial } from '../../../../algebra/CharacteristicPolynomial.js';
import { CyclotomicNumber } from '../../../../algebra/CyclotomicNumber.js';
import { LaurentPolynomial, q } from '../../../../algebra/LaurentPolynomial.js';
import {
  equalMatrices,
  fractions,
  freezeMatrix,
  identity,
  integerInverse,
  inverse,
  multiply,
  transpose,
  type Matrix,
} from '../../../../algebra/Matrix.js';
import { lcm, safeNumber } from '../../../../algebra/Rational.js';
import type { RootDatumCoset } from '../../../../rootdata/RootDatumCoset.js';
import type { RootDatum } from '../../../../rootdata/RootDatum.js';
import type { RootDatumSubcoset } from '../../../../rootdata/RootDatumSubcoset.js';
import { twistings } from '../../../../rootdata/Twistings.js';
import { connectedOrderPolynomial } from '../../../../rootdata/semisimple/rational/ReductiveOrder.js';
import type { TrialityCyclicLattice } from './TrialityToralTypes.js';
import { trialityDomainInput, ownedTrialityTorus, trialityWeylActions } from './TrialityInput.js';

/** Root/lattice data shared by every supplied class in one Phi12 series. */
export interface TrialityToralDomain extends TrialityCyclicLattice {
  readonly torus: RootDatumSubcoset;
  readonly modulus: LaurentPolynomial;
  readonly degree: LaurentPolynomial;
  readonly weylActions: readonly Matrix[];
  readonly normalizer: readonly Matrix[];
}

const torusCache = new WeakMap<RootDatumCoset, RootDatumSubcoset>();
const domainCache = new WeakMap<RootDatumSubcoset, Map<string, TrialityToralDomain>>();

function cyclicBasis(weight: readonly number[], F: Matrix): TrialityCyclicLattice {
  if (weight.length !== F.length) {
    throw new RangeError('A cyclic weight needs the full original lattice rank');
  }
  let row = [...weight];
  const rows: number[][] = [];
  const step = integerInverse(F);
  for (let i = 0; i < F.length; i++) {
    rows.push(row);
    row = multiply([row], step)[0];
  }
  const basis = freezeMatrix(rows);
  return Object.freeze({
    weight: Object.freeze([...weight]),
    basis,
    inverseBasis: freezeMatrix(integerInverse(basis)),
  });
}

/** Intrinsic roots and integral fundamental-weight orbits survive a change of lattice basis. */
function primitiveCyclicLattice(
  W: RootDatum,
  F: Matrix,
  actions: readonly Matrix[],
): TrialityCyclicLattice {
  const fundamental = inverse(fractions(transpose(W.simplecoroots)));
  const candidates = [...W.roots.map((root) => [...root])];
  for (const row of fundamental) {
    if (row.every((value) => value.denominator === 1n)) {
      const weight = row.map((value) => safeNumber(value.numerator));
      for (const action of actions) {
        candidates.push(multiply([weight], action)[0]);
      }
    }
  }
  for (const weight of candidates) {
    try {
      return cyclicBasis(weight, F);
    } catch (error) {
      if (!(error instanceof RangeError)) {
        throw error;
      }
    }
  }
  throw new RangeError('No primitive cyclic weight was certified in the original triality lattice');
}

/**
 * A root has exponent p(q) in the cyclic chart. Exact inversion modulo Phi12
 * gives A*p-D=B*Phi12 with D supported on 2 and 3. Phi12(q) is coprime to 6,
 * so p(q) is a unit modulo Phi12(q) at every integer q. Thus every nonidentity
 * point is regular. This is an integral polynomial certificate, not a sampled check.
 */
function certifyRoots(
  W: RootDatum,
  model: TrialityCyclicLattice,
  modulus: LaurentPolynomial,
): void {
  for (const root of W.roots.slice(0, W.N)) {
    const coefficients = multiply([root], model.inverseBasis)[0];
    const polynomial = new LaurentPolynomial(coefficients);
    const reciprocal = new CyclotomicNumber(12, coefficients).pow(-1);
    const denominator = reciprocal.coefficients.reduce((d, x) => lcm(d, x.denominator), 1n);
    let remaining = denominator;
    for (const prime of [2n, 3n]) {
      while (remaining % prime === 0n) {
        remaining /= prime;
      }
    }
    if (remaining !== 1n) {
      throw new RangeError(
        'The triality cyclic root regularity certificate needs an additional prime',
      );
    }
    const numerator = new LaurentPolynomial(
      reciprocal.coefficients.map((x) => x.numerator * (denominator / x.denominator)),
    );
    polynomial.mul(numerator).sub(denominator).divExact(modulus);
  }
}

/** Build and cache a positively certified Phi12 character module and rational normalizer. */
export function trialityToralDomain(
  input: RootDatumCoset,
  selected?: RootDatumSubcoset,
  weight?: readonly number[],
): TrialityToralDomain {
  trialityDomainInput(input);
  const modulus = q.pow(4).sub(q.pow(2)).add(1);
  let torus = selected ?? torusCache.get(input);
  if (torus === undefined) {
    torus = twistings(input, []).find((T) => characteristicPolynomial(T.F).equals(modulus));
    if (torus === undefined) {
      throw new Error('Missing Phi12 triality torus');
    }
    torusCache.set(input, torus);
  }
  ownedTrialityTorus(input, torus);
  if (!characteristicPolynomial(torus.F).equals(modulus)) {
    throw new RangeError('This triality character family requires a Phi12 torus');
  }
  let cache = domainCache.get(torus);
  if (cache === undefined) {
    cache = new Map<string, TrialityToralDomain>();
    domainCache.set(torus, cache);
  }
  const key = JSON.stringify(weight ?? null);
  const prior = cache.get(key);
  if (prior !== undefined) {
    return prior;
  }
  const actions = trialityWeylActions(input.W);
  let model: TrialityCyclicLattice;
  if (weight === undefined) {
    model = primitiveCyclicLattice(input.W, torus.F, actions);
  } else {
    model = cyclicBasis(weight, torus.F);
  }
  certifyRoots(input.W, model, modulus);
  const normalizer = actions.filter((action) =>
    equalMatrices(multiply(torus.F, action), multiply(action, torus.F)),
  );
  const orbit = normalizer.map(
    (action) => multiply(multiply([model.weight], action), model.inverseBasis)[0],
  );
  const expected = [identity(4)[0], identity(4)[3], [-1, 0, 0, 0], [0, 0, 0, -1]];
  if (
    orbit.length !== 4 ||
    expected.some((row) => !orbit.some((v) => v.every((x, i) => x === row[i])))
  ) {
    throw new Error('The Phi12 rational normalizer failed its four-weight certificate');
  }
  const degree = connectedOrderPolynomial(input).shift(-input.W.N).divExact(modulus);
  const result = Object.freeze({
    ...model,
    torus,
    modulus,
    degree,
    weylActions: actions,
    normalizer: Object.freeze(normalizer),
  });
  cache.set(key, result);
  return result;
}
