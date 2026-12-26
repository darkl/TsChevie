import { CyclotomicNumber } from '../../../../algebra/CyclotomicNumber.js';
import type { OrthogonalJordanCharacter } from '../orthogonal/OrthogonalCharacterTypes.js';
import { orthogonalScalarDescent } from '../orthogonal-variants/OrthogonalSimilitudeSource.js';
import { spinPartitionSize } from '../signed/SignedSpinDomain.js';
import type { Sign } from '../signed/SignedSpinTypes.js';
import type { SpinFieldResidue } from '../spin-packets/PacketShape.js';
import {
  rationalVolumes,
  spinCentre,
  volumeKernels,
  type HalfSpinKernel,
  type HalfSpinOrbit,
  type SpinCentralCharacter,
} from './SpinCentre.js';

/** The phase i^(offset+Σ weights[j] k[j]) in the character coordinate order.
 * As an eligibility condition the exponent must vanish modulo four. */
export interface SpinVolumeCongruence {
  readonly modulus: 4;
  readonly offset: number;
  readonly weights: readonly number[];
}

/** Triviality test for one specified volume kernel on this field branch. */
export interface HalfSpinKernelCondition extends HalfSpinKernel {
  readonly eligible: boolean | SpinVolumeCongruence;
}

/** Central tests on the existing dual-orbit domain, before choosing an odd field. */
export interface SpinCentralCondition {
  /** Value of q modulo eight. */
  readonly residue: SpinFieldResidue;
  /** Exponent in quarters at the first volume, when rational. */
  readonly volume?: SpinVolumeCongruence;
  /** True, false, or the remaining congruence for finite PΩ. */
  readonly projectiveOmega: boolean | SpinVolumeCongruence;
  /** Tests in increasing η order on split type D of even rank at least four. */
  readonly halfSpin: readonly HalfSpinKernelCondition[];
}

type Form = 'split' | 'nonsplit';
const residues = [1, 3, 5, 7] as const;

function quarters(x: number): number {
  return ((x % 4) + 4) % 4;
}

function condition(
  volume: SpinVolumeCongruence,
  translate: number,
): boolean | SpinVolumeCongruence {
  const offset = quarters(volume.offset + translate);
  if (volume.weights.every((w) => w === 0)) {
    return offset === 0;
  }
  if (offset === volume.offset) {
    return volume;
  }
  return Object.freeze({ ...volume, offset });
}

/** Normalize a quarter-turn in a chosen spectral chart, and test all
 * rational central kernels using the same indexing as the Spin evaluator. */
export function centralCondition(
  dimension: number,
  sign: Sign,
  residue: SpinFieldResidue,
  phase?: Omit<SpinVolumeCongruence, 'modulus'>,
): SpinCentralCondition {
  if (phase === undefined) {
    return Object.freeze({ residue, projectiveOmega: sign === 1, halfSpin: Object.freeze([]) });
  }
  const { offset, weights } = phase;
  const volume = Object.freeze({
    modulus: 4 as const,
    offset: quarters(offset),
    weights: Object.freeze(weights.map(quarters)),
  });
  const halfSpin = volumeKernels(dimension).map((kernel) =>
    Object.freeze({ ...kernel, eligible: condition(volume, (1 - sign) * kernel.volumeIndex) }),
  );
  return Object.freeze({
    residue,
    volume,
    projectiveOmega: sign === 1 && condition(volume, 0),
    halfSpin: Object.freeze(halfSpin),
  });
}

function branches(
  dimension: number,
  form: Form,
  sign: Sign,
  phase: (residue: SpinFieldResidue) => Omit<SpinVolumeCongruence, 'modulus'>,
): readonly SpinCentralCondition[] {
  return Object.freeze(
    residues.map((residue): SpinCentralCondition => {
      if (!rationalVolumes(dimension, form, residue)) {
        return centralCondition(dimension, sign, residue);
      }
      return centralCondition(dimension, sign, residue, phase(residue));
    }),
  );
}

/** Restrict the scalar central-product condition to the SO factor.
 * The Clifford norm twist is trivial on both Spin lifts of −I. */
export function vectorCentralConditions(
  dimension: number,
  form: Form,
  row: OrthogonalJordanCharacter,
  twist: boolean,
): readonly SpinCentralCondition[] {
  const test = orthogonalScalarDescent(row, Math.floor(dimension / 2), form);
  const weights = test.weights.slice(0, -1).map((w) => 2 * w);
  if (twist) {
    weights.push(0);
  }
  return branches(dimension, form, 1, (residue) => ({
    weights,
    offset: 2 * Number((test.offset?.evaluate(residue).toBigInt() ?? 0n) % 2n),
  }));
}

interface Return {
  readonly degree: number;
  readonly partition: readonly number[];
  readonly sign: Sign;
}

/** Pair the faithful lift with V₀ on singleton cycles. The quadratic
 * factor contributes mr(q−1) quarters. A GL/U primary contributes
 * |λ|·(2εk + (1−ε−d)m). Reversing a frame adds the vector kernel sign. */
export function faithfulCentralConditions(
  dimension: number,
  form: Form,
  rank: number,
  orientation: Sign,
  factors: readonly Return[],
  twist: boolean,
): readonly SpinCentralCondition[] {
  let adjustment = 0;
  const free = factors.map(({ degree, sign, partition }) => {
    const size = spinPartitionSize(partition);
    adjustment += (1 - sign - degree) * size;
    return 2 * size * sign;
  });
  return branches(dimension, form, -1, (residue) => {
    let m = quarters(rank * (residue - 1) + adjustment);
    let offset = 1 - orientation;
    // The multiplier coordinate is odd. Its actual residue modulo four
    // still matters in the cyclic centre of odd D rank.
    if (m % 2 === 0) {
      offset += m;
      m = 0;
    }
    const weights = [...free, m];
    if (twist) {
      weights.push(0);
    }
    return { weights, offset };
  });
}

/** Evaluate a central test on integer determinant residues, in quarters. */
export function volumeExponent(volume: SpinVolumeCongruence, exponents: readonly bigint[]): number {
  let power = BigInt(volume.offset);
  for (const [index, weight] of volume.weights.entries()) {
    power += BigInt(weight) * exponents[index];
  }
  return quarters(Number(power % 4n));
}

/** Resolve the central character after normalization of the dual residues. */
export function resolveCentre(
  dimension: number,
  sign: Sign,
  conditions: readonly SpinCentralCondition[],
  q: bigint,
  exponents: readonly bigint[],
  action?: (index: 0 | 1) => readonly HalfSpinOrbit[],
): SpinCentralCharacter {
  const branch = conditions.find((c) => BigInt(c.residue) === q % 8n);
  if (branch === undefined) {
    throw new RangeError('A Spin central character requires an odd field');
  }
  const { volume } = branch;
  if (volume === undefined) {
    return spinCentre(dimension, sign);
  }
  const power = volumeExponent(volume, exponents);
  return spinCentre(dimension, sign, CyclotomicNumber.rootOfUnity(4, power), action);
}
