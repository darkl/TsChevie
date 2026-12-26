import { CyclotomicHalfPolynomial as Polynomial } from '../../../../algebra/CyclotomicHalfPolynomial.js';
import { packetPlacements } from './PacketAssignments.js';
import { mixedTerms, type MixedComponent } from '../mixed/MixedSpinLocal.js';
import type { MixedSpinTerm, MixedSpinWord } from '../mixed/MixedSpinTypes.js';
import { mixedExpansion } from '../mixed/MixedSpinWeights.js';
import { diagonalPrimaries } from '../orthogonal-return/ReturnDescent.js';
import { diagonalTerms } from '../orthogonal-return/OrthogonalReturn.js';
import { wordCycles, type PairedWord } from '../paired/PairedWords.js';
import { checkedSign, supported } from '../signed/SignedSpinDomain.js';
import type {
  FaithfulSpinPacketPoint,
  PacketShape,
  PacketVector,
  SpinPacketStart,
} from './PacketShape.js';

// The fixed-symbol API exposes just the start on each labelled
// two-block. Both its degree and multiplicity in the Levi are one.
function* assignments(
  vector: PacketVector,
  positive: number,
  negative: number,
  word: MixedSpinWord,
  count: () => void,
): Generator<PairedWord<SpinPacketStart>, void, undefined> {
  for (const { domain, primaries, scalar } of packetPlacements(
    vector,
    positive,
    negative,
    word,
    count,
  )) {
    const starts = primaries.map(({ primary, block, power, inverse }) =>
      Object.freeze({ primary, block, power, inverse }),
    );
    const cycles = wordCycles(domain, vector, primaries, 0, []);
    yield { primaries: Object.freeze(starts), ...cycles, coefficient: new Polynomial([scalar]) };
  }
}

function difference(terms: readonly MixedSpinTerm[]): Polynomial {
  return terms.reduce((a, t) => a.add(t.contribution), new Polynomial([]));
}

/** Evaluate Δ and, for unequal D rows, HΔ, before any field or eigenvalue specialization. */
export function packetDifferences(
  order: PacketShape,
  point: FaithfulSpinPacketPoint,
  vector: PacketVector,
): readonly Polynomial[] {
  const terms = orderedPacketTerms(order, point, vector, true, assignments);
  return Object.freeze(terms.map(difference));
}

/** Apply the same seed expansion and diagonal transport to each determinant monomial. */
export function orderedPacketTerms<P>(
  order: PacketShape,
  point: FaithfulSpinPacketPoint<P>,
  vector: PacketVector,
  pure: boolean,
  allocate: (
    v: PacketVector,
    positive: number,
    negative: number,
    word: MixedSpinWord,
    count: () => void,
  ) => Iterable<PairedWord<P>, void, undefined>,
): readonly (readonly MixedComponent[])[] {
  const words = mixedExpansion(order);
  function terms(v: PacketVector, marks: FaithfulSpinPacketPoint<P>): readonly MixedComponent[] {
    return mixedTerms<P>(
      order,
      words,
      marks,
      v,
      (positive, negative, word, count) => allocate(v, positive, negative, word, count),
      pure,
      () => 1,
    );
  }
  const first = terms(vector, point);
  if (order.odd || order.equal) {
    return [first];
  }
  let second = first;
  if (order.firstIndex === 0) {
    second = diagonalTerms(first, order);
  } else if (supported(vector.primary, -1)) {
    const lift = checkedSign(point.conjugateLift ?? point.lift, 'Diagonal kernel lift');
    const spinor = checkedSign(point.conjugateSpinor ?? point.spinor, 'Diagonal spinor');
    const primary = diagonalPrimaries(vector.primary);
    const translated = terms({ ...vector, primary, lift }, { ...point, primary, spinor, lift });
    second = diagonalTerms(translated, order);
  }
  return [first, second];
}
