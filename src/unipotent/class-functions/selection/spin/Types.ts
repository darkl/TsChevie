import type { SpinComparisonGeometry } from '../transport/Comparisons.js';
import type { SpinSplitFlagInput } from '../transport/SplitFlags.js';
import type { EigenvalueExpression } from '../../symbolic/ExpressionTypes.js';
import type { SymbolicElement } from '../../symbolic/SymbolicElementTypes.js';
import type { OrthogonalJordanCharacter } from '../../irreducible/orthogonal/OrthogonalCharacterTypes.js';
import type { FaithfulGSpinCharacter } from '../../irreducible/spin-expressions/FaithfulGSpinCharacter.js';
import type { OrdinaryPolynomial } from '../Types.js';

import type { SpinVolumeCongruence } from '../../irreducible/spin-central/SpinConditions.js';
import type { SignedSpinPacketLabel } from '../../irreducible/spin-exchange/ExchangeSpectrum.js';
import type { HalfSpinRowLabel } from '../../irreducible/spin-catalog/rows/HalfSpinRowTypes.js';
import type { HalfSpinNonliftingFamily } from '../../irreducible/spin-catalog/half-spin/ClassTypes.js';
import type { HalfSpinKernel } from '../../irreducible/spin-central/SpinCentre.js';
import type { SpinPrimitiveSign } from '../../irreducible/spin-packets/PacketTerms.js';
import type { HalfSpinLogarithm } from '../../irreducible/spin-catalog/torus/ExpressionTypes.js';
import type { Rational } from '../../../../algebra/Rational.js';

type Sign = 1 | -1;

interface SpinFrame {
  readonly dimension: number;
  readonly form: 'split' | 'nonsplit';
}

type SpinTarget = SpinFrame & { readonly kind: 'spin' | 'omega' | 'pomega' };

/** Standard general spin in a fixed Witt form. */
export type GeneralSpinGroup = SpinFrame & { readonly kind: 'gspin' } & (
    | { readonly qMod8: 1 | 3 | 5 | 7 }
    | { readonly characteristic: 2 }
  );

/** The two-centre regular embedding in even dimension, with its graph form. */
export type RegularSpinGroup = SpinFrame & { readonly kind: 'regular-spin' } & (
    | { readonly qMod8: 1 | 3 | 5 | 7 }
    | { readonly characteristic: 2 }
  );

/** Physical central coordinates. The last two digits give the norm and
 * the second-centre twist, or scalar lift and the quotient by general spin. */
export type RegularSpinDomain =
  | {
      readonly kind: 'character';
      readonly route: 'uniform' | 'induced' | 'vector';
      readonly index: 1 | 2;
      readonly secondWeight: { readonly offset: number; readonly weights: readonly number[] };
    }
  | { readonly kind: 'inner'; readonly fused: boolean }
  | {
      readonly kind: 'outer';
      readonly index: 1 | 2;
      readonly orientation: 'even' | 'odd';
      readonly volume: HalfSpinNonliftingFamily['orientation'];
      readonly fixed?: NonNullable<HalfSpinNonliftingFamily['fixed']>;
      readonly orderFourPartition: readonly number[];
      readonly returns: NonNullable<SpinSelectionDomain['nonlifting']>['returns'];
    };

interface HalfSpinFrame {
  readonly dimension: number;
  readonly form: 'split';
  /** Index of the half-spin weight lattice. The killed volume is recorded separately. */
  readonly quotient: 0 | 1;
}

interface OddSpinBranch {
  readonly qMod8: 1 | 3 | 5 | 7;
  /** Filter restrictions before Clifford extension or induction. */
  readonly sector?: 'all' | 'split' | 'unsplit';
}

/** A finite central image or the full rational half-spin group. The
 * optional filters on the full quotient open native substreams. */
export type SelectionSpinGroup =
  | (SpinTarget & (OddSpinBranch | { readonly characteristic: 2 }))
  | (HalfSpinFrame & {
      readonly kind: 'half-spin' | 'half-spin-image';
      readonly characteristic: 2;
    })
  | (OddSpinBranch & HalfSpinFrame & { readonly kind: 'half-spin-image' })
  | (OddSpinBranch &
      HalfSpinFrame & {
        readonly kind: 'half-spin';
        /** Zero for the fused image and one for the nonlifting coset. */
        readonly volume?: 0 | 1;
        /** Dimension of one exchanged sign space over F_{q²}, for volume one only. */
        readonly fixedDimension?: number;
        /** Central sign of the row on the surviving covering involution. */
        readonly coveringSign?: Sign;
        /** Total dual orthogonal rank at the two roots of the multiplier. */
        readonly dualFixedRank?: number;
      });

/** Marks on a comparison in a local position, with large integer and
 * rational coordinates written in decimal or fractional notation. */
export type SpinPositionData =
  | number
  | string
  | boolean
  | null
  | readonly SpinPositionData[]
  | { readonly [key: string]: SpinPositionData };

/** A single required comparison of rational frames. Keep the key with the pair that produced it. */
export interface SpinComparisonRequest {
  readonly id: string;
  readonly kind:
    | 'determinant-cut'
    | 'transport'
    | 'flag-spinor'
    | 'flag-family'
    | 'positive-family'
    | 'negative-family'
    | 'maximal-family'
    | 'diagonal-cocycle'
    | 'pullback-spinor'
    | 'subgroup-column'
    | 'subgroup-spinor';
  readonly position: SpinPositionData;
  readonly choices: readonly (string | number)[];
  /** Ordered first-return degrees when the source consists of regular planes. */
  readonly regularDegrees?: readonly number[];
}

/** Supply a common transport only when the rational references agree on
 * every contributing tuple. Individual comparisons take precedence. */
export interface OrdinarySpinChoices {
  /** Maximal flags use the ordered Cayley chain frame by default.
   * Select external to provide independent comparisons at each flag. */
  readonly flagFrame?: 'chain' | 'external';
  /** Compare the regular two-planes in a common symplectic tensor
   * model. Choose external for independently marked Levi embeddings. */
  readonly leviFrame?: 'tensor' | 'external';
  /** Actual local representatives at the class reference, one per
   * fixed primary requiring a maximal two-plane flag. On a nonlifting
   * column use plusOne over the quadratic return. */
  readonly splitFlags?: {
    readonly plusOne?: SpinSplitFlagInput;
    readonly minusOne?: SpinSplitFlagInput;
  };
  /** Isometries, Jordan operators, cuts and regular references indexed by request ID. */
  readonly geometry?: Readonly<Record<string, SpinComparisonGeometry>>;
  readonly answers?: Readonly<Record<string, string | number>>;
  readonly transport?: Sign;
  readonly conjugateSpinor?: Sign;
  readonly conjugateLift?: Sign;
  readonly diagonalCocycle?: 0 | 1;
}

/** A simultaneous central descent test and a proper-frame test.
 * On the row apply eligibility to the character digits modulo four.
 * On the class use the parity of offset + weights·starts. */
export interface SpinFrameCondition {
  readonly kind: 'spin-frame';
  readonly eligibility: true | SpinVolumeCongruence;
  readonly orientation?: {
    readonly value: 'even' | 'odd';
    readonly offset: number;
    readonly weights: readonly number[];
  };
}

/** A candidate comparison of an orthogonal Cayley form with a connected Green column.
 * Only the slots with several compatible labels require an explicit comparison. */
export interface ConnectedComparison {
  readonly slot: 'plusOne' | 'minusOne';
  readonly choices: readonly string[];
}

/** A primitive orbit of {y, −y, μ/y, −μ/y}. In turns its start is
 * (k + exchanged/2 + [sign=−1]μ)/(q^degree−sign), with μ=multiplier/(q−1).
 * Choose the least start in its marked orbit, increasing in each repeated pool. */
export interface SpinSelectionDomain {
  readonly kind: 'four-sets';
  /** Native SO columns in the odd-dimensional model, before a fork change. */
  readonly connected?: { readonly plusOne: string; readonly minusOne?: string };
  readonly multiplier: 0 | 1;
  /** Second-centre twist, induction subgroup or class coset in the regular embedding. */
  readonly regularSpin?: RegularSpinDomain;
  /** The GSpin digit a twists by the Clifford norm. The scalar digit j
   * gives t=(2j+normParity)/(2(q−1)) turns. Both periods are (q−1)/index. */
  readonly generalSpin?:
    | { readonly kind: 'twist'; readonly index: 1 | 2 }
    | {
        readonly kind: 'scalar';
        readonly index: 1 | 2;
        readonly normParity: 0 | 1;
        readonly orientation: 'even' | 'odd' | 'unique';
      };
  readonly slots: readonly {
    readonly degree: number;
    readonly sign: Sign;
    readonly exchanged: boolean;
    readonly first: readonly number[];
    readonly second: readonly number[];
    readonly quadratic?: Sign;
    readonly increasing: boolean;
  }[];
  /** Consecutive source labels have mutually exclusive volume tests. */
  readonly sources?: readonly {
    readonly eligibility: true | SpinVolumeCongruence;
    readonly volume?: SpinVolumeCongruence;
  }[];
  /** Lattice and kernel of a half-spin image or full quotient. */
  readonly kernel?: HalfSpinKernel;
  /** Negative Frobenius on the projection. Slots already use the ordinary cyclic start convention. */
  readonly nonlifting?: Pick<
    HalfSpinNonliftingFamily,
    'orderFourPartition' | 'orientation' | 'negation' | 'stabilizer' | 'marks'
  > & {
    readonly fixed?: NonNullable<HalfSpinNonliftingFamily['fixed']>;
    readonly returns: readonly {
      readonly index: number | null;
      readonly negative: boolean;
      readonly degree: number;
      readonly sign: Sign;
      readonly partition: readonly number[];
    }[];
  };
  /** Class-only logarithm i=1/4 in the reference projection. */
  readonly orderFour?: boolean;
  /** Primary expressions on the selected side of the central transport. */
  readonly primaries?: readonly {
    readonly element: SymbolicElement;
    readonly degree: number;
    readonly sign: Sign;
    readonly quadratic: Sign;
    readonly partition: readonly number[];
  }[];
}

/** Intrinsic fixed-space signs, central representatives or the actual source label of a single restriction. */
export type SpinSelectionMark =
  | {
      readonly kind: 'packet';
      readonly label: SignedSpinPacketLabel;
      readonly member: number;
      readonly coveringSign: Sign;
      readonly pair: number;
      readonly spinor: Sign;
    }
  | { readonly kind: 'clifford'; readonly coveringSign: Sign; readonly label: HalfSpinRowLabel }
  | {
      readonly kind: 'image';
      readonly volume: 0;
      readonly diagonal: 'stable' | 'spinor' | 'primitive';
    }
  | { readonly kind: 'nonlifting'; readonly volume: 1; readonly lift: Sign; readonly spinor: Sign }
  | {
      readonly kind: 'cayley';
      readonly eigenvalue: Sign;
      readonly signs: readonly Sign[];
      readonly partition: readonly number[];
    }
  | {
      readonly kind: 'lift';
      readonly lift: Sign;
      readonly spinor: Sign;
      readonly side: 0 | 1;
      readonly orientation: 'even' | 'odd' | 'unique';
    }
  | {
      readonly kind: 'restriction';
      readonly coveringSign: Sign;
      readonly member: number;
      readonly row: OrthogonalJordanCharacter | FaithfulGSpinCharacter;
      readonly symbols?: {
        readonly positive?: readonly (readonly number[])[];
        readonly negative?: readonly (readonly number[])[];
      };
    };

/** Lower-height sign test in the ordinary return. Add ±leading to the signed lower terms to obtain a multiple of modulus. */
export interface OrdinaryReturnSign {
  readonly height: number;
  readonly form?: Sign;
  readonly modulus: string;
  readonly leading: OrdinaryPolynomial;
  readonly lower: readonly {
    readonly coefficient: OrdinaryPolynomial;
    readonly sourceSign?: OrdinaryReturnSign;
  }[];
}

/** Sum powers in turns before exponentiating. Reduce each argument into [0,1) before taking fractional powers. */
export interface SpinSelectionPhase {
  readonly kind: 'spin';
  readonly absoluteGauss?: true;
  readonly attachment?: OrdinarySpinAttachment;
  readonly primitive?: { readonly tests: readonly OrdinarySpinPrimitive[]; readonly index: number };
  readonly powers: readonly {
    readonly coordinate?: number;
    readonly argument: EigenvalueExpression;
    readonly exponent: OrdinaryPolynomial;
  }[];
  readonly sourceSign?: OrdinaryReturnSign;
}

/** The reference congruences in a signed return. Lower comparisons
 * refer to earlier tests in the same list by their zero-based index. */
export type OrdinarySpinPrimitive = SpinPrimitiveSign &
  (
    | {
        readonly kind: 'graph';
        readonly mixed: OrdinaryPolynomial;
        readonly unipotent: OrdinaryPolynomial;
        readonly evenUnipotent: OrdinaryPolynomial;
      }
    | {
        readonly kind: 'chain';
        readonly entries: readonly {
          readonly ordinary: OrdinaryPolynomial;
          readonly leading: OrdinaryPolynomial;
          readonly lower: readonly {
            readonly coefficient: OrdinaryPolynomial;
            readonly comparison?: number;
          }[];
          readonly eigenvalues: readonly Sign[];
          readonly lengths: readonly number[];
          readonly column: { readonly plusOne?: string; readonly minusOne?: string };
        }[];
      }
  );

/** The proper end is selected by the two complementary reference residues. */
export interface OrdinarySpinAttachment {
  readonly modulus: string;
  readonly transport: Sign;
  readonly reference: readonly (readonly {
    readonly coefficient: OrdinaryPolynomial;
    readonly sourceSign?: OrdinaryReturnSign;
  }[])[];
}

/** A rational constant in turns or an indexed logarithm in the quotient lattice. */
export type OrdinaryHalfSpinLogarithm =
  | Exclude<HalfSpinLogarithm, Rational>
  | { readonly kind: 'constant'; readonly turns: string };

/** A two-sided torus pairing after the lift and Levi obstructions have been separated. */
export interface OrdinaryHalfSpinPhase {
  readonly kind: 'half-spin';
  readonly pairing: readonly {
    readonly dual: OrdinaryHalfSpinLogarithm;
    readonly point: OrdinaryHalfSpinLogarithm;
    readonly factor: OrdinaryPolynomial;
  }[];
  readonly absoluteGauss?: boolean;
  readonly calibration?: {
    readonly rotationTrace: OrdinaryPolynomial;
    readonly centralizerDimension: number;
    readonly core: number;
    readonly omega: Sign;
    readonly eta: 0 | 1;
    readonly dualLift: Sign;
  };
}
