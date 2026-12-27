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
  SpinSelectionPhase,
  SpinSelectionMark,
  ConnectedComparison,
} from './SpinTypes.js';
import type { SymbolicElement, SymbolicClassCondition } from '../symbolic/SymbolicElementTypes.js';
import type { EigenvalueExpression } from '../symbolic/ExpressionTypes.js';
import type { SplitG2Field } from '../irreducible/g2/Parameters.js';
import type { G2ClassMark } from '../irreducible/g2/Marks.js';
import type { EvenE8Branch } from '../irreducible/e8/Domains.js';
import type { OddE8Field } from '../irreducible/e8/odd/Fields.js';
import type { OrthogonalPlaneOptions } from '../irreducible/torus-families/OrthogonalPlane.js';
import type { SuzukiField } from '../irreducible/torus-families/Suzuki.js';
import type { LinearCharacterCondition } from '../irreducible/type-a/LinearCharacterTypes.js';
import type { SymplecticCharacterCondition } from '../irreducible/even-symplectic/EvenCharacterTypes.js';

/** Field branch and isogeny. Sp uses rank, GL and GU use the natural dimension.
 * Characteristic 0 means odd for Sp and greater than three for G₂. */
export type OrdinaryGroup =
  | OrdinaryTypeAGroup
  | SelectionSpinGroup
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
  | OrdinaryTypeAField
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

/** Independent intrinsic coordinates. Use turns for eigenvalues and integer exponents for digits. */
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

/** Data for choosing a representative modulo the indicated orbit action. */
export type OrdinaryDomain =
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
      readonly excludeKernel?: readonly OrdinaryPolynomial[];
    }
  | {
      readonly kind: 'root-torus';
      readonly chart: OrdinaryChart;
      readonly exclusions: OrdinaryRationalMatrix;
      readonly actions: readonly OrdinaryRationalMatrix[];
    }
  | {
      readonly kind: 'affine';
      readonly centralizerType: string;
      readonly record: number;
      readonly relations: OrdinaryMatrix;
      readonly charts: readonly OrdinaryChart[];
      readonly exclusions: OrdinaryRationalMatrix;
      readonly normalizerOrder: number;
    };

/** Discrete data already fixed by selecting this family. Order is significant on both symbols and local systems. */
export type OrdinaryMark =
  | OrdinaryTypeAMark
  | SpinSelectionMark
  | G2ClassMark
  | {
      readonly kind: 'symbol';
      readonly positive: readonly (readonly number[])[];
      readonly negative: readonly (readonly number[])[];
    }
  | {
      readonly kind: 'block';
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
}

/** Use decimal strings for large integers. Eigenvalues are turns n/d in the native compatible generator system. */
export interface OrdinaryPoint {
  readonly fieldSize: number | string;
  /** Optional type A weight, scalar extension and torus point on the selected lift. */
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
  | SpinSelectionPhase
  | {
      readonly kind: 'eigenvalues';
      readonly arguments: readonly EigenvalueExpression[];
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

/** Mutually exclusive field branches. Every page is a sum, even if terms have equal phases. */
export type OrdinaryValue =
  | { readonly kind: 'generic'; readonly terms: OrdinaryPage<OrdinaryTerm> }
  | {
      readonly kind: 'cases';
      readonly branches: readonly {
        readonly condition:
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
  /** Common central factor and comparison choices for a determinant projector. */
  readonly determinant?: OrdinaryDeterminantFactor;
  readonly value: OrdinaryValue;
}

/** Keep this object in a worker. Send only its arguments and the returned messages. */
export interface OrdinaryCharacterSelector {
  readonly group: OrdinaryGroup;
  readonly field: OrdinaryField;
  /** Enumerate marked class families on the selected field branch. */
  classes(page?: OrdinaryPageRequest): OrdinaryPage<OrdinaryFamily>;
  /** Enumerate ordinary rows, retaining both members of ordered pairs. */
  characters(page?: OrdinaryPageRequest): OrdinaryPage<OrdinaryFamily>;
  /** Page the normalizer action on an affine family's ambient point columns modulo integers. */
  normalizer(id: string, page?: OrdinaryPageRequest): OrdinaryPage<OrdinaryRationalMatrix>;
  /** Prepare the actual value, paging the phase sum separately from the two catalogs. */
  expression(selection: OrdinarySelection, terms?: OrdinaryPageRequest): OrdinaryExpression;
  /** Validate a concrete point with the native evaluator and return the exact value. */
  specialize(selection: OrdinarySelection, point: OrdinaryPoint): OrdinaryExactValue;
}
