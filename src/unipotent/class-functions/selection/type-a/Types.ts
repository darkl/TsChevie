import type { Matrix } from '../../../../algebra/Matrix.js';
import type { EigenvalueExpression } from '../../symbolic/ExpressionTypes.js';
import type { LinearJordanPrimary } from '../../irreducible/type-a/LinearCharacterTypes.js';
import type {
  IntermediateTypeAForm,
  IntermediateTypeAPrimary,
} from '../../irreducible/type-a/intermediate/CatalogTypes.js';
import type { OrdinaryPolynomial } from '../Types.js';

/** Named rational and finite images, or (T × SLₙ)/D in the specified central basis.
 * A unitary presentation uses the inverse Frobenius on the derived labels. */
export type OrdinaryTypeARequest =
  | { readonly kind: 'sl' | 'su' | 'psl' | 'psu' | 'pgl' | 'pgu'; readonly dimension: number }
  | {
      readonly kind: 'type-a';
      readonly dimension: number;
      readonly form: IntermediateTypeAForm;
      readonly kernelOrder: number;
      readonly kernelCoordinates?: readonly (number | string)[];
      readonly frobenius?: Matrix;
    };

/** Select gcd(2n,q−ε) before enumerating the determinant families. */
export type OrdinaryTypeAGroup = OrdinaryTypeARequest & { readonly fieldIndex: number };

/** For q=p^f require gcd(modulus,q−step)=index. A nontrivial requiredPrimePart is a power of p. */
export interface OrdinaryTypeAField {
  readonly kind: 'determinant';
  readonly characteristic: 'odd' | number;
  readonly modulus: number;
  readonly step: 1 | -1;
  readonly index: number;
  readonly requiredPrimePart: number;
}

/** A replayable group choice. Request new branches after changing the dimension or kernel. */
export interface OrdinaryTypeAChoice {
  readonly id: string;
  readonly group: OrdinaryTypeAGroup;
  readonly field: OrdinaryTypeAField;
}

/** Signed cyclic starts in compressed coordinates. Copy j expands to slope·start + j·stride.
 * Its turn is this exponent times ε^(period−1)/(q^period−ε^period). */
export interface OrdinaryTypeASlot extends IntermediateTypeAPrimary {
  readonly period: number;
  readonly copies: number;
  readonly rotation: number;
  readonly slope: OrdinaryPolynomial;
  readonly stride: OrdinaryPolynomial;
}

/** The decorated spectrum has exact scalar stabilizer order h. Its expanded Frobenius
 * slots are permuted by 1/h. Translation order counts the scalars or twists to identify. */
export interface OrdinaryTypeADomain {
  readonly kind: 'determinant';
  readonly order: number;
  readonly step: 1 | -1;
  readonly slots: readonly OrdinaryTypeASlot[];
  readonly permutation: readonly number[];
  readonly translationOrder: number;
  /** Weights on rows and point coordinates on columns use the displayed central basis. */
  readonly central: {
    readonly kernelOrder: number;
    readonly kernelCoordinates: readonly string[];
    readonly frobenius: Matrix;
    readonly variables: readonly string[];
    readonly extensionCount: number;
    readonly obstructionCount: number;
  };
}

/** The intrinsic Whittaker ordering and the class determinant relative to the fixed cut.
 * An obstruction of zero designates the lifting coset. */
export type OrdinaryTypeAMark =
  | {
      readonly kind: 'constituent';
      readonly order: number;
      readonly index: number;
      readonly stride: number;
    }
  | {
      readonly kind: 'determinant-class';
      readonly markCount: number;
      readonly labelPower: number;
      readonly obstruction: number;
      readonly determinantExponent: number;
      readonly stabilizer: number;
    };

/** Variables and congruences common to every divisor trace in the projector.
 * On the normalized lift multiply the sum by exp(2πi(w·t+sξ)), s=b·w+m·extension. */
export interface OrdinaryDeterminantFactor {
  readonly scalarModulus: OrdinaryPolynomial;
  readonly scalarCoefficients: readonly number[];
  readonly scalarDiscrepancy: OrdinaryPolynomial;
  readonly determinant: EigenvalueExpression;
  readonly primaries: readonly LinearJordanPrimary[];
  readonly originPower: number;
  readonly additiveCharacterSquareClass: 1 | -1;
}

/** Pair each argument with the compressed cyclic exponent of the indicated degree.
 * Its turn is power·(εq)^frobeniusPower times the expanded dual turn, plus shift. */
export interface OrdinaryDeterminantPhase {
  readonly kind: 'determinant';
  readonly order: number;
  readonly arguments: readonly EigenvalueExpression[];
  readonly coordinates: readonly {
    readonly degree: number;
    readonly sourceCoordinate: number;
    readonly frobeniusPower: number;
    readonly power: number;
    readonly shift: string;
  }[];
}

/** Choices for a central fibre at specialization. Type A uses Smith digits
 * (zero by default) or turns. Triality with a central torus requires a weight
 * and either rational turns or integral digits in the reported Frobenius chart. */
export interface OrdinaryCentralPoint {
  readonly weight?: readonly (number | string)[];
  readonly torus?: readonly (number | string)[];
  readonly digits?: readonly (number | string)[];
  readonly extension?: number;
}

/** Field subcases for the absolute-trace quadratic Gauss sum. Use one alternative,
 * intersected with the ambient gcd condition and characteristic. */
export interface OrdinaryGaussCondition {
  readonly kind: 'gauss';
  readonly modulus: 4;
  readonly residue: 1 | 3;
  readonly alternatives: readonly { readonly prime: 1 | 3; readonly exponent: 0 | 1 | 2 | 3 }[];
}
