import type { SpinTrace } from '../spin/SpinTrace.js';
import type { CyclotomicHalfPolynomial } from '../../../../algebra/CyclotomicHalfPolynomial.js';
import type { Rational } from '../../../../algebra/Rational.js';
import type {
  SignedSpinColumn,
  SignedSpinClass,
  SignedSpinProduct,
  Sign,
} from '../signed/SignedSpinTypes.js';
import type { FaithfulSpinCharacter } from '../spin/FaithfulSpinCharacter.js';

/** One orbit of four-sets {x,−x,μ/x,−μ/x} with a chosen side and common partition. */
export interface PairedSpinBlock {
  /** Orbit length of the four-set, giving the return field q^degree. */
  readonly degree: number;
  /** Return to the chosen side (+1) or its opposite (−1). */
  readonly sign: Sign;
  /** Phase in turns of x in the similitude lift, before removing the scalar extension. */
  readonly phase: Rational;
  readonly partition: readonly number[];
  /** Scalar-extension phase a. Use (Q−1)a=0 or (Q+1)a=μ in turns.
   * Defaults to zero for GL and μ/(Q+1) for GU. */
  readonly extension?: Rational;
  /** Absolute-trace additive scale of this GL or GU return. */
  readonly additiveCharacterSquareClass?: Sign;
}

/** A decorated dual lift in the free paired domain of Theorem 18.2. */
export interface PairedSpinParameter {
  readonly dimension: number;
  /** Required in even dimension. Free pairs force the split form. */
  readonly form?: 'split' | 'nonsplit';
  /** +1 for the ordered selected spaces, −1 for their image under one fork interchange. */
  readonly end?: Sign;
  /** Phase in turns of the rational multiplier μ. */
  readonly multiplier: Rational;
  readonly blocks: readonly PairedSpinBlock[];
  /** Budget for orbit assignments, frame completions and local expansions. */
  readonly maximumTerms?: number;
}

/** One primary in a semisimple Levi representative on the possible signed support. */
export interface PairedSpinPrimary {
  /** Block of the Levi and primary of the target, indexed from zero. */
  readonly block: number;
  readonly primary: number;
  /** A single phase and its period under signed Frobenius over the Levi return field. */
  readonly phase: Rational;
  readonly degree: number;
  /** Half the multiplicity on that phase. An odd multiplicity forces zero. */
  readonly size: number;
}

/** The framed tuple used to evaluate the full GL or GU involution in Proposition 18.3. */
export interface PairedSpinCut<Start = PairedSpinPrimary> {
  readonly block: number;
  readonly primaries: readonly Start[];
  /** Actual even Jordan lengths, one partition for each primary in this block. */
  readonly partitions: readonly (readonly number[])[];
}

/** One transported two-block source, including its actual return permutations. */
export interface PairedSpinSource<Start = PairedSpinPrimary> {
  readonly primaries: readonly Start[];
  /** One cycle partition per primary, including the unitary reversal. */
  readonly cycles: readonly (readonly number[])[];
  /** The second Levi lift, conjugate by a reversal on each fixed eigenspace. */
  readonly opposite: boolean;
}

/** Transport of the regular trace and embedded end nodes to the target centralizer. */
export interface PairedSpinTransport {
  /** Source trace on the image of the selected tuple of local regular references. */
  readonly sign: Sign;
  /** Required on a nonempty even-dimensional positive or negative fixed space. */
  readonly positiveFamily?: Sign;
  readonly negativeFamily?: Sign;
}

/** Rational two-chain flag on a single fixed eigenspace, at its reference point. */
export interface PairedSpinFlag {
  readonly primary: number;
  readonly columns: readonly SignedSpinColumn[];
}

/** A marked class with the three independent choices entering the local Green transform. */
export interface PairedSpinClass
  extends Pick<SignedSpinClass, 'primary' | 'orientation' | 'spinor'> {
  /** Central sign relative to the doubled determinant lift in the selected vector frame. */
  readonly lift: Sign;
  /** Full determinant or Hermitian cut sign on local determinant-mark-one representatives. */
  cut(tuple: PairedSpinCut): Sign;
  /** Transport the same two-block source from the Levi centralizer to the target. */
  transport(source: PairedSpinSource): PairedSpinTransport;
  /** Spinor sign of the completed rational flag and, in even dimension, its maximal family. */
  complete(flag: PairedSpinFlag): { readonly spinor: Sign; readonly family?: Sign };
}

/** One nonzero source coefficient and its transported local value, before summing. */
export interface PairedSpinTerm extends PairedSpinSource {
  /** Source coefficient with the scalar character, rank and covering signs. */
  readonly coefficient: CyclotomicHalfPolynomial;
  /** Product of the transported local Green values in this frame. */
  readonly local: CyclotomicHalfPolynomial;
  /** Product of the source coefficient and the local value. */
  readonly contribution: CyclotomicHalfPolynomial;
}

/** The two ordered Clifford combinations of Theorem 18.2, with individual local terms. */
export interface PairedSpinTrace extends SpinTrace<PairedSpinTerm> {}

/** The free paired spectrum with its actual scalar extension and involution order. */
export interface PairedSpinCharacter {
  /** Odd prime power determining Frobenius on the paired spectrum. */
  readonly fieldSize: bigint;
  /** Dimension of the ambient orthogonal space. */
  readonly dimension: number;
  /** Character of the kernel of Spin → Ω on either constituent. */
  readonly coveringSign: Sign;
  /** Ordinary sum, evaluated lazily on the Spin character lattice, also for central sign +1. */
  readonly ordinary: FaithfulSpinCharacter;
  /**
   * Evaluate on a marked Spin point, keeping q symbolic. The cut, transport and
   * completion callbacks use the chosen reference frame. The trace applies the
   * supplied spinor and lift signs to the result.
   * @throws RangeError for an incompatible class, missing marks or an exceeded term budget.
   */
  trace(point: PairedSpinClass): PairedSpinTrace;
  /** Use parabolic evaluation for a single split ground-field block, with the same ordering.
   * @throws RangeError if the specified Levi is outside that domain. */
  parabolic(): SignedSpinProduct;
}
