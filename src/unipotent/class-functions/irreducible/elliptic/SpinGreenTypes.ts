import type {
  CyclotomicHalfInput,
  CyclotomicHalfPolynomial,
} from '../../../../algebra/CyclotomicHalfPolynomial.js';
import type {
  CyclotomicNumber,
  CyclotomicNumberInput,
} from '../../../../algebra/CyclotomicNumber.js';
import type { Bipartition } from '../../../classical/characters/ClassicalSymbols.js';
import type { Sign, SignedSpinColumn, SignedSpinFixed } from '../signed/SignedSpinTypes.js';

/** A rational two-chain flag and its regular last quotient in Cayley coordinates. */
export interface SpinGreenFlag {
  /** Ordered frames (Lw,w), indexed in the single local primary. */
  readonly columns: readonly SignedSpinColumn[];
  /** The remaining three- or six-space with its primitive determinant signs. */
  readonly residual: SignedSpinFixed;
}

interface TwoBlockMarks {
  /** Spinor sign of the conjugator carrying the marked input representative to the actual point. */
  readonly spinor: Sign;
  /**
   * Spinor sign of a proper completion at the input representative. Use the reference
   * SL₂ transvection or the exterior-square representative of cut 0 or 1 in the quotient.
   * Include the residual change of basis here, before applying the input spinor.
   */
  complete(flag: SpinGreenFlag): Sign;
}

interface LocalClass {
  /** Jordan partition on the full orthogonal return space, in decreasing order. */
  readonly partition: readonly number[];
  /** Determinants of B(v,L^(j−1)w)/2, one per distinct odd length j, longest first. */
  readonly signs: readonly Sign[];
  /** Budget for marked two-chain completions or distinct isotropic-line subproblems. */
  readonly maximumTerms?: number;
}

/** Marked Spin series with the specified residual group and a rational unipotent class. */
export type SpinGreenParameter = LocalClass &
  (
    | (TwoBlockMarks & { readonly residualDimension: 3 })
    | {
        readonly residualDimension: 4;
        readonly form: 'split' | 'nonsplit';
        /** Primitive length-three sign of the residual regular reference in the four-space. */
        readonly referenceSign: Sign;
      }
    | (TwoBlockMarks & {
        readonly residualDimension: 6;
        /** The order-four component is rational for split q ≡ 1 and nonsplit q ≡ 3 modulo four. */
        readonly form: 'split' | 'nonsplit';
        /** Generator of the residual centre acts by i^primitive in the chosen cut convention. */
        readonly primitive: Sign;
        /** Length-five primitive sign on the exterior square of the regular cut-zero point. */
        readonly cutZeroSign: Sign;
      })
  );

/** A marked induction B_h and its normalization at the regular class of Section 17.5. */
export interface SpinGreenValue {
  /** Geometric correction σ(h), including the actual reversal sign. */
  readonly correction: Sign;
  /** Sign (−1)^r for the rational rank of the group. */
  readonly groupRankSign: Sign;
  /** Sign (−1)^r for the rational rank of the connected centre of the twisted Levi. */
  readonly centreRankSign: Sign;
  /** B_h(u₀) = σ(h)Y(v_h), using the transported regular source. */
  readonly regularValue: CyclotomicNumber;
  /** B_h on the supplied class, including the regular mark and geometric correction. */
  readonly value: CyclotomicHalfPolynomial;
  /** B_h divided by its regular value before specialization. */
  readonly normalized: CyclotomicHalfPolynomial;
}

/** One rational class and the family of twists of its marked local Green function. */
export interface SpinLocalGreen {
  /** Return field size. Polynomial powers are in this field size. */
  readonly fieldSize: bigint;
  /** Dimension of the full orthogonal return space. */
  readonly dimension: number;
  /** Dimension left after removing the hyperbolic pairs of blocks. */
  readonly residualDimension: 3 | 4 | 6;
  /** Number of GL₂ blocks, or GL₁ blocks for the residual four-space. */
  readonly relativeRank: number;
  /** Split flag induction B₁ with the chosen residual reference. */
  readonly untwisted: CyclotomicHalfPolynomial;
  /**
   * Evaluate on positive and negative cycle partitions of the relative signed permutation.
   * The optional power is the transported regular cocycle in the component centre,
   * modulo two or, for residual dimension six, modulo four. The default is zero.
   * @throws RangeError for an incompatible cycle type or a noncanonical power.
   */
  twist(cycles: Bipartition, transportPower?: number): SpinGreenValue;
}

/** One distinct central torus point in (17.2), retaining the combined transported mark. */
export interface SpinGreenPoint {
  /** Character of the original torus on this point. */
  readonly theta: CyclotomicNumberInput;
  /** Value of the transported Y on the tuple of the chosen local regular references. */
  readonly transport: CyclotomicNumberInput;
  /**
   * Local inductions with source one at each chosen Levi reference.
   * Use twist(...).value to retain σ(h) and express all powers in the common base field size.
   */
  readonly factors: readonly CyclotomicHalfInput[];
}

/** Additional data for one nonidentity term in the component average of Theorem 17.4. */
export interface SpinGreenTermInput {
  /** The pinned product c_a of simple-root Gauss sums in (17.1), including trivial factors. */
  readonly gaussProduct: CyclotomicHalfInput;
  /** Rational rank sign ε_C of the connected dual centralizer. */
  readonly centralizerRankSign: Sign;
  /** Distinct torus intersections at a mixed class. Omit to use the ambient unipotent value. */
  readonly points?: readonly SpinGreenPoint[];
}

/** Coefficients before multiplying by ξ(a) and averaging over Wᵃ and A. */
export interface SpinGreenTerm {
  /** Sum K over distinct central points, including θ and the transported regular trace. */
  readonly localSum: CyclotomicHalfPolynomial;
  /** P = ε_G c_a K / K(u_*). */
  readonly normalized: CyclotomicHalfPolynomial;
  /** Semisimple coefficient ε_G ε_C P. */
  readonly semisimple: CyclotomicHalfPolynomial;
  /** Regular coefficient ε_G ε_Z(L)° P. */
  readonly regular: CyclotomicHalfPolynomial;
}
