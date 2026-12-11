import type { RationalLaurentPolynomial } from '../../../algebra/RationalLaurentPolynomial.js';
import type { Matrix } from '../../../algebra/Matrix.js';
import type { RootDatum } from '../../../rootdata/RootDatum.js';
import type { RootDatumCoset } from '../../../rootdata/RootDatumCoset.js';
import type { SymbolicElement } from '../symbolic/SymbolicElementTypes.js';
import type { EigenvalueExpression } from '../symbolic/ExpressionTypes.js';
import type {
  SymbolicSelfDualUnipotentOrbit,
  SymplecticSemisimpleCycleParameter,
} from '../symbolic/ConstrainedExpressionTypes.js';

/** Square class of one fixed nonzero base-field multiplier; always square in characteristic two. */
export type MultiplierSquareClass = 'square' | 'nonsquare';

/** One distinct irreducible trace polynomial h(y), with y=x+mu/x. */
export interface SymplecticPrimaryType {
  /** Degree of h, contributing degree*sum(partition) to the symplectic rank. */
  readonly degree: number;
  /** +1 gives a GL block; -1 gives a unitary block over F_(q^degree). */
  readonly sign: 1 | -1;
  /** Jordan sizes on this block; positive and normalized in descending order. */
  readonly partition: readonly number[];
}

/** A self-dual root of x^2=mu with its exact rational symplectic unipotent label. */
export interface SymplecticSelfDualPrimaryType {
  /** plus/minus orient odd square roots; exchanged is their quadratic orbit; unique is the characteristic-two root. */
  readonly root: 'plus' | 'minus' | 'exchanged' | 'unique';
  /** Half the dimension of each eigenspace; exchanged contributes twice this rank. */
  readonly rank: number;
  /** Existing Sp_(2*rank) rational column in the catalog characteristic, over its return field. */
  readonly unipotentLabel: string;
}

/** Rational primary profile; repeated primary entries still denote distinct trace polynomials. */
export interface SymplecticClassProfile {
  readonly primary: readonly SymplecticPrimaryType[];
  readonly selfDual: readonly SymplecticSelfDualPrimaryType[];
}

/** An additive trace-orbit key, separate from the multiplicative theta-coordinate language. */
export interface SymplecticTraceOrbitKey {
  readonly kind: 'trace-orbit';
  /** Exact Frobenius degree of the trace, under the profile's class conditions. */
  readonly degree: number;
  /** The two summands x and mu/x; their sum is invariant under reciprocal orientation. */
  readonly terms: readonly [EigenvalueExpression, EigenvalueExpression];
}

/** Domain and finite-pool requirements for a q-free profile. */
export type SymplecticClassExistenceCondition =
  | { readonly kind: 'characteristic-not' | 'characteristic-is'; readonly prime: 2 }
  | {
      readonly kind: 'multiplier-square-class';
      readonly squareClass: MultiplierSquareClass;
      readonly multiplier: SymbolicElement;
      /** Chosen once for the whole catalog; unique in characteristic two, oriented by sign otherwise. */
      readonly squareRoot: SymbolicElement;
    }
  | {
      readonly kind: 'orbit-capacity';
      readonly degree: number;
      readonly sign: 1 | -1;
      readonly required: number;
      readonly available: RationalLaurentPolynomial;
    };

/** Canonical self-dual block metadata in the existing Sp geometric/component basis. */
export interface SymplecticSelfDualClassInfo extends SymplecticSelfDualPrimaryType {
  readonly returnDegree: 1 | 2;
  readonly partition: readonly number[];
  readonly geometricClassIndex: number;
  readonly componentRepresentative: number;
  /** Non-square base-field similitude partner; characteristic two or degree two makes this action trivial. */
  readonly similitudePartner: string;
}

/** A family of actual classes with the same primary decorations at a fixed multiplier. */
export interface SymplecticClassInfo {
  /** Canonical primary/rational-label name, independent of field size and eigenvalue names. */
  readonly name: string;
  readonly profile: SymplecticClassProfile;
  /** Exact rooted Jordan partitions and component indices, parallel to profile.selfDual. */
  readonly selfDualClasses: readonly SymplecticSelfDualClassInfo[];
  /** Exact number of actual classes; evaluate only under the recorded existence conditions. */
  readonly classMultiplicity: RationalLaurentPolynomial;
  readonly conditions: readonly SymplecticClassExistenceCondition[];
  /** Existing evaluator input, created on first access with formal eigenvalues and no selected q. */
  readonly parameter: SymplecticSemisimpleCycleParameter;
  /** Keys of the distinct non-self-dual trace polynomials, parallel to parameter.cycles. */
  readonly traceOrbits: readonly SymplecticTraceOrbitKey[];
  /** Joint rational label orbit under one common GSp similitude, or the singleton Sp tuple. */
  readonly selfDualUnipotentOrbit?: SymbolicSelfDualUnipotentOrbit;
}

/** A realizable profile at one compatible prime-power size, still with formal eigenvalue parameters. */
export interface NumericSymplecticClassInfo extends Omit<SymplecticClassInfo, 'classMultiplicity'> {
  readonly fieldSize: bigint;
  readonly classMultiplicity: bigint;
}

/** Options select one fixed-multiplier branch, rather than summing over all GSp multipliers. */
export interface SymplecticClassCatalogOptions {
  /** Defaults to 0, the odd-characteristic branch; 2 selects characteristic two. */
  readonly characteristic?: 0 | 2;
  /** Defaults to square; Sp and characteristic two require square. */
  readonly multiplierSquareClass?: MultiplierSquareClass;
  /** Defaults to 1 in Sp and a formal base-field variable mu in GSp. */
  readonly multiplier?: SymbolicElement;
}

/** Internal certified domain shared by profile enumeration and parameter construction. */
export interface SymplecticCatalogDomain {
  readonly characteristic: 0 | 2;
  readonly group: RootDatum;
  readonly coset?: RootDatumCoset;
  readonly rank: number;
  readonly similitude: boolean;
  readonly weightFrame: Matrix;
  readonly multiplier: SymbolicElement;
  readonly squareRoot: SymbolicElement;
  readonly multiplierSquareClass: MultiplierSquareClass;
}
