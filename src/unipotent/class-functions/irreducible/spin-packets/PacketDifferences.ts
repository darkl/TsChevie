import { CyclotomicHalfPolynomial as Polynomial } from '../../../../algebra/CyclotomicHalfPolynomial.js';
import { primaryBlockSize } from '../../catalogs/PrimaryProfiles.js';
import type { Bipartition } from '../../../classical/characters/ClassicalSymbols.js';
import { linearGreenBlock } from '../../symbolic/signed-cycles/LinearBlocks.js';
import {
  signedCycles,
  signedCycleType,
  visitSignedBlockAllocations,
  type RelativeSignedCycle,
  type SignedMatchingBlock,
} from '../../symbolic/signed-cycles/SignedBlockMatching.js';
import { mixedTerms, type MixedComponent } from '../mixed/MixedSpinLocal.js';
import type { MixedSpinTerm, MixedSpinWord } from '../mixed/MixedSpinTypes.js';
import { mixedExpansion } from '../mixed/MixedSpinWeights.js';
import { diagonalPrimaries } from '../orthogonal-return/ReturnDescent.js';
import { diagonalTerms } from '../orthogonal-return/OrthogonalReturn.js';
import type { PairedWord } from '../paired/PairedWords.js';
import { checkedSign, supported } from '../signed/SignedSpinDomain.js';
import type {
  FaithfulSpinPacketPoint,
  PacketShape,
  PacketVector,
  SpinPacketStart,
} from './PacketShape.js';

type Target = Omit<SignedMatchingBlock<number>, 'greenValue'>;
const singleton = Object.freeze([1]);

// Every source orbit is a two-block of size one over its return field.
// Its scalar can occur on z precisely for d|l and ε_l=ε_d^(l/d).
// The 2d starts have the same quadratic weight but may have distinct
// proper transports, so retain their individual Frobenius positions.
function targets(vector: PacketVector, positive: number, negative: number): Target[] {
  return vector.primary.map((b) => {
    const size = primaryBlockSize(b);
    if ('eigenvalue' in b) {
      let reserved = positive;
      if (b.eigenvalue === -1) {
        reserved = negative;
      }
      return {
        capacity: (size - reserved) / 4,
        phases: [0],
        relativeCycle: (cycle: RelativeSignedCycle) => cycle,
      };
    }
    const phases = Array.from({ length: 2 * b.degree }, (_, i) => i);
    return linearGreenBlock(
      {
        length: b.degree,
        sign: b.sign,
        multiplicity: size / 2,
        unipotentPartition: b.partition.map((k) => k / 2),
      },
      phases,
    );
  });
}

function returned(fixed: boolean, cycles: readonly RelativeSignedCycle[]): Bipartition {
  if (fixed) {
    return signedCycleType(cycles);
  }
  return [cycles.map((c) => c.length).sort((a, b) => b - a), []];
}

// The scalar on a c cycle is the quadratic character on its return
// torus. Extension by l/d raises it to that power. At −1 the value
// is (−1)^((q^l−ε_l)/2). The x cycles have trivial scalar character.
function assignments(
  vector: PacketVector,
  positive: number,
  negative: number,
  word: MixedSpinWord,
  count: () => void,
): PairedWord<SpinPacketStart>[] {
  const c = signedCycles(word.c);
  const cycles = [...c, ...signedCycles(word.x)].map((t) => ({
    ...t,
    indices: [],
    oddFrame: false,
  }));
  const blocks = targets(vector, positive, negative);
  const output: PairedWord<SpinPacketStart>[] = [];
  visitSignedBlockAllocations(blocks, cycles, (allocation) => {
    if (allocation.remaining.some((n) => n !== 0)) {
      return;
    }
    count();
    let scalar = 1;
    const starts = allocation.indices.map((primary, block) => {
      const b = vector.primary[primary];
      const variant = allocation.point[block];
      if (block < c.length) {
        const { length, sign } = c[block];
        if (!('eigenvalue' in b)) {
          scalar *= b.quadratic ** (length / b.degree);
        } else if (b.eigenvalue === -1) {
          scalar *= sign * vector.minus ** length;
        }
      }
      return Object.freeze({
        primary,
        block,
        power: Math.floor(variant / 2),
        inverse: variant % 2 !== 0,
      });
    });
    // The transport callback uses the same primary-first order as pairedWords.
    starts.sort((a, b) => a.primary - b.primary || a.block - b.block);
    const returns = allocation.cycles.map((local, i) =>
      returned('eigenvalue' in vector.primary[i], local),
    );
    output.push({
      primaries: Object.freeze(starts),
      sourceCycles: Object.freeze(starts.map(() => singleton)),
      returns,
      coefficient: new Polynomial([scalar]),
    });
  });
  return output;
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
