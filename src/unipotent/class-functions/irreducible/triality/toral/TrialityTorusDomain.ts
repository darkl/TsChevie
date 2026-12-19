import { characteristicPolynomial } from '../../../../../algebra/CharacteristicPolynomial.js';
import { q, type LaurentPolynomial } from '../../../../../algebra/LaurentPolynomial.js';
import {
  equalMatrices,
  freezeMatrix,
  identity,
  multiply,
  type Matrix,
} from '../../../../../algebra/Matrix.js';
import type { RootDatumCoset } from '../../../../../rootdata/RootDatumCoset.js';
import type { RootDatumSubcoset } from '../../../../../rootdata/RootDatumSubcoset.js';
import { connectedOrderPolynomial } from '../../../../../rootdata/semisimple/rational/ReductiveOrder.js';
import { ownedTrialityTorus, trialityDomainInput, trialityWeylActions } from '../TrialityInput.js';
import type { TrialityRegularCharacterCondition } from './TrialityRegularTorus.js';

/** Class-independent torus data in the caller's original integral character lattice. */
export interface TrialityTorusDomain {
  readonly modulus: LaurentPolynomial;
  /** Positive degree of a regular toral irreducible. */
  readonly degree: LaurentPolynomial;
  /** epsilon_G epsilon_T; the ambient triality group has rational split rank two. */
  readonly sign: 1 | -1;
  /** Signed Deligne–Lusztig degree, also used by the ordered A1 return-torus transforms. */
  readonly signedDegree: LaurentPolynomial;
  readonly weylActions: readonly Matrix[];
  /** Complete rational Weyl normalizer, including the identity, in its original order. */
  readonly normalizer: readonly Matrix[];
  readonly characterRelations: readonly (readonly LaurentPolynomial[])[];
  /** The nonidentity normalizer actions that must not fix an ordinary toral parameter. */
  readonly characterConditions: readonly TrialityRegularCharacterCondition[];
}

const domains = new WeakMap<RootDatumSubcoset, TrialityTorusDomain>();

/** Reuse the exact order, degree, relation matrix and normalizer of one owned source torus.
 * Ownership is checked before a cached result is read. Family-specific cyclic weights,
 * root regularity certificates and Fourier normalizations remain in their own domains.
 * @throws RangeError for a nontriality owner or a torus outside that exact embedded owner. */
export function trialityTorusDomain(
  input: RootDatumCoset,
  torus: RootDatumSubcoset,
): TrialityTorusDomain {
  trialityDomainInput(input);
  ownedTrialityTorus(input, torus);
  const prior = domains.get(torus);
  if (prior !== undefined) {
    return prior;
  }
  const modulus = characteristicPolynomial(torus.F);
  let quotient = modulus;
  let splitRank = 0;
  while (quotient.evaluate(1).equals(0)) {
    quotient = quotient.divExact(q.sub(1));
    splitRank++;
  }
  let sign: 1 | -1 = 1;
  if (splitRank % 2 !== 0) {
    sign = -1;
  }
  const weylActions = trialityWeylActions(input.W);
  const normalizer = Object.freeze(
    weylActions
      .filter((action) => equalMatrices(multiply(torus.F, action), multiply(action, torus.F)))
      .map(freezeMatrix),
  );
  const id = identity(input.W.rank);
  const degree = connectedOrderPolynomial(input).shift(-input.W.N).divExact(modulus);
  const result: TrialityTorusDomain = Object.freeze({
    modulus,
    degree,
    sign,
    signedDegree: degree.mul(sign),
    weylActions,
    normalizer,
    characterRelations: Object.freeze(
      torus.F.map((row, i) => Object.freeze(row.map((x, j) => q.mul(x).sub(i === j ? 1 : 0)))),
    ),
    characterConditions: Object.freeze(
      normalizer
        .filter((action) => !equalMatrices(action, id))
        .map((action) => Object.freeze({ kind: 'not-fixed' as const, action })),
    ),
  });
  domains.set(torus, result);
  return result;
}
