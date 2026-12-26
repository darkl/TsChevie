import { Rational } from '../../../../../algebra/Rational.js';
import { q, ONE, type LaurentPolynomial } from '../../../../../algebra/LaurentPolynomial.js';
import { integralLeviPolynomialPower } from '../../../../levi/shared/LeviCharacters.js';
import { evenSignedImageClass } from '../../../../type-d/EvenSignedWords.js';
import { orthogonalMatchingBlock } from '../../../symbolic/orthogonal/OrthogonalBlockGreen.js';
import { linearGreenBlock } from '../../../symbolic/signed-cycles/LinearBlocks.js';
import {
  signedCycles,
  visitSignedBlockAllocations,
  type SignedMatchingBlock,
} from '../../../symbolic/signed-cycles/SignedBlockMatching.js';
import {
  torusSignedCycles,
  type TorusSignedCycle,
} from '../../../symbolic/signed-cycles/SignedCycleMatching.js';
import { spinPartitionSize } from '../../signed/SignedSpinDomain.js';
import type { Sign } from '../../signed/SignedSpinTypes.js';
import { spinFrameEntry } from '../../spin/SpinReturnTori.js';
import { negativeReturns, transferBlock } from '../half-spin/NegativeFrobenius.js';
import type { HalfSpinNonliftingFamily } from '../half-spin/ClassTypes.js';
import type { HalfSpinLogarithm, HalfSpinTorusPairing } from './ExpressionTypes.js';

interface Start {
  readonly variant: number;
  readonly index: number | null;
  readonly negative: boolean;
  readonly degree: number;
  readonly sign: Sign;
}

const half = new Rational(1, 2);
const quarter = new Rational(1, 4);

/** The marked positive side of a class orbit. Reduce it before applying
 * any sign of the Weyl transport, so that no covering translate is lost. */
export function classLog(
  { index, negative }: Pick<Start, 'index' | 'negative'>,
  power: number,
): HalfSpinLogarithm {
  if (index === null) {
    return quarter;
  }
  return { kind: 'orbit', coordinate: index, power, negative };
}

function linearBlocks(column: HalfSpinNonliftingFamily) {
  return negativeReturns(column).map((block) => {
    const { partition, degree, sign } = block;
    const phases = Array.from({ length: 2 * degree }, (_, variant) => ({ ...block, variant }));
    return linearGreenBlock<Start>(
      {
        length: degree,
        sign,
        multiplicity: spinPartitionSize(partition),
        unipotentPartition: partition,
      },
      phases,
    );
  });
}

function transferred(
  fixed: NonNullable<HalfSpinNonliftingFamily['fixed']>,
): SignedMatchingBlock<Start> {
  const template = orthogonalMatchingBlock(transferBlock(fixed), 1);
  return {
    ...template,
    phases: [0, 1].map((variant) => ({
      index: null,
      negative: false,
      degree: 2,
      sign: 1 as const,
      variant,
    })),
    relativeCycle({ length, sign }: TorusSignedCycle) {
      if (length % 2 === 0) {
        return { length: length / 2, sign };
      }
      return undefined;
    },
  };
}

function twice(image: readonly number[], i: number): number {
  const next = image[i];
  return Math.sign(next) * image[Math.abs(next) - 1];
}

// The two sign spaces return to themselves after two arrows. The first
// copy determines the D fork. Reversing it and the complementary copy
// toggles that fork and adds one covering translate on the negative side.
function fixedGreen(
  block: SignedMatchingBlock<Start>,
  image: readonly number[],
  plus: readonly number[],
  omega: Sign,
): LaurentPolynomial {
  const action = plus.map((i) => {
    const j = twice(image, i);
    return Math.sign(j) * (1 + plus.indexOf(Math.abs(j) - 1));
  });
  const { partitions, degeneracy } = evenSignedImageClass(action);
  const v = block.greenValue(signedCycles(partitions));
  if (!('direct' in v)) {
    throw new Error('The sign-space return has even dimension');
  }
  let result = v.direct.add(v.reversed.mul(omega));
  if (degeneracy === 0) {
    result = result.mul(omega);
  }
  return integralLeviPolynomialPower(result, 2);
}

interface Slot {
  readonly point: HalfSpinLogarithm;
  readonly direction: number;
}

// Walk against the character arrows. A negative edge in the source
// reverses the current and all subsequent positions on this cycle.
function place(
  slots: Slot[],
  image: readonly number[],
  cycle: TorusSignedCycle,
  start: Start,
  plus: number[],
  fixed: boolean,
): number {
  let direction = 1,
    parity = 1;
  const { length, indices } = cycle;
  for (let h = 0; h < length; h++) {
    const i = indices[(length - h) % length];
    if (fixed) {
      if ((start.variant + h) % 2 === 0) {
        plus.push(i);
        slots[i] = { point: new Rational(0), direction: 1 };
      } else {
        slots[i] = { point: half, direction: 1 };
        // The first arrow of the pinned transport on Y has determinant +1.
        // Its inverse on X leaves the negative copy.
        parity *= Math.sign(image[i]);
      }
    } else {
      if (h !== 0) {
        direction *= Math.sign(image[i]);
      }
      const entry = spinFrameEntry(start.degree, start.sign, start.variant, h);
      const flip = direction * entry.direction;
      parity *= flip;
      slots[i] = { point: classLog(start, entry.index), direction: flip };
    }
  }
  return parity;
}

/** Pair the full physical logarithms x(qE−1)y. Both arguments are
 * reduced in their own frames before any permutation or inversion. */
export function weightPairing(
  image: readonly number[],
  x: readonly HalfSpinLogarithm[],
  slots: readonly Slot[],
): HalfSpinTorusPairing[] {
  const result: HalfSpinTorusPairing[] = [];
  function add(dual: HalfSpinLogarithm, { point, direction }: Slot, factor: LaurentPolynomial) {
    if (
      (point instanceof Rational && point.equals(0)) ||
      (dual instanceof Rational && dual.equals(0))
    ) {
      return;
    }
    result.push({ dual, point, factor: factor.mul(direction) });
  }
  for (const [i, j] of image.entries()) {
    add(x[i], slots[Math.abs(j) - 1], q.mul(Math.sign(j)));
    add(x[i], slots[i], ONE.neg());
  }
  return result;
}

/** Match the class once per connected transport. An odd change of
 * the dual frame complements the required parity of the class. */
export function torusPositions(column: HalfSpinNonliftingFamily, omega: Sign) {
  const blocks = linearBlocks(column);
  const fixed = blocks.length;
  if (column.fixed) {
    blocks.push(transferred(column.fixed));
  }
  return (
    image: readonly number[],
    emit: (odd: boolean, green: LaurentPolynomial, slots: Slot[]) => void,
  ) => {
    const action = image.map((j) =>
      image.map((_, i) => (Math.abs(j) === i + 1 ? Math.sign(j) : 0)),
    );
    const target = torusSignedCycles(action, image.length, false);
    visitSignedBlockAllocations(blocks, target, ({ indices, cycles, point, remaining }) => {
      if (remaining.some((n) => n !== 0)) {
        return;
      }
      const slots: Slot[] = [];
      const plus: number[] = [];
      let parity = 1,
        negative = 1;
      for (const [i, cycle] of target.entries()) {
        const sign = place(slots, image, cycle, point[i], plus, indices[i] === fixed);
        parity *= sign;
        if (indices[i] === fixed) {
          negative *= sign;
        }
      }
      let green = ONE;
      if (column.fixed) {
        green = fixedGreen(blocks[fixed], image, plus, omega);
        if (negative === -1) {
          green = green.mul(omega);
        }
      }
      for (let i = 0; i < fixed; i++) {
        const value = blocks[i].greenValue(cycles[i]);
        if ('direct' in value) {
          throw new Error('Expected a linear or unitary return');
        }
        green = green.mul(value);
      }
      if (!green.isZero) {
        emit(parity === -1, green, slots);
      }
    });
  };
}
