import { CyclotomicHalfPolynomial as Polynomial } from '../../../../algebra/CyclotomicHalfPolynomial.js';
import { Rational } from '../../../../algebra/Rational.js';
import { primaryBlockSize } from '../../catalogs/PrimaryProfiles.js';
import {
  selectOrthogonalBlock,
  type OrthogonalBlockChoice,
} from '../../symbolic/orthogonal/OrthogonalBlockClasses.js';
import {
  visitSignedBlockAllocations,
  type SignedMatchingBlock,
  type RelativeSignedCycle,
} from '../../symbolic/signed-cycles/SignedBlockMatching.js';
import type { SpinLift } from '../spin/SpinEvaluation.js';
import { fixedDeterminant } from '../signed/SignedSpinDomain.js';
import type { Sign, SignedSpinFixed, SignedSpinPrimary } from '../signed/SignedSpinTypes.js';
import { positiveGreen } from './QuadraticGreen.js';
import {
  freePrimary,
  spinFixedBlock,
  theta,
  type Phase,
  type MarkedCycle,
} from '../spin/SpinReturnTori.js';

/** Reference vector primaries and the sign of the actual lift relative to the marked half-determinant. */
export interface QuadraticSpinPoint {
  /** Vector primaries in the rational frame of the connected SO columns. */
  readonly primary: readonly SignedSpinPrimary[];
  /** Sign of the chosen preimage relative to the marked half-determinant. */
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

type Block = SignedMatchingBlock<Phase>;
const zero = new Polynomial([]);
const half = new Rational(1, 2);

interface Target {
  readonly positive: OrthogonalBlockChoice;
  readonly others: readonly Block[];
  readonly lift: Sign;
}

/** Resolve a marked SO column of the odd vector projection in the quadratic Cayley frame. */
export function quadraticColumn(
  block: SignedSpinFixed,
  minus: Sign,
  name: string,
): OrthogonalBlockChoice {
  const rank = Math.floor(primaryBlockSize(block) / 2);
  let form: 'split' | 'nonsplit' | undefined;
  if (block.eigenvalue === -1) {
    form = 'split';
    if (fixedDeterminant(block) * minus ** rank === -1) {
      form = 'nonsplit';
    }
  }
  const choice = selectOrthogonalBlock(rank, name, form);
  if (choice.orbit.partition.join(',') !== block.partition.join(',')) {
    throw new RangeError('The native SO column and the marked vector partition must agree');
  }
  return choice;
}

function negativePrimary(block: SignedSpinFixed, minus: Sign, name: string): Block {
  const choice = quadraticColumn(block, minus, name);
  const match = spinFixedBlock(choice, -1);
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
        return pair.direct.add(pair.reversed);
      }
      return pair.direct.add(pair.reversed).neg();
    },
  };
}

/** Fix all rational primary columns once, before separating the ordinary sources. */
export function quadraticTarget(q: bigint, vector: SpinLift, column: QuadraticSpinColumn): Target {
  const { lift } = vector;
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
      positive = quadraticColumn(block, vector.minus, name);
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
