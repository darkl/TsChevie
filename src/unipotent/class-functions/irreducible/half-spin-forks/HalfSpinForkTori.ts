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
import { quotientDatum } from '../half-spin/HalfSpinCharacter.js';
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
  readonly r: number;
  readonly partition: Partition;
  readonly lambda: Partition;
  readonly a: number;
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

/** Check the matching exchange, including x inversion, on the actual quotient lattice. */
export function forkFrame(data: ForkDatum): { frame: SpinFrame; logarithm: readonly Rational[] } {
  const { field, r, a, dualLift, quotient } = data;
  const n = 2 * r + a;
  const logarithm: Rational[] = [];
  const exchange: number[] = [];
  for (let i = 0; i < r; i++) {
    logarithm.push(new Rational(0));
    exchange.push(i + r + 1);
  }
  for (let i = 0; i < r; i++) {
    logarithm.push(new Rational(1, 2));
    exchange.push(i + 1);
  }
  for (let i = 0; i < a; i++) {
    logarithm.push(new Rational(1, 4));
    exchange.push(-(2 * r + i + 1));
  }
  if (dualLift === -1) {
    logarithm[0] = logarithm[0].add(1);
  }
  const frame = spinFrame(quotientDatum(2 * n, quotient), field, logarithm, 1);
  if (!preservesLift(frame, oriented(exchange, quotient), 1n)) {
    throw new Error('The matching exchange must preserve the quotient lift');
  }
  return { frame, logarithm: Object.freeze(logarithm) };
}

interface TorusFactor {
  readonly image: readonly number[];
  readonly centralizer: bigint;
  readonly trace: bigint;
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
    };
  });
}

/** Connected D_r × D_r × A torus sum for a single simultaneous choice of forks. */
export function forkSum(data: ForkDatum, frame: SpinFrame): FaithfulSpinCharacter {
  const { r, a, lambda, minus, quotient, limit } = data;
  const factors = orthogonalTori(data);
  const tori: SpinTorusData[] = [];
  const slots = [Array.from({ length: a }, (_, i) => 2 * r + i + 1)];
  const last = { slots, partition: lambda, sign: minus };
  for (const cycle of integerPartitions(a)) {
    const character = spinReturnMultiplicity(minus, cycle, lambda);
    const order = partitionCentralizer(cycle);
    for (const left of factors) {
      for (const right of factors) {
        if (tori.length >= limit) {
          throw new RangeError('Half-spin fork torus expansion exceeds maximumTerms');
        }
        const image = [...left.image, ...right.image.map((x) => x + Math.sign(x) * r)];
        returnImage(image, last, cycle);
        tori.push({
          word: orthogonalImageWord(frame, frame.rootOrder, oriented(image, quotient)),
          normalizerOrder: left.centralizer * right.centralizer * order,
          multiplicities: [left.trace * right.trace * character],
        });
      }
    }
  }
  // The two split D factors have even combined rank. Only the
  // multiplicity space at x can change the split-rank sign.
  const rankSign = orthogonalInductionSign(frame, [last]);
  return spinExpansion(frame, { componentOrder: 2, rankSign, tori });
}
