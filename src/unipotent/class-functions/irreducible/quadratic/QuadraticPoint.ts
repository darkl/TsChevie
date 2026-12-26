import { CyclotomicNumber } from '../../../../algebra/CyclotomicNumber.js';
import { CyclotomicHalfPolynomial as Polynomial } from '../../../../algebra/CyclotomicHalfPolynomial.js';
import { Rational, safeNumber } from '../../../../algebra/Rational.js';
import { moduloOne } from '../../../../rootdata/semisimple/geometric/TorsionCoordinates.js';
import { primaryBlockSize } from '../../catalogs/PrimaryProfiles.js';
import {
  selectOrthogonalBlock,
  type OrthogonalBlockChoice,
} from '../../symbolic/orthogonal/OrthogonalBlockClasses.js';
import { orthogonalMatchingBlock } from '../../symbolic/orthogonal/OrthogonalBlockGreen.js';
import { linearGreenBlock } from '../../symbolic/signed-cycles/LinearBlocks.js';
import {
  visitSignedBlockAllocations,
  type SignedMatchingBlock,
  type RelativeSignedCycle,
} from '../../symbolic/signed-cycles/SignedBlockMatching.js';
import type { PairedSpectrum } from '../paired/PairedSpectrum.js';
import { checkedSign, fixedDeterminant, signedVectorClass } from '../signed/SignedSpinDomain.js';
import type {
  Sign,
  SignedSpinFixed,
  SignedSpinFree,
  SignedSpinPrimary,
} from '../signed/SignedSpinTypes.js';
import { positiveGreen } from './QuadraticGreen.js';
import type { MarkedCycle } from './QuadraticSources.js';

/** Reference vector primaries and the sign of the actual lift relative to the marked half-determinant. */
export interface QuadraticSpinPoint {
  readonly primary: readonly SignedSpinPrimary[];
  readonly lift: Sign;
}

/** Native connected SO labels. A single string selects a unipotent class on the full positive space. */
export type QuadraticSpinColumn =
  | string
  | {
      /** Rational SO column after scaling the odd positive space to discriminant sign one. */
      readonly plusOne: string;
      /** Connected SO column at −1, including the actual fork on a very even primary. */
      readonly minusOne?: string;
    };

type Phase = (power: number) => Rational;
type Block = SignedMatchingBlock<Phase>;
const zero = new Polynomial([]);
const half = new Rational(1, 2);

interface Target {
  readonly positive: OrthogonalBlockChoice;
  readonly others: readonly Block[];
  readonly lift: Sign;
}

function freePrimary(block: SignedSpinFree, q: bigint): Block {
  const { degree, sign, partition } = block;
  const orbit: Rational[] = [];
  for (let j = 0; j < degree; j++) {
    orbit.push(moduloOne(block.phase.mul(q ** BigInt(j))));
  }
  // Fix the half determinant in the original reciprocal pairs. Transport
  // by signed permutations without reducing a negative phase modulo one.
  const phases: Phase[] = [];
  for (let start = 0; start < degree; start++) {
    for (const direction of [1, -1]) {
      phases.push((j) => {
        const n = j + start;
        const orientation = direction * sign ** Math.floor(n / degree);
        return orbit[n % degree].mul(orientation);
      });
    }
  }
  return linearGreenBlock(
    {
      length: degree,
      sign,
      multiplicity: primaryBlockSize(block),
      unipotentPartition: partition,
    },
    phases,
  );
}

function checkShape(block: SignedSpinFixed, choice: OrthogonalBlockChoice): void {
  if (choice.orbit.partition.join(',') !== block.partition.join(',')) {
    throw new RangeError('The native SO column and the marked vector partition must agree');
  }
}

function negativePrimary(block: SignedSpinFixed, minus: Sign, name: string): Block {
  const rank = primaryBlockSize(block) / 2;
  let form: 'split' | 'nonsplit' = 'split';
  if (fixedDeterminant(block) * minus ** rank < 0) {
    form = 'nonsplit';
  }
  const choice = selectOrthogonalBlock(rank, name, form);
  checkShape(block, choice);
  const match = orthogonalMatchingBlock(choice, -1);
  return {
    ...match,
    phases: [() => half],
    greenValue(cycles: readonly RelativeSignedCycle[]) {
      const pair = match.greenValue(cycles);
      if (!('direct' in pair)) {
        throw new Error('The even fixed space must retain its two transports');
      }
      // Reversal on V₋, compensated on V₊, conjugates t to zt.
      // The faithful weights are opposite. Equal SO transports cancel.
      if (choice.orbit.labels[0] === name) {
        return pair.direct.sub(pair.reversed);
      }
      return pair.reversed.sub(pair.direct);
    },
  };
}

/** Fix all rational primary columns once, before separating the ordinary sources. */
export function quadraticTarget(
  spectrum: PairedSpectrum,
  point: QuadraticSpinPoint,
  column: QuadraticSpinColumn,
): Target {
  const q = spectrum.field.q;
  const vector = signedVectorClass(point.primary, q, undefined, spectrum.dimension);
  const lift = checkedSign(point.lift, 'Spin lift');
  let positive: OrthogonalBlockChoice | undefined;
  const others: Block[] = [];
  let negative = false;
  if (typeof column === 'string' && vector.primary.length !== 1) {
    throw new RangeError('Use the connected SO labels for a mixed class');
  }
  for (const block of vector.primary) {
    if (!('eigenvalue' in block)) {
      others.push(freePrimary(block, q));
    } else if (block.eigenvalue === 1) {
      let name: string;
      if (typeof column === 'string') {
        name = column;
      } else {
        name = column.plusOne;
      }
      positive = selectOrthogonalBlock((primaryBlockSize(block) - 1) / 2, name);
      checkShape(block, positive);
    } else {
      if (typeof column === 'string' || column.minusOne === undefined) {
        throw new RangeError('Supply the connected SO column on the negative space');
      }
      negative = true;
      others.push(negativePrimary(block, vector.minus, column.minusOne));
    }
  }
  if (
    positive === undefined ||
    (!negative && typeof column !== 'string' && column.minusOne !== undefined)
  ) {
    throw new RangeError('The SO columns must match the two fixed spaces');
  }
  return { positive, others, lift };
}

// For a cycle with final edge τ, choose its last primal coordinate b.
// Read the others as b^q, b^(q²), ... backwards in the marked frame.
// Pair y(qF−1) with these coordinates before reducing the resulting phase.
function theta(
  cycles: readonly MarkedCycle[],
  starts: readonly Phase[],
  q: bigint,
): CyclotomicNumber {
  let angle = new Rational(0);
  for (const [index, cycle] of cycles.entries()) {
    const { length, sign } = cycle;
    const at = starts[index];
    let y = cycle.logarithm;
    for (let j = length - 1; j >= 0; j--) {
      let next: Rational;
      if (j > 0) {
        next = at(j - 1);
      } else {
        next = at(length - 1).mul(sign);
      }
      const integer = next.mul(q).sub(at(j)).toBigInt();
      angle = angle.add(y.mul(integer));
      y = moduloOne(y.mul(q).add(half));
    }
  }
  angle = moduloOne(angle);
  return CyclotomicNumber.rootOfUnity(safeNumber(angle.denominator), safeNumber(angle.numerator));
}

/** The point sum B_{k,w} with the transported torus orientations and actual covering sign. */
export function quadraticIntersections(
  target: Target,
  height: number,
  cycles: readonly MarkedCycle[],
  q: bigint,
  count: () => void,
): Polynomial {
  const { positive, others, lift } = target;
  const capacity = positive.orbit.rank - 2 * height * (height + 1);
  if (capacity < 0 || (height > 0 && positive.identity)) {
    return zero;
  }
  if (others.length === 0) {
    count();
    return Polynomial.of(positiveGreen(positive, height, cycles)).scale(lift);
  }
  const plus: Block = {
    capacity,
    phases: [() => new Rational(0)],
    relativeCycle: (c) => c,
    greenValue: (c) => positiveGreen(positive, height, c),
  };
  const tori = cycles.map((c) => ({ ...c, indices: [], oddFrame: false }));
  let result = zero;
  visitSignedBlockAllocations([plus, ...others], tori, (allocation) => {
    count();
    let green = positiveGreen(positive, height, allocation.cycles[0]);
    for (const [i, block] of others.entries()) {
      const local = allocation.cycles[i + 1];
      if (
        block.requiredSign !== undefined &&
        local.reduce((s, c) => s * c.sign, 1) !== block.requiredSign
      ) {
        return;
      }
      const factor = block.greenValue(local);
      if ('direct' in factor) {
        throw new Error('An oriented Green factor requires a lift');
      }
      green = green.mul(factor);
    }
    if (!green.isZero) {
      const weight = theta(cycles, allocation.point, q).mul(lift);
      result = result.add(Polynomial.of(green).scale(weight));
    }
  });
  return result;
}
