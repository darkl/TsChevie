import { halfSpinFrameIndex, type HalfSpinAddition } from '../assembly/HalfSpinFree.js';
import { rootdatum } from '../../../../rootdata/RootDatumConstructors.js';
import { Rational } from '../../../../algebra/Rational.js';
import {
  evenSignedParameters,
  type EvenSignedParameter,
} from '../../../classical/characters/ClassicalSymbols.js';
import { signedCycleCentralizer } from '../../../classical/characters/SignedCharacters.js';
import { evenSignedCharacterValue } from '../../../type-d/EvenSignedCharacters.js';
import { evenSignedClassWord, evenSignedWordImage } from '../../../type-d/EvenSignedWords.js';
import { halfSpinFrame } from '../half-spin/HalfSpinSeries.js';
import {
  orthogonalImageWord,
  orthogonalInductionSign,
} from '../orthogonal/OrthogonalCharacterTori.js';
import type { Sign } from '../signed/SignedSpinTypes.js';
import { spinExpansion, type FaithfulSpinCharacter } from '../spin/FaithfulSpinCharacter.js';
import { spinFrame, type SpinFrame } from '../spin/SpinFrame.js';
import {
  negatingComponent,
  preservesLift,
  returnImage,
  returnFactors,
  visitReturnTori,
} from '../spin/SpinPairCentralizer.js';
import type { SpinTorusData } from '../spin/SpinUniformity.js';

type Partition = readonly number[];

/** Split quotient, paired type D label and residual return in the selected frames. */
export interface ForkDatum {
  readonly field: bigint;
  readonly coveringSign: Sign;
  readonly r: number;
  readonly partition: Partition;
  readonly lambda: Partition;
  readonly a: number;
  readonly addition?: HalfSpinAddition | undefined;
  /** Index of the full quotient lattice after the free factors have been added. */
  readonly quotient: 0 | 1;
  readonly dualLift: Sign;
  readonly fork: Sign;
  readonly minus: Sign;
  readonly limit: number;
}

/** Conjugate the signed image in place by the given change of end. */
export function oriented(image: number[], eta: 0 | 1): number[] {
  if (eta === 1) {
    image[0] = -image[0];
    for (const [i, v] of image.entries()) {
      if (Math.abs(v) === 1) {
        image[i] = -v;
      }
    }
  }
  return image;
}

function forkLogarithm({ r, a, addition }: ForkDatum): Rational[] {
  return [
    ...Array<Rational>(r).fill(new Rational(0)),
    ...Array<Rational>(r).fill(new Rational(1, 2)),
    ...Array<Rational>(a).fill(new Rational(1, 4)),
    ...(addition?.domain.logarithm ?? []),
  ];
}

function linearFactors(data: ForkDatum, frame: SpinFrame) {
  const partitions = [...(data.addition?.domain.partitions ?? [])];
  if (data.a > 0) {
    partitions.unshift(data.lambda);
  }
  return returnFactors(frame, partitions, 2 * data.r);
}

function exchange(data: ForkDatum, sign: Sign, frame: SpinFrame, returning: boolean): number[] {
  const { r, a, addition } = data;
  const image = [
    ...Array.from({ length: r }, (_, i) => i + r + 1),
    ...Array.from({ length: r }, (_, i) => i + 1),
    ...Array.from({ length: a }, (_, i) => sign * (2 * r + i + 1)),
  ];
  if (returning) {
    for (const f of linearFactors(data, frame)) {
      returnImage(image, f, Array<number>(f.slots[0].length).fill(1));
    }
  } else if (addition !== undefined) {
    for (const { size, degree } of addition.domain.returns) {
      for (let i = 0; i < degree; i++) {
        const k = image.length + 1;
        for (let j = 0; j < size; j++) {
          image.push(k + size + j);
        }
        for (let j = 0; j < size; j++) {
          image.push(k + j);
        }
      }
    }
  }
  return oriented(image, halfSpinFrameIndex(data.quotient, data.addition));
}

/** Check the matching exchange and the marked Frobenius in the actual quotient lattice. */
export function forkFrame(data: ForkDatum): { frame: SpinFrame; logarithm: readonly Rational[] } {
  const { field, quotient, dualLift, coveringSign, minus } = data;
  const result = halfSpinFrame(field, forkLogarithm(data), quotient, dualLift, coveringSign);
  if (!preservesLift(result.frame, exchange(data, -1, result.frame, false), 1n)) {
    throw new Error('The matching exchange must preserve the quotient lift');
  }
  if (
    coveringSign === -1 &&
    !preservesLift(result.frame, exchange(data, -minus as Sign, result.frame, true), field)
  ) {
    throw new RangeError('The exchanged frames do not descend to this quotient lattice');
  }
  return result;
}

/** A single connected fork and its conjugate give the same pair sum on Spin. */
export function returnForkSum(data: ForkDatum): FaithfulSpinCharacter {
  const logarithm = forkLogarithm(data);
  const frame = spinFrame(rootdatum('spin', 2 * logarithm.length), data.field, logarithm, -1);
  return forkSum(data, frame, true);
}

interface TorusFactor {
  readonly image: readonly number[];
  readonly centralizer: bigint;
  readonly trace: bigint;
  readonly other: bigint;
}

type ForkFactors = Pick<ForkDatum, 'partition' | 'r' | 'fork' | 'coveringSign'>;

function orthogonalTori(data: ForkFactors): TorusFactor[] {
  const { partition, r, fork } = data;
  // Class 1 meets the permutation parabolic of the selected spaces.
  // With this same index the split correction has positive sign, hence
  // the selected fork receives 2ν with multiplicity one.
  let degeneracy: 0 | 1 = 1;
  if (fork === -1) {
    degeneracy = 0;
  }
  const label: EvenSignedParameter = { partitions: [partition, partition], degeneracy };
  return evenSignedParameters(r).classes.map((type) => {
    let centralizer = signedCycleCentralizer(type.partitions);
    if (type.degeneracy === undefined) {
      centralizer /= 2n;
    }
    return {
      image: evenSignedWordImage(r, evenSignedClassWord(type)),
      centralizer,
      trace: evenSignedCharacterValue(label, type),
      other: evenSignedCharacterValue({ ...label, degeneracy: (1 - degeneracy) as 0 | 1 }, type),
    };
  });
}

interface FrameTerm {
  readonly image: number[];
  readonly order: bigint;
  readonly trace: bigint;
  readonly other: bigint;
}

// For exchange choose the identity on the first arrow. The product
// around the orbit then runs exactly once through W(D_r) classes.
/** Connected fork traces and actual ambient signed images before choosing any field. */
export function* forkFrames(data: ForkFactors): Generator<FrameTerm, void, undefined> {
  const { r } = data;
  const factors = orthogonalTori(data);
  for (const left of factors) {
    if (data.coveringSign === -1) {
      const image = [...Array.from({ length: r }, (_, i) => i + r + 1), ...left.image];
      yield { image, order: left.centralizer, trace: left.trace, other: left.other };
      continue;
    }
    for (const right of factors) {
      const image = [...left.image, ...right.image.map((x) => x + Math.sign(x) * r)];
      yield {
        image,
        order: left.centralizer * right.centralizer,
        trace: left.trace * right.trace,
        other: left.other * right.other,
      };
    }
  }
}

/** Uniform sum on D_r × D_r or its quadratic return, with the actual type A factor. */
export function forkSum(
  data: ForkDatum,
  frame: SpinFrame,
  onSpin: boolean = false,
): FaithfulSpinCharacter {
  let componentOrder = 2;
  if (onSpin) {
    componentOrder = 4;
  }
  return expandFork(
    data,
    frame,
    linearFactors(data, frame),
    halfSpinFrameIndex(data.quotient, data.addition),
    data.limit,
    componentOrder,
    onSpin,
  );
}

/** Single connected fork at the quadratic return with arbitrary unpaired
 * free labels. If negation preserves the sizes, its actual lift decides
 * whether it also reverses the two forks. It moves the decorated label. */
export function individualFork(
  frame: SpinFrame,
  partition: Partition,
  partitions: readonly Partition[],
  end: 0 | 1,
): FaithfulSpinCharacter {
  const r = 2 * partition.reduce((sum, d) => sum + d, 0);
  const linear = returnFactors(frame, partitions, 2 * r);
  const exchange = oriented(
    Array.from({ length: 2 * r }, (_, i) => 1 + ((i + r) % (2 * r))),
    end,
  );
  let negation = negatingComponent(frame, linear, exchange);
  let reverse = false;
  if (!negation) {
    exchange[0] *= -1;
    exchange[r] *= -1;
    negation = negatingComponent(frame, linear, exchange);
    reverse = negation !== undefined;
  }
  const data = { r, partition, coveringSign: -1 as const, fork: 1 as const };
  return expandFork(
    data,
    frame,
    linear,
    end,
    100000,
    1 + Number(negation !== undefined),
    reverse,
    negation,
  );
}

function expandFork(
  data: ForkFactors,
  frame: SpinFrame,
  linear: ReturnType<typeof linearFactors>,
  end: 0 | 1,
  limit: number,
  componentOrder: number,
  reverse: boolean,
  negation?: readonly number[],
): FaithfulSpinCharacter {
  const tori: SpinTorusData[] = [];
  for (const term of forkFrames(data)) {
    const { image } = term;
    visitReturnTori(
      linear,
      image,
      (order, character, other) => {
        if (tori.length >= limit) {
          throw new RangeError('Fork torus expansion exceeds maximumTerms');
        }
        const multiplicities = [term.trace * character];
        if (reverse) {
          multiplicities.push(term.other * other);
        } else if (negation) {
          multiplicities.push(term.trace * other);
        }
        tori.push({
          word: orthogonalImageWord(frame, frame.rootOrder, oriented([...image], end)),
          normalizerOrder: term.order * order,
          multiplicities,
        });
      },
      negation,
    );
  }
  // The two c factors have even total split rank, also after exchange.
  const rankSign = orthogonalInductionSign(frame, linear);
  return spinExpansion(frame, { componentOrder, rankSign, tori });
}
