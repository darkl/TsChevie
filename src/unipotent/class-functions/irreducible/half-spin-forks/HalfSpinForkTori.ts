import { rootdatum } from '../../../../rootdata/RootDatumConstructors.js';
import { Rational } from '../../../../algebra/Rational.js';
import {
  evenSignedParameters,
  type EvenSignedParameter,
} from '../../../classical/characters/ClassicalSymbols.js';
import { signedCycleCentralizer } from '../../../classical/characters/SignedCharacters.js';
import {
  integerPartitions,
  partitionCentralizer,
} from '../../../classical/characters/SymmetricCharacters.js';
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
import { preservesLift, returnImage, spinReturnMultiplicity } from '../spin/SpinPairCentralizer.js';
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
  /** First frame reversal, equal to the lattice index on the quotient. */
  readonly quotient: 0 | 1;
  readonly dualLift: Sign;
  readonly fork: Sign;
  readonly minus: Sign;
  readonly limit: number;
}

// The only frame reversal is on the first c=1 coordinate. It leaves
// the displayed logarithm unchanged and conjugates the exchange.
function oriented(image: number[], eta: 0 | 1): number[] {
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

function forkLogarithm({ r, a }: ForkDatum): Rational[] {
  return [
    ...Array<Rational>(r).fill(new Rational(0)),
    ...Array<Rational>(r).fill(new Rational(1, 2)),
    ...Array<Rational>(a).fill(new Rational(1, 4)),
  ];
}

function exchange({ r, a, quotient }: ForkDatum, sign: Sign): number[] {
  const image = [
    ...Array.from({ length: r }, (_, i) => i + r + 1),
    ...Array.from({ length: r }, (_, i) => i + 1),
    ...Array.from({ length: a }, (_, i) => sign * (2 * r + i + 1)),
  ];
  return oriented(image, quotient);
}

/** Check the matching exchange and the marked Frobenius in the actual quotient lattice. */
export function forkFrame(data: ForkDatum): { frame: SpinFrame; logarithm: readonly Rational[] } {
  const { field, quotient, dualLift, coveringSign, minus } = data;
  const result = halfSpinFrame(field, forkLogarithm(data), quotient, dualLift, coveringSign);
  if (!preservesLift(result.frame, exchange(data, -1), 1n)) {
    throw new Error('The matching exchange must preserve the quotient lift');
  }
  if (coveringSign === -1 && !preservesLift(result.frame, exchange(data, -minus as Sign), field)) {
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

function orthogonalTori(data: ForkDatum): TorusFactor[] {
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
function* frames(
  data: ForkDatum,
  factors: readonly TorusFactor[],
): Generator<FrameTerm, void, undefined> {
  const { r } = data;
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
  const { r, a, lambda, minus, quotient, limit, coveringSign } = data;
  const factors = orthogonalTori(data);
  const tori: SpinTorusData[] = [];
  const slots = [Array.from({ length: a }, (_, i) => 2 * r + i + 1)];
  const last = { slots, partition: lambda, sign: (minus * coveringSign) as Sign };
  for (const cycle of integerPartitions(a)) {
    const character = spinReturnMultiplicity(last.sign, cycle, lambda);
    const order = partitionCentralizer(cycle);
    for (const term of frames(data, factors)) {
      if (tori.length >= limit) {
        throw new RangeError('Fork torus expansion exceeds maximumTerms');
      }
      const { image } = term;
      returnImage(image, last, cycle);
      const multiplicities = [term.trace * character];
      if (onSpin) {
        multiplicities.push(term.other * character);
      }
      tori.push({
        word: orthogonalImageWord(frame, frame.rootOrder, oriented(image, quotient)),
        normalizerOrder: term.order * order,
        multiplicities,
      });
    }
  }
  // Both the split pair and the single quadratic return have
  // even split rank r or 2r. Only x can change the parity.
  const rankSign = orthogonalInductionSign(frame, [last]);
  let componentOrder = 2;
  if (onSpin) {
    componentOrder = 4;
  }
  return spinExpansion(frame, { componentOrder, rankSign, tori });
}
