import type { ReeF4Type, ReeF4Factor } from '../irreducible/ree-f4/Strata.js';
import type { OrdinaryReduction } from './Reduction.js';
import type {
  OrdinaryParameters,
  OrdinaryParameterValues,
  OrdinaryFamilyPoint,
} from './Parameters.js';
import type { Matrix } from '../../../algebra/Matrix.js';
import type {
  OrdinaryTrialityGroup,
  OrdinaryTrialityDomain,
  OrdinaryTrialityMark,
} from './triality/Types.js';
import type {
  OrdinaryOrthogonalGroup,
  OrdinaryOrthogonalDual,
  OrdinaryOrthogonalClass,
} from './orthogonal/Types.js';
import type {
  OrdinaryE6Group,
  OrdinaryE7Group,
  OrdinaryE6Mark,
  OrdinaryE7Mark,
  OrdinaryE7Choices,
  OrdinaryE7ComparisonRequest,
  OrdinaryTitsDomain,
  OrdinaryExceptionalCentre,
} from './exceptional/Types.js';
import type {
  OrdinarySymplecticGroup,
  OrdinarySymplecticClass,
  OrdinarySymplecticDual,
  OrdinaryMultiplierSolution,
} from './symplectic/Types.js';
import type {
  OrdinaryTypeAGroup,
  OrdinaryTypeAField,
  OrdinaryTypeADomain,
  OrdinaryTypeAMark,
  OrdinaryGaussCondition,
  OrdinaryDeterminantFactor,
  OrdinaryDeterminantPhase,
  OrdinaryCentralPoint,
} from './type-a/Types.js';
import type { IntermediateTypeAMarks } from '../irreducible/type-a/intermediate/CatalogTypes.js';
import type {
  SelectionSpinGroup,
  SpinSelectionDomain,
  GeneralSpinGroup,
  RegularSpinGroup,
  SpinSelectionPhase,
  SpinSelectionMark,
  ConnectedComparison,
  OrdinarySpinChoices,
  SpinComparisonRequest,
  SpinFrameCondition,
  OrdinaryHalfSpinPhase,
} from './spin/Types.js';
import type { SymbolicElement, SymbolicClassCondition } from '../symbolic/SymbolicElementTypes.js';
import type { EigenvalueExpression } from '../symbolic/ExpressionTypes.js';
import type { ReeG2ClassMark } from '../irreducible/ree-g2/Marks.js';
import type { SplitF4Field } from '../irreducible/f4/Parameters.js';
import type { F4JordanMark } from '../irreducible/f4/Jordan.js';
import type { SplitG2Field } from '../irreducible/g2/Parameters.js';
import type { G2ClassMark } from '../irreducible/g2/Marks.js';
import type { EvenE8Branch } from '../irreducible/e8/Domains.js';
import type { OddE8Field } from '../irreducible/e8/odd/Fields.js';
import type { OrthogonalPlaneOptions } from '../irreducible/torus-families/OrthogonalPlane.js';
import type { SuzukiField } from '../irreducible/torus-families/Suzuki.js';
import type { LinearCharacterCondition } from '../irreducible/type-a/LinearCharacterTypes.js';
import type { SymplecticCharacterCondition } from '../irreducible/even-symplectic/EvenCharacterTypes.js';

/** Parity of m for the full fixed groups at Q=3^(2m+1) or Q=2^(2m+1), respectively. */
export type OrdinaryReeField = { readonly kind: 'ree-g2' | 'ree-f4'; readonly mParity: 0 | 1 };

/** Field branch and isogeny. Sp uses rank, GL and GU use the natural dimension.
 * Characteristic 0 means odd for Sp and greater than three for G₂. */
export type OrdinaryGroup =
  | RegularSpinGroup
  | GeneralSpinGroup
  | { readonly kind: 'torus'; readonly frobenius: Matrix }
  | OrdinaryTrialityGroup
  | OrdinaryE6Group
  | OrdinaryOrthogonalGroup
  | OrdinaryE7Group
  | { readonly kind: 'tits' }
  | OrdinarySymplecticGroup
  | OrdinaryTypeAGroup
  | SelectionSpinGroup
  | OrdinaryReeField
  | ({ readonly kind: 'f4' } & SplitF4Field)
  | { readonly kind: 'gl' | 'gu'; readonly dimension: number }
  | { readonly kind: 'so-odd'; readonly rank: number }
  | { readonly kind: 'sp'; readonly rank: number; readonly characteristic: 0 | 2 }
  | ({ readonly kind: 'plane' } & OrthogonalPlaneOptions)
  | ({ readonly kind: 'suzuki' } & SuzukiField)
  | ({ readonly kind: 'g2' } & SplitG2Field)
  | ({ readonly kind: 'e8' } & (EvenE8Branch | OddE8Field));

/** The ambient prime powers before the two families' orbit capacities are imposed.
 * For the Suzuki group q = 2^(2m+1), with m nonnegative and the indicated optional parity. */
export type OrdinaryField =
  | { readonly kind: 'fixed'; readonly fieldSize: 2 }
  | OrdinaryTypeAField
  | OrdinaryReeField
  | {
      readonly kind: 'prime-power';
      readonly characteristic: 'any' | 'odd' | 'above-three' | 2 | 3;
      readonly residues: readonly { readonly modulus: number; readonly residue: number }[];
    }
  | ({ readonly kind: 'suzuki' } & SuzukiField);

/** A rational power basis, in increasing powers of exp(2πi/order). Entries are exact n or n/d. */
export interface OrdinaryCyclotomic {
  readonly order: number;
  readonly coefficients: readonly string[];
}

/** Sparse sum of c q^(twicePower/2). An empty sum is zero. */
export interface OrdinaryPolynomial {
  readonly terms: readonly {
    readonly twicePower: number;
    readonly coefficient: OrdinaryCyclotomic;
  }[];
}

/** A specialized a + b sqrt(radicand), using the positive square root. */
export interface OrdinaryExactValue {
  readonly a: OrdinaryCyclotomic;
  readonly b: OrdinaryCyclotomic;
  readonly radicand: string;
}

/** Pagination starts at zero. Default page length is 32. */
export interface OrdinaryPageRequest {
  readonly offset?: number;
  readonly limit?: number;
}

/** Pass nextOffset to the same operation to continue. Null means that the stream ended. */
export interface OrdinaryPage<T> {
  readonly items: readonly T[];
  readonly nextOffset: number | null;
}

/** Native lift coordinates, subject to the family relations and quotient actions. Use turns for eigenvalues and integer exponents for digits. */
export type OrdinaryInput =
  | { readonly kind: 'eigenvalue'; readonly name: string; readonly element: SymbolicElement }
  | { readonly kind: 'residue'; readonly name: string; readonly modulus: OrdinaryPolynomial }
  | { readonly kind: 'lattice'; readonly name: string };

/** Number of distinct orbits needed from a pool. Existence requires available(q) ≥ required. */
export interface OrdinaryCapacity {
  readonly degree: number;
  /** Compressed determinant residue modulo the displayed stabilizer order. */
  readonly residue?: number;
  readonly sign?: 1 | -1;
  readonly exchanged?: boolean;
  readonly quadratic?: 1 | -1;
  readonly required: number;
  readonly available: OrdinaryPolynomial;
}

/** Matrix of exact polynomials, stored by row. */
export type OrdinaryMatrix = readonly (readonly OrdinaryPolynomial[])[];
/** Matrix of integers or rational strings in the native root basis. */
export type OrdinaryRationalMatrix = readonly (readonly string[])[];

/** Matrix divided by a common denominator. Entries are measured in turns. */
export interface OrdinaryChart {
  readonly numerator: OrdinaryMatrix;
  readonly denominator: OrdinaryPolynomial;
}

/** Integer parameters modulo the relation columns, with an open condition on each chart.
 * Normalizer matrices act on the resulting ambient points. */
export interface OrdinaryCentreDomain {
  readonly centralizerType: string;
  /** Simple roots and Weyl return in the ambient datum, in native zero-based order. */
  readonly embedding?: { readonly roots: readonly number[]; readonly twist: readonly number[] };
  readonly relations: OrdinaryMatrix;
  readonly exclusions: OrdinaryRationalMatrix;
  readonly normalizerOrder: number;
}

/** Data for choosing a representative modulo the indicated orbit action. */
export type OrdinaryDomain =
  | {
      readonly kind: 'torus';
      /** Both tuples are columns, with the transposed relations on the character side. */
      readonly relations: OrdinaryMatrix;
      readonly chart: OrdinaryChart;
    }
  | OrdinaryTrialityDomain
  | OrdinaryExceptionalCentre
  | OrdinaryTitsDomain
  | OrdinaryOrthogonalClass
  | OrdinaryOrthogonalDual
  | OrdinarySymplecticClass
  | OrdinarySymplecticDual
  | OrdinaryTypeADomain
  | SpinSelectionDomain
  | {
      readonly kind: 'primary';
      readonly action: 'frobenius' | 'unitary' | 'reciprocal';
      readonly tracePairs?: readonly (readonly EigenvalueExpression[])[];
      readonly slots: readonly {
        readonly degree: number;
        readonly sign?: 1 | -1;
        readonly partition: readonly number[];
      }[];
    }
  | {
      readonly kind: 'cyclic';
      readonly actions: readonly OrdinaryMatrix[];
      /** Exclude multiples of this step in the first coordinate, independently of the second. */
      readonly excludedStep?: OrdinaryPolynomial;
      readonly excludeKernel?: readonly OrdinaryPolynomial[];
    }
  | {
      readonly kind: 'root-torus';
      /** Himstedt–Huang type and semisimple factor of the connected centralizer of a large Ree parameter. */
      readonly ree?: { readonly type: ReeF4Type; readonly factor: ReeF4Factor };
      readonly chart: OrdinaryChart;
      readonly exclusions: OrdinaryRationalMatrix;
      readonly actions: readonly OrdinaryRationalMatrix[];
      /** Scalar actions on the point in turns for a cyclic Ree centre. */
      readonly powers?: readonly OrdinaryPolynomial[];
    }
  | (OrdinaryCentreDomain & {
      readonly kind: 'affine';
      readonly record: number;
      readonly charts: readonly OrdinaryChart[];
    })
  | (OrdinaryCentreDomain & {
      readonly kind: 'smith';
      readonly componentOrder: number;
      readonly charts: readonly (OrdinaryChart & { readonly mark: number })[];
    });

/** Discrete data already fixed by selecting this family. Order is significant on both symbols and local systems. */
export type OrdinaryMark =
  | OrdinaryE7Mark
  | OrdinaryTrialityMark
  | OrdinaryE6Mark
  | { readonly kind: 'central-scalar'; readonly sign: 1 | -1 }
  | { readonly kind: 'tits-lift' | 'tits-constituent'; readonly sign: 1 | -1 }
  | OrdinaryTypeAMark
  | SpinSelectionMark
  | G2ClassMark
  | ReeG2ClassMark
  | F4JordanMark
  | { readonly kind: 'suzuki' | 'split-flag' | 'transposition'; readonly sign: 1 | -1 }
  | {
      readonly kind: 'symbol';
      readonly positive: readonly (readonly number[])[];
      readonly negative: readonly (readonly number[])[];
    }
  | {
      readonly kind: 'block';
      /** Jordan lengths in the defining representation at this fixed eigenvalue. */
      readonly partition: readonly number[];
      /** In characteristic two, the even sizes with epsilon zero. */
      readonly epsilonZeroParts?: readonly number[];
      /** Rational Green component of an orthogonal or characteristic-two fixed block. */
      readonly componentIndex?: number;
      /** Split IC signs in increasing order of distinct even sizes for odd Sp. */
      readonly signs?: readonly (1 | -1)[];
      readonly form?: 'split' | 'nonsplit';
      readonly discriminantSign?: 1 | -1;
      readonly sign: 1 | -1;
      readonly rank: number;
      readonly label: string;
    }
  | { readonly kind: 'component'; readonly order: number; readonly exponent: number };

/** One selectable orbit family. Multiplicity counts orbits, including multiplicity zero at excluded small fields. */
export interface OrdinaryFamily {
  readonly id: string;
  readonly side: 'character' | 'class';
  readonly label: string;
  readonly series: string;
  readonly multiplicity: OrdinaryPolynomial;
  readonly degree?: OrdinaryPolynomial;
  readonly centralizerOrder?: OrdinaryPolynomial;
  readonly domain: OrdinaryDomain;
  readonly inputs: readonly OrdinaryInput[];
  readonly capacities: readonly OrdinaryCapacity[];
  readonly marks: readonly OrdinaryMark[];
  readonly comparisons: readonly ConnectedComparison[];
}

/** Pair of opaque family IDs. A lattice with several charts needs an explicit zero-based chart choice. */
export interface OrdinarySelection {
  readonly characterId: string;
  readonly classId: string;
  readonly columns?: { readonly plusOne?: string; readonly minusOne?: string };
  readonly characterChart?: number;
  readonly classChart?: number;
  /** Override the intrinsic determinant origin or the absolute-trace additive scale. */
  readonly determinant?: IntermediateTypeAMarks;
  /** Local Spin comparisons on this pair, in the selected rational frames. */
  readonly spin?: OrdinarySpinChoices;
  /** Fusion and signed comparisons on an odd E₇ pair. */
  readonly e7?: OrdinaryE7Choices;
}

/** Use decimal strings for large integers. Eigenvalues are turns n/d in the native compatible generator system. */
export interface OrdinaryPoint {
  /** Indices of the selected Smith charts. Use the same indices in the selection. */
  readonly characterChart?: number;
  readonly classChart?: number;
  readonly fieldSize: number | string;
  /** Central weight and point for triality or type A. Only type A has a scalar extension index. */
  readonly central?: OrdinaryCentralPoint;
  readonly character?: readonly (number | string)[];
  readonly classCoordinates?: readonly (number | string)[];
  readonly eigenvalues?: Readonly<Record<string, string | number>>;
}

/** Conditions on the marked spectrum in input order, with zero-based indices. */
export type OrdinaryCharacterCondition = Exclude<
  LinearCharacterCondition | SymplecticCharacterCondition,
  { kind: 'scalar-trivial' }
>;

/** Theta arguments in dual input order, or the exponent kᵀNj/d in turns.
 * Cyclic phases use [1] for empty tuples. Affine phases prepend 1 on both sides. */
export type OrdinaryPhase =
  | OrdinaryDeterminantPhase
  | OrdinaryHalfSpinPhase
  | SpinSelectionPhase
  | {
      readonly kind: 'eigenvalues';
      readonly arguments: readonly EigenvalueExpression[];
      /** Dependent multiplier character for an odd projective similitude lift, in addition to the free arguments. */
      readonly multiplier?: OrdinaryMultiplierSolution & {
        readonly argument: EigenvalueExpression;
      };
      readonly powers: readonly {
        readonly argument: EigenvalueExpression;
        readonly exponent: OrdinaryPolynomial;
      }[];
    }
  | ({ readonly kind: 'bilinear' | 'affine' } & OrdinaryChart);

/** A polynomial times the indicated character phase. */
export interface OrdinaryTerm {
  readonly coefficient: OrdinaryPolynomial;
  readonly phase: OrdinaryPhase;
}

/** Mutually exclusive field or marked-frame branches. Every page is a sum, even if terms have equal phases. */
export type OrdinaryValue =
  | { readonly kind: 'generic'; readonly terms: OrdinaryPage<OrdinaryTerm> }
  | {
      readonly kind: 'cases';
      readonly branches: readonly {
        readonly condition:
          | SpinFrameCondition
          | OrdinaryGaussCondition
          | {
              readonly kind: 'residue';
              readonly modulus: 4;
              readonly residue: 1 | 3;
            };
        readonly coreCentralSign?: 1 | -1;
        readonly terms: OrdinaryPage<OrdinaryTerm>;
      }[];
    };

/** A complete symbolic selection message. No library instances, functions or bare BigInts are needed on the receiver. */
export interface OrdinaryExpression {
  readonly field: OrdinaryField;
  readonly group: OrdinaryGroup;
  readonly selection: OrdinarySelection;
  readonly character: OrdinaryFamily;
  readonly column: OrdinaryFamily;
  readonly degree: OrdinaryPolynomial;
  readonly classConditions: readonly SymbolicClassCondition[];
  readonly characterConditions: readonly OrdinaryCharacterCondition[];
  /** Common central phase. Triality uses the separate central inputs.
   * Regular Spin uses both digit lists with an appended one at odd q
   * and only their final two digits in characteristic two. */
  readonly central?: OrdinaryChart;
  /** Common central factor and comparison choices for a determinant projector. */
  readonly determinant?: OrdinaryDeterminantFactor;
  readonly value: OrdinaryValue;
}

/** Worker limits are independent of the mathematical family and its replay key. */
export interface OrdinarySelectorOptions {
  /** Positive safe integer bound on native type A, symplectic, orthogonal and Spin expansions. */
  readonly maximumTerms?: number;
}

/** One missing rational comparison on a marked Spin or E₇ selection. */
export type OrdinaryComparisonRequest = SpinComparisonRequest | OrdinaryE7ComparisonRequest;

/** Keep this object in a worker. Send only its arguments and the returned messages. */
export interface OrdinaryCharacterSelector {
  /** Zero-based position within the family’s own side of the selected catalog. */
  familyIndex(id: string): number;
  /** Reopen one family in the current group, side and field branch. */
  family(id: string): OrdinaryFamily;
  /** Describe free coordinates, identifications and constraints before a pairing. */
  parameters(id: string): OrdinaryParameters;
  /** Replay a validated native side, returning its canonical parameter values. */
  fromPoint(id: string, point: OrdinaryPoint): OrdinaryFamilyPoint;
  /** Resolve the chosen parameters to a validated native lift. */
  fromParameters(
    id: string,
    fieldSize: number | string,
    input: OrdinaryParameterValues,
  ): OrdinaryFamilyPoint;
  /** Stream distinct rational points with their central data. Unsupported charts throw. */
  points(
    id: string,
    fieldSize: number | string,
    page?: OrdinaryPageRequest,
  ): OrdinaryPage<OrdinaryFamilyPoint>;
  /** Check a canonical point key against this selector, including its field branch. */
  replay(key: string): OrdinaryFamilyPoint;
  readonly group: OrdinaryGroup;
  readonly field: OrdinaryField;
  /** Enumerate marked class families on the selected field branch. */
  classes(page?: OrdinaryPageRequest): OrdinaryPage<OrdinaryFamily>;
  /** Enumerate ordinary rows, retaining both members of ordered pairs. */
  characters(page?: OrdinaryPageRequest): OrdinaryPage<OrdinaryFamily>;
  /** Count the orbits in a row or class family at q, as an exact decimal string.
   * Returns '0' for an empty family. Throws for an invalid field or an off-branch q. */
  multiplicity(id: string, fieldSize: number | string): string;
  /** Page the normalizer action on the ambient point columns of an affine or Smith chart. */
  normalizer(id: string, page?: OrdinaryPageRequest): OrdinaryPage<OrdinaryRationalMatrix>;
  /** Ask for the next rational comparison after selecting any connected columns.
   * Set `spin.answers[request.id]` or `e7.answers[request.id]` to one of the choices and repeat until the result is null. */
  nextComparison(selection: OrdinarySelection): OrdinaryComparisonRequest | null;
  /** Prepare the actual value, paging the phase sum separately from the two catalogs. */
  expression(selection: OrdinarySelection, terms?: OrdinaryPageRequest): OrdinaryExpression;
  /** Combine a complete sum from offset zero. Throws when a branch exceeds the bound. */
  simplify(selection: OrdinarySelection, maximumTerms?: number): OrdinaryReduction;
  /** Validate a concrete point with the native evaluator and return the exact value. */
  specialize(selection: OrdinarySelection, point: OrdinaryPoint): OrdinaryExactValue;
}
