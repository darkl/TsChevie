import { Rational } from '../../../../algebra/Rational.js';
import { finiteField, type FiniteField } from '../../../FiniteField.js';
import {
  enumerationBudget,
  moduloOne,
} from '../../../../rootdata/semisimple/geometric/TorsionCoordinates.js';
import { orthogonalInductionSign } from '../orthogonal/OrthogonalCharacterTori.js';
import { checkedSign, spinPartition, spinPartitionSize } from '../signed/SignedSpinDomain.js';
import type { Sign } from '../signed/SignedSpinTypes.js';
import type { PairedSpinBlock, PairedSpinParameter } from './PairedSpinTypes.js';

const half = new Rational(1, 2);

type Pair = Pick<PairedSpinBlock, 'degree' | 'phase' | 'sign' | 'partition'>;
type Slot = Pick<Pair, 'phase' | 'partition'>;
/** Self-opposite type A slot, optionally accompanied by the pair of fixed factors. */
export type PairedSlot = Slot & { readonly fixedRank?: number };
type Input = Omit<PairedSpinParameter, 'blocks'> & { readonly blocks: readonly Pair[] };

interface Orbit extends Pair {
  readonly size: number;
  readonly exchanged: boolean;
}

/** The common ordered dual coordinates for Theorems 18.2, 19.1 and 20.1. */
export interface PairedSpectrum {
  readonly field: FiniteField;
  readonly dimension: number;
  readonly end: Sign;
  readonly coveringSign: Sign;
  readonly scalarExponent: bigint;
  readonly multiplier: Rational;
  readonly maximumTerms: number;
  readonly logarithm: readonly Rational[];
  readonly partitions: readonly (readonly number[])[];
  readonly returns: readonly Orbit[];
  /** Connected type A factors in order of first occurrence, with their actual return degrees. */
  readonly freeFactors: readonly Pair[];
  /** Determinant of the change from paired coordinates to the full rational type A list. */
  readonly ordinaryFrame: Sign;
  /** Rank sign ε_G ε_C for the fixed Weyl average and the ordinary induction. */
  readonly inductionSign: Sign;
  /** Sum of the two normalized logarithms on a distinguished two-space. */
  readonly exceptionalPhase: Rational;
}

/** Canonical side of x² = −μ before any end-node reversal. */
export function oppositeSlot(multiplier: Rational, partition: readonly number[]): Slot {
  return { phase: multiplier.div(2).add(new Rational(1, 4)), partition };
}

/** Vector dimension of the free four-sets, the self-opposite pair and the two fixed factors. */
export function pairedDimension(
  blocks: readonly Pick<Pair, 'degree' | 'partition'>[],
  exceptionalSize: number = 0,
  fixedRank: number = 0,
  odd: boolean = false,
): number {
  let rank = fixedRank;
  for (const block of blocks) {
    rank += block.degree * spinPartitionSize(block.partition);
  }
  return 4 * rank + 2 * exceptionalSize + Number(odd);
}

/** One four-set, with both negation and the multiplier reciprocal in turns. */
export function dualFourSet(x: Rational, multiplier: Rational): readonly Rational[] {
  const opposite = moduloOne(multiplier.sub(x));
  return [x, moduloOne(x.add(half)), opposite, moduloOne(opposite.add(half))];
}

/** Resolve one marked start on a four-set, including a possible negative return. */
export function fourSetPhase(
  k: bigint,
  modulus: bigint,
  multiplier: Rational,
  sign: Sign,
  exchanged: boolean,
): Rational {
  let numerator = new Rational(k);
  if (exchanged) {
    numerator = numerator.add(half);
  }
  if (sign === -1) {
    numerator = numerator.add(multiplier);
  }
  return numerator.div(modulus);
}

function freeOrbit(x: Rational, multiplier: Rational, seen: Set<string>): void {
  const quartet = dualFourSet(x, multiplier);
  if (new Set(quartet.map(String)).size !== 4) {
    throw new RangeError('The free paired spectrum excludes x² = ±μ');
  }
  for (const value of quartet) {
    if (seen.has(String(value))) {
      throw new RangeError('Each disjoint four-set orbit must have its exact degree');
    }
    seen.add(String(value));
  }
}

/** Keep each pair orbit in first occurrence order on the actual Spin character lattice. */
export function pairedSpectrum(
  q: number | bigint,
  label: Input,
  exceptional?: PairedSlot | { readonly symplecticRank: number },
): PairedSpectrum {
  const field = finiteField(q, 0);
  const { dimension } = label;
  const combined =
    exceptional !== undefined && 'fixedRank' in exceptional && exceptional.fixedRank !== undefined;
  if (
    field.characteristic === 2 ||
    !Number.isSafeInteger(dimension) ||
    dimension < 3 ||
    (!combined && dimension % 2 === 0 && dimension % 4 !== 0)
  ) {
    throw new RangeError('Exchanged pairs require an odd field and even rank in type D');
  }
  const symplectic = exceptional !== undefined && 'symplecticRank' in exceptional;
  if (symplectic && dimension % 4 !== 1) {
    throw new RangeError('A quadratic symplectic return requires dimension 4m+1');
  }
  if (exceptional === undefined && dimension % 4 === 3) {
    throw new RangeError('Free pairs require an odd field and dimension 4m or 4m+1');
  }
  let end: Sign = 1;
  if (combined && (label.form !== undefined || label.end !== undefined)) {
    throw new RangeError('The mixed label determines the ambient form and component');
  }
  if (!combined && dimension % 4 === 0) {
    if (label.form !== 'split') {
      throw new RangeError('Paired slots give the split even form');
    }
    end = checkedSign(label.end, 'Selected end node');
  } else if (label.form !== undefined || label.end !== undefined) {
    throw new RangeError('Only even dimension has a Witt form and end node');
  }
  const multiplier = moduloOne(label.multiplier);
  const exponent = multiplier.mul(field.q - 1n);
  if (exponent.denominator !== 1n) {
    throw new RangeError('The multiplier must be rational over the ground field');
  }
  const scalarExponent = exponent.numerator;
  let coveringSign: Sign = 1;
  if (scalarExponent % 2n !== 0n) {
    coveringSign = -1;
  }
  const maximumTerms = enumerationBudget(label.maximumTerms ?? 100_000, 'maximumTerms');
  const seen = new Set<string>();
  const logarithm: Rational[] = [];
  function addPair(y: Rational, size: number): void {
    for (const value of [y, moduloOne(y.add(half))]) {
      for (let k = 0; k < size; k++) {
        logarithm.push(value);
      }
    }
  }
  const partitions: (readonly number[])[] = [];
  const returns: Orbit[] = [];
  let ordinaryFrame: Sign = 1;
  const freeFactors: Pair[] = [];
  const factors: Pick<Pair, 'sign' | 'partition'>[] = [];
  let relativeRank = Math.floor(dimension / 2);
  let exceptionalPhase = new Rational(0);
  if (symplectic) {
    if (coveringSign !== -1) {
      throw new RangeError('The two symplectic spaces require a nonsquare multiplier');
    }
    const rank = exceptional.symplecticRank;
    if (rank < 1 || 4 * rank >= dimension) {
      throw new RangeError('The positive rank of the symplectic return must fit the dimension');
    }
    // In coordinates divided by √μ the two matched spaces have
    // eigenvalues 1 and −1. Sp(2r,q²) contributes split rank r once.
    relativeRank -= rank;
    exceptionalPhase = half;
    addPair(new Rational(0), rank);
  } else if (exceptional !== undefined) {
    const phase = moduloOne(exceptional.phase);
    const partition = Object.freeze([...exceptional.partition]);
    let multiplicity = 0;
    if (!combined || partition.length > 0) {
      multiplicity = spinPartition(partition).size;
    }
    if (2 * multiplicity > dimension || !moduloOne(phase.mul(2).sub(multiplier)).equals(half)) {
      throw new RangeError('The self-opposite slot must fit the dimension and satisfy x² = −μ');
    }
    let exceptionalReturn: Sign = 1;
    if (!moduloOne(phase.mul(field.q)).equals(phase)) {
      exceptionalReturn = -1;
    }
    const y = moduloOne(phase.sub(multiplier.div(2)));
    logarithm.push(...Array<Rational>(multiplicity).fill(y));
    if (combined) {
      const fixedRank = exceptional.fixedRank;
      if (coveringSign === -1) {
        relativeRank -= fixedRank;
      }
      addPair(new Rational(0), fixedRank);
      // The two-slot ordinary sum inserts this orbit once, along
      // with the other connected type A factors.
      if (multiplicity > 0) {
        freeFactors.push({ degree: 1, sign: exceptionalReturn, phase, partition });
      }
    } else {
      partitions.push(partition);
      factors.push({ sign: exceptionalReturn, partition });
    }
  }

  for (const block of label.blocks) {
    const { degree, sign } = block;
    checkedSign(sign, 'Return sign');
    const { partition, size: d } = spinPartition(block.partition);
    if (!Number.isSafeInteger(degree) || degree < 1 || 4 * degree * d > dimension) {
      throw new RangeError(
        'Use a positive orbit degree and a descending partition fitting the space',
      );
    }
    const x = moduloOne(block.phase);
    let current = x;
    for (let j = 0; j < degree; j++) {
      freeOrbit(current, multiplier, seen);
      addPair(moduloOne(current.sub(multiplier.div(2))), d);
      current = moduloOne(current.mul(field.q));
    }
    let returned = x;
    if (block.sign === -1) {
      returned = moduloOne(multiplier.sub(x));
    }
    const exchanged = current.equals(moduloOne(returned.add(half)));
    if (!exchanged && !current.equals(returned)) {
      throw new RangeError('The supplied four-set return has the wrong sign or degree');
    }
    returns.push({ degree, sign, partition, phase: x, size: d, exchanged });
    if (exchanged) {
      // A unitary exchange returns to μ/(−x). Straightening its
      // second half inverts degree·d coordinates in the paired frame.
      if (sign === -1 && (degree * d) % 2 !== 0) {
        ordinaryFrame = -ordinaryFrame as Sign;
      }
      freeFactors.push({ degree: 2 * degree, sign: 1, partition, phase: x });
    } else {
      for (const phase of [x, moduloOne(x.add(half))]) {
        freeFactors.push({ degree, sign, partition, phase });
      }
    }
  }
  for (const factor of freeFactors) {
    factors.push(factor);
    partitions.push(factor.partition);
  }
  if (logarithm.length !== Math.floor(dimension / 2)) {
    throw new RangeError('The paired orbits must fill the vector spectrum');
  }
  if (end === -1) {
    logarithm[0] = logarithm[0].neg();
  }
  return {
    field,
    dimension,
    end,
    multiplier,
    coveringSign,
    scalarExponent,
    maximumTerms,
    logarithm,
    partitions,
    returns,
    freeFactors,
    ordinaryFrame,
    exceptionalPhase,
    inductionSign: orthogonalInductionSign({ rank: relativeRank, form: 'split' }, factors),
  };
}
