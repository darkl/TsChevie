import type { CyclotomicNumber } from '../../../../algebra/CyclotomicNumber.js';
import type { Sign } from '../signed/SignedSpinTypes.js';
import type { SpinVolumeActions } from './ReturnAction.js';

/** Central translations of Spin. V₁=zV₀ and V₀²=z^n in dimension 2n. */
export type SpinCentralElement = '1' | 'z' | 'V0' | 'V1';

/** A singleton extends twice. A two-member diagonal orbit induces once.
 * Indices are zero-based in the ordered Spin packet. */
export type HalfSpinOrbit = readonly [number] | readonly [number, number];

/** The lattice and killed element of one half-spin quotient. */
export interface HalfSpinKernel {
  /** Weight lattice index η in X_η, as in halfSpinCharacter. */
  readonly quotient: 0 | 1;
  /** Index ρ of the killed element V_ρ=h+ρe₁, independent of the class lifting bit. */
  readonly volumeIndex: 0 | 1;
}

/** A half-spin kernel acting trivially on the entire packet. */
export interface EligibleHalfSpinKernel extends HalfSpinKernel {
  /** Present when the signed packet fixes the permutation of individual members. */
  readonly orbits?: readonly HalfSpinOrbit[];
}

/** Look up the lattice index η even if only one of the two kernels is eligible. */
export function halfSpinKernel<K extends HalfSpinKernel>(
  data: { readonly halfSpin: readonly K[] },
  quotient: 0 | 1,
): K | undefined {
  return data.halfSpin.find((k) => k.quotient === quotient);
}

/** Central character of each Spin constituent of the given spectrum.
 * Every kernel test concerns the finite Spin image. A stable member
 * still needs an extension label on the other rational half-spin coset. */
export interface SpinCentralCharacter {
  /** Value on the kernel of the vector projection. */
  readonly coveringSign: Sign;
  /** Whether the row descends through Ω to its finite projective image. */
  readonly projectiveOmega: boolean;
  /** Values at V₀,V₁ in that order, present precisely when −I lies in Ω. */
  readonly volumes?: readonly [CyclotomicNumber, CyclotomicNumber];
  /** On a marked unequal nonsquare return, the two diagonal permutations
   * indexed by the cocycle V₀ or V₁, including in odd rank. */
  readonly volumeActions?: SpinVolumeActions;
  /** All eligible half-spin kernels in increasing weight lattice order. */
  readonly halfSpin: readonly EligibleHalfSpinKernel[];
}

/** Frobenius translates h by z to the power n(q−1)/2 plus the twist bit.
 * Type B has only the vector kernel. */
export function rationalVolumes(
  dimension: number,
  form: 'split' | 'nonsplit',
  residue: number,
): boolean {
  const exponent = (dimension / 2) * ((residue - 1) / 2) + Number(form === 'nonsplit');
  return dimension % 2 === 0 && exponent % 2 === 0;
}

/** Pair h+ρe₁ with h+ηe₁. Annihilation means ρ+η+n/2 is even.
 * The same involution converts either index to the other. */
export function dualVolumeIndex(dimension: number, index: 0 | 1): 0 | 1 {
  return ((index + dimension / 4) % 2) as 0 | 1;
}

/** The two algebraic half-spin quotients of split even rank n≥4.
 * Call only in a branch where both volumes are rational. */
export function volumeKernels(dimension: number): readonly HalfSpinKernel[] {
  if (dimension < 8 || dimension % 4 !== 0) {
    return [];
  }
  return ([0, 1] as const).map((quotient) => ({
    quotient,
    volumeIndex: dualVolumeIndex(dimension, quotient),
  }));
}

/** A result for each finite image, with the two half-spin entries in lattice order. */
export interface SpinImages<T> {
  readonly spin: T;
  readonly omega: T;
  readonly projectiveOmega: T;
  readonly halfSpin: readonly (HalfSpinKernel & T)[];
}

interface Kernel {
  readonly kernel: readonly SpinCentralElement[];
}

/** The same subgroups control image orders, central fusion and character descent. */
export interface SpinKernels extends SpinImages<Kernel> {
  readonly volumes: boolean;
}

/** List the rational kernels in lattice order, including the cyclic order-four centre. */
export function spinKernels(
  { dimension, form }: { readonly dimension: number; readonly form: 'split' | 'nonsplit' },
  residue: number,
): SpinKernels {
  const volumes = rationalVolumes(dimension, form, residue);
  const centre: SpinCentralElement[] = ['1', 'z'];
  const halfSpin: (HalfSpinKernel & Kernel)[] = [];
  if (volumes) {
    const names = ['V0', 'V1'] as const;
    centre.push(...names);
    for (const label of volumeKernels(dimension)) {
      halfSpin.push({ ...label, kernel: ['1', names[label.volumeIndex]] });
    }
  }
  return {
    volumes,
    spin: { kernel: ['1'] },
    omega: { kernel: ['1', 'z'] },
    projectiveOmega: { kernel: centre },
    halfSpin,
  };
}

/** Test the centre on the actual lift V₀. The second lift is zV₀ and
 * z has character coveringSign, including when V₀ has order four. */
export function spinCentre(
  dimension: number,
  coveringSign: Sign,
  first?: CyclotomicNumber,
  action?: (index: 0 | 1) => readonly HalfSpinOrbit[],
): SpinCentralCharacter {
  if (first === undefined) {
    return Object.freeze({
      coveringSign,
      projectiveOmega: coveringSign === 1,
      halfSpin: Object.freeze([]),
    });
  }
  const volumes = Object.freeze([first, first.mul(coveringSign)] as const);
  const projectiveOmega = coveringSign === 1 && first.equals(1);
  const halfSpin: EligibleHalfSpinKernel[] = [];
  for (const kernel of volumeKernels(dimension)) {
    if (!volumes[kernel.volumeIndex].equals(1)) {
      continue;
    }
    if (action === undefined) {
      halfSpin.push(Object.freeze(kernel));
    } else {
      halfSpin.push(Object.freeze({ ...kernel, orbits: action(kernel.volumeIndex) }));
    }
  }
  return Object.freeze({
    coveringSign,
    projectiveOmega,
    volumes,
    halfSpin: Object.freeze(halfSpin),
  });
}
