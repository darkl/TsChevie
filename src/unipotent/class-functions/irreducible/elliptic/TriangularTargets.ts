import { CyclotomicHalfPolynomial as Polynomial } from '../../../../algebra/CyclotomicHalfPolynomial.js';
import { primaryBlockSize } from '../../catalogs/PrimaryProfiles.js';
import { linearTarget } from '../paired/PairedLinear.js';
import { checkedSign, type QuadraticSigns } from '../signed/SignedSpinDomain.js';
import type {
  Sign,
  SignedSpinColumn,
  SignedSpinFixed,
  SignedSpinPrimary,
} from '../signed/SignedSpinTypes.js';
import type { SpinLiftShape } from '../spin/SpinEvaluation.js';
import { twoBlockFlags } from './SpinGreenFlags.js';
import { triangularTwist, twoBlockTwist, type LocalTwist } from './SpinGreenSeries.js';

/** A surviving split flag on one of the two sign spaces of Sections 24–25. */
export interface QuadraticSpinFlag {
  /** Position in the input list of vector primaries. */
  readonly primary: number;
  /** Triangular seed index i, determined by the signed series. */
  readonly index: number;
  /** Ordered two-chain frames (Lw,w) in the successive perpendicular quotients. */
  readonly columns: readonly SignedSpinColumn[];
  /** Final triangular class in the prescribed primitive signs. */
  readonly residual: SignedSpinFixed;
}

/** Triangular seed with its largest chain extended by extra. */
export function triangularSpace(
  index: number,
  extra: number,
  side?: Sign,
  primitive?: Sign,
): SignedSpinFixed {
  const dimension = (index * (index + 1)) / 2;
  let eigenvalue: Sign = 1;
  if (dimension % 2 === 0) {
    eigenvalue = -1;
  }
  eigenvalue = side ?? eigenvalue;
  const partition: number[] = [];
  for (let length = 2 * index - 1; length > 0; length -= 4) {
    partition.push(length);
  }
  if (index > 0) {
    partition[0] += extra;
  }
  // The adjacent seeds of §24 use the eigenvalue as primitive sign.
  return Object.freeze({
    eigenvalue,
    partition: Object.freeze(partition),
    signs: Object.freeze(partition.map(() => primitive ?? eigenvalue)),
  });
}

/** Compare the chain lengths on one fixed space, independent of primitive marks. */
export function sameChains(x: SignedSpinFixed, y: SignedSpinFixed): boolean {
  return (
    x.partition.length === y.partition.length && x.partition.every((n, i) => y.partition[i] === n)
  );
}

/** Match both sign partitions in either input order and allow simultaneous rescaling. */
export function matchesReference(
  primary: SpinLiftShape['primary'],
  reference: { readonly primary: readonly [SignedSpinFixed, SignedSpinFixed] },
): boolean {
  return (
    primary.length === 2 &&
    reference.primary.every((space) =>
      primary.some(
        (block) =>
          'eigenvalue' in block &&
          space.eigenvalue === block.eigenvalue &&
          sameChains(space, block),
      ),
    )
  );
}

const one = new Polynomial([1]);
const zero = new Polynomial([]);

/** A triangular partition at a specified eigenvalue, optionally fixing its terminal sign. */
export interface Seed {
  readonly primitive: Sign | undefined;
  readonly index: number;
  readonly space: SignedSpinFixed;
  readonly size: number;
}

/** Construct one seed, defaulting to the odd positive or even negative space. */
export function seed(index: number, side?: Sign, primitive?: Sign): Seed {
  return {
    index,
    primitive,
    space: triangularSpace(index, 0, side, primitive),
    size: (index * (index + 1)) / 2,
  };
}

/** Difference of the two odd residue counts on a triangular sign space. */
export function charge(block: SignedSpinFixed): number {
  let result = 0;
  for (const length of block.partition) {
    if (length % 4 === 1) {
      result++;
    } else if (length % 4 === 3) {
      result--;
    }
  }
  return result;
}

/** Evaluate one triangular return with the specified terminal primitive signs. */
export function triangularTarget(
  field: QuadraticSigns,
  block: SignedSpinFixed,
  primary: number,
  seed: Seed,
  complete: Completion | undefined,
  count: () => void,
  compare?: Completion,
): LocalTwist {
  const rank = (primaryBlockSize(block) - seed.size) / 4;
  const primitive = seed.primitive ?? block.signs[0];
  if (rank === 0) {
    return () => one;
  }
  if (complete === undefined && sameChains(block, triangularSpace(seed.index, 4 * rank))) {
    if (block.signs[0] !== primitive) {
      return () => zero;
    }
    // The lengthened chain has one split flag and the trivial Weyl label.
    return triangularTwist(seed.index, rank, () => one);
  }

  function flags(): Polynomial {
    let seen = false;
    return twoBlockFlags(field, primary, block, rank, (columns, residual) => {
      if (
        residual === undefined ||
        !sameChains(residual, seed.space) ||
        residual.signs.some((s) => s !== primitive)
      ) {
        return zero;
      }
      count();
      const resolve = complete ?? compare;
      if (resolve !== undefined) {
        const frame = Object.freeze({ index: seed.index, primary, columns, residual });
        return one.scale(checkedSign(resolve(frame), 'Flag completion'));
      }
      // With one surviving model its sign can be included in the
      // transported tuple. Distinct models need their relative signs.
      if (seen) {
        throw new RangeError(
          'Supply the proper completion signs of the surviving triangular flags',
        );
      }
      seen = true;
      return one;
    });
  }

  // In an even space the two faithful systems have the same partition
  // map, fibre dimensions and correction. The common twist ratio factors
  // out of their sum in (17.9), leaving the marked split flag value.
  const twist = twoBlockTwist(block.partition, seed.size, flags);
  return triangularTwist(seed.index, rank, twist);
}

type Completion = (flag: QuadraticSpinFlag) => Sign;

/** Local Green systems in vector order. Nonempty seeds must occur, empty ones can acquire two-blocks. */
export function triangularTargets(
  vector: SpinLiftShape,
  first: Seed,
  second: Seed,
  complete: Completion | undefined,
  count: () => void,
  empty?: (block: SignedSpinFixed, index: number) => LocalTwist,
  compare?: Completion,
): { readonly targets: readonly LocalTwist[]; readonly referenceOnly: boolean } | undefined {
  const targets: LocalTwist[] = [];
  let fixed = 0;
  let referenceOnly = true;
  for (const [index, block] of vector.primary.entries()) {
    if (!('eigenvalue' in block)) {
      referenceOnly = false;
      targets.push(linearTarget(block));
      continue;
    }
    let start = first;
    if (block.eigenvalue === second.space.eigenvalue) {
      start = second;
    }
    const excess = primaryBlockSize(block) - start.size;
    if (excess < 0 || excess % 4 !== 0 || charge(block) !== charge(start.space)) {
      return;
    }
    if (start.size === 0 && empty !== undefined) {
      targets.push(empty(block, index));
      referenceOnly = false;
      continue;
    }
    fixed++;
    if (start === second && excess > 0) {
      referenceOnly = false;
    }
    if (excess === 0 && start.primitive !== undefined && block.signs[0] !== start.primitive) {
      return;
    }
    targets.push(triangularTarget(vector, block, index, start, complete, count, compare));
  }
  if (fixed !== Number(first.size > 0) + Number(second.size > 0)) {
    return;
  }
  return { targets, referenceOnly };
}
