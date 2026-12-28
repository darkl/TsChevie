import { CyclotomicHalfPolynomial as Polynomial } from '../../../../algebra/CyclotomicHalfPolynomial.js';
import { Rational } from '../../../../algebra/Rational.js';
import { primaryBlockSize } from '../../catalogs/PrimaryProfiles.js';
import {
  orthogonalBlockChoices,
  type OrthogonalBlockChoice,
} from '../../symbolic/orthogonal/OrthogonalBlockClasses.js';
import { reciprocalPhaseIsOdd } from '../../symbolic/signed-cycles/SignedCycleMatching.js';
import {
  greenProducts,
  visitSignedBlockAllocations,
  type SignedMatchingBlock,
  type RelativeSignedCycle,
} from '../../symbolic/signed-cycles/SignedBlockMatching.js';
import {
  freePrimary,
  spinFixedBlock,
  theta,
  type Phase,
  type MarkedCycle,
} from '../spin/SpinReturnTori.js';
import { chainCounts } from '../signed/OrdinaryFlags.js';
import {
  fixedDeterminant,
  primitiveForm,
  type QuadraticSigns,
  type SpinPrimaryShape,
} from '../signed/SignedSpinDomain.js';
import type { Sign, SignedSpinFixed } from '../signed/SignedSpinTypes.js';
import type { SpinLift } from '../spin/SpinEvaluation.js';

type Block = SignedMatchingBlock<Phase>;
const zero = new Polynomial([]);
const half = new Rational(1, 2);

/** Native connected columns and the comparison of the marked half-determinant frames. */
export interface ReturnTarget {
  readonly plus?: OrthogonalBlockChoice | undefined;
  readonly minus?: OrthogonalBlockChoice | undefined;
  readonly free: readonly Block[];
  readonly reverse: boolean;
  readonly lift: Sign;
}

// In the split model the middle vectors alternate. The nonsplit
// origin reflects the shortest odd chain. In B the ambient bilinear
// form has signed determinant one, including all free summands.
function bilinearScale(primary: readonly SpinPrimaryShape[], field: QuadraticSigns): number {
  let dimension = 0;
  let sign = 1;
  for (const b of primary) {
    const m = primaryBlockSize(b);
    if ('eigenvalue' in b) {
      dimension += m;
      sign *= fixedDeterminant(b) * field.minus ** Math.floor(m / 2);
    } else {
      sign *= b.sign ** m;
    }
  }
  if (dimension % 2 === 1) {
    return sign;
  }
  // In D use B = 2G where G has the quadratic form on its diagonal.
  return field.two;
}

function component(
  block: SignedSpinFixed,
  field: QuadraticSigns,
  form: OrthogonalBlockChoice['form'],
  ambient: readonly SpinPrimaryShape[],
): number {
  const odd = [...chainCounts(block.partition)].filter(([j]) => j % 2 !== 0).reverse();
  // In B a common rescaling is immaterial. Normalize the product to
  // the given determinant. The split middle lines alternate, so the
  // unscaled antidiagonal model has determinant (−1)^rank.
  let scale = bilinearScale(ambient, field);
  if (form === undefined) {
    scale = fixedDeterminant(block) * field.minus ** Math.floor(primaryBlockSize(block) / 2);
  }
  let prior = 0;
  const flips: number[] = [];
  for (const [index, [j, m]] of odd.entries()) {
    const exponent = m * ((j - 1) / 2 + prior) + (m * (m - 1)) / 2;
    let b = block.signs[odd.length - 1 - index] * scale ** m * field.minus ** exponent;
    if (form === 'nonsplit' && index === 0) {
      b = -b;
    }
    flips.push(Number(b === -1));
    prior += m;
  }
  // The last bit is determined by the determinant. For three single
  // odd chains in B, ClassicalSpringer changes a mask (u,v) to (u+v,u)
  // in the D₈ quotient. The dual change of points is (a,b) → (b,a+b).
  if (prior === 3 && odd.length === 3) {
    const [a, b] = flips;
    return 2 * b + (a ^ b);
  }
  // For four singletons use the dual of the linear interval change in §6.
  if (prior === 4 && odd.length === 4) {
    const [a, b, c] = flips;
    return 4 * c + 2 * (b ^ c) + (a ^ b);
  }
  return flips.slice(0, -1).reduce((n, v) => 2 * n + v, 0);
}

/** Convert the quadratic Cayley determinants to a native SO column.
 * Include all primaries for the even negative space of an odd group. */
export function returnBlock(
  block: SignedSpinFixed,
  field: QuadraticSigns,
  ambient: readonly SpinPrimaryShape[] = [block],
): OrthogonalBlockChoice {
  const size = primaryBlockSize(block);
  const rank = Math.floor(size / 2);
  const form = primitiveForm(size, fixedDeterminant(block), field.minus);
  const index = component(block, field, form, ambient);
  const partition = block.partition.join(',');
  const identity = block.partition[0] === 1;
  const result = orthogonalBlockChoices(rank, form, identity).find(
    (c) => c.orbit.partition.join(',') === partition && c.orbit.columns[0][1] === index,
  );
  if (result === undefined) {
    throw new RangeError('Missing rational orthogonal column for the marked primitive forms');
  }
  return result;
}

/** Locate the two fixed spaces and every free orbit before allocating torus cycles. */
export function returnTarget(vector: SpinLift, q: bigint, volume: 0 | 1): ReturnTarget {
  const free: Block[] = [];
  let plus: OrthogonalBlockChoice | undefined, minus: OrthogonalBlockChoice | undefined;
  for (const primary of vector.primary) {
    if ('eigenvalue' in primary) {
      const b = returnBlock(primary, vector, vector.primary);
      if (primary.eigenvalue === 1) {
        plus = b;
      } else {
        minus = b;
      }
    } else {
      const orbit = { length: primary.degree, sign: primary.sign };
      free.push({
        ...freePrimary(primary, q),
        phaseIsOdd(torus: RelativeSignedCycle, variant: number): boolean {
          return reciprocalPhaseIsOdd(orbit, variant, torus.length / primary.degree);
        },
      });
    }
  }
  let lift = vector.lift;
  if (minus !== undefined && volume === 1) {
    lift = -lift as Sign;
  }
  return { plus, minus, free, reverse: vector.orientation === 'odd', lift };
}

// The same two component transports as on SO, with the kernel
// character on the determinant reversal of the negative space.
function fixed(block: OrthogonalBlockChoice, eigenvalue: Sign, height: number): Block {
  const phase = half.mul((1 - eigenvalue) / 2);
  return { ...spinFixedBlock(block, eigenvalue, height), phases: [() => phase] };
}

function position(
  target: ReturnTarget,
  side: Sign,
  height: number,
  cycles: readonly MarkedCycle[],
  q: bigint,
  reverse: boolean,
  count: () => void,
): Polynomial {
  const { plus, minus, free } = target;
  const blocks: Block[] = [];
  for (const [block, eigenvalue] of [
    [plus, 1],
    [minus, -1],
  ] as const) {
    let h = 0;
    if (side === eigenvalue) {
      h = height;
    }
    if (h > 0 && (block === undefined || block.identity || block.orbit.rank < 2 * h * h)) {
      return zero;
    }
    if (block !== undefined) {
      blocks.push(fixed(block, eigenvalue, h));
    }
  }
  // A list entirely on one fixed space has a unique allowed
  // transporter parity. This includes all unipotent arguments.
  const tori = cycles.map((c) => ({ ...c, indices: [], oddFrame: false }));
  let result = zero;
  let lift: number = target.lift;
  if (side === -1 && q % 4n === 3n && height % 2 !== 0) {
    // Residual 2h² coordinates all equal 1/2. Pair with the
    // alternating c,-c letters in the unreflected frame.
    lift = -lift;
  }
  blocks.push(...free);
  visitSignedBlockAllocations(
    blocks,
    tori,
    (allocation) => {
      if (allocation.remaining.some((n) => n !== 0)) {
        return;
      }
      count();
      for (const [i, b] of blocks.entries()) {
        if (
          b.requiredSign !== undefined &&
          allocation.cycles[i].reduce((s, c) => s * c.sign, 1) !== b.requiredSign
        ) {
          return;
        }
      }
      const product = greenProducts(blocks, allocation.cycles);
      let g = product.direct;
      if (allocation.odd) {
        g = product.reversed;
      }
      if (!g.isZero) {
        result = result.add(Polynomial.of(g).scale(theta(cycles, allocation.point, q).mul(lift)));
      }
    },
    { reverse },
  );
  return result;
}

/** The local point sum B_{h,w} of (33.2), with the selected x lines appended. */
export function returnIntersections(
  target: ReturnTarget,
  q: bigint,
  orientation: Sign,
  height: number,
  cycles: readonly MarkedCycle[],
  count: () => void,
): Polynomial {
  let reverse = target.reverse !== (orientation === -1);
  // Put the negative edge of a doubled c cycle after a zero
  // coordinate. On a unitary x cycle straighten the alternate
  // inversions, retaining their determinant parity.
  const marked = cycles.map((c) => {
    if (c.logarithm.equals(0)) {
      if (c.sign === -1) {
        return { ...c, logarithm: half };
      }
    } else if (c.reversed === true) {
      reverse = !reverse;
    }
    return c;
  });
  const plus = position(target, 1, height, marked, q, reverse, count);
  if (height === 0) {
    return plus;
  }
  return plus.add(position(target, -1, height, marked, q, reverse, count));
}
