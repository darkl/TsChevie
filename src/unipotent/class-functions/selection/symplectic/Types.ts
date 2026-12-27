import type {
  MultiplierSquareClass,
  SymplecticPrimaryType,
  SymplecticSelfDualPrimaryType,
} from '../../catalogs/SymplecticClassTypes.js';
import type { EigenvalueExpression } from '../../symbolic/ExpressionTypes.js';
import type { OrdinaryPolynomial } from '../Types.js';

/** Rank n means dimension 2n. PSp is the finite image, PGSp the rational adjoint group. */
export type OrdinarySymplecticGroup = {
  readonly kind: 'gsp' | 'psp' | 'pgsp';
  readonly rank: number;
} & ({ readonly characteristic: 2 } | { readonly characteristic: 0; readonly qMod4: 1 | 3 });

/** A marked lift modulo the scalar action indicated by the selected group.
 * A single nonsquare similitude acts on all rooted labels together. */
export interface OrdinarySymplecticClass {
  readonly kind: 'symplectic-class';
  readonly multiplierSquareClass: MultiplierSquareClass;
  readonly slots: readonly SymplecticPrimaryType[];
  readonly tracePairs: readonly (readonly EigenvalueExpression[])[];
  readonly selfDual: readonly SymplecticSelfDualPrimaryType[];
  /** Simultaneously equivalent tuples in selfDual order. PSp retains individual Sp marks. */
  readonly representatives: readonly (readonly string[])[];
  /** Stabilizer in the scalar kernel of the chosen quotient, including the Jordan decorations. */
  readonly scalarOrder: 1 | 2;
  /** Whether negation preserves the rooted tuple in an odd projective quotient. */
  readonly selfDualFixed?: boolean;
}

/** Integral numerator of a dependent projective similitude exponent b = (constant − sum weights[i] k[i])/2. */
export interface OrdinaryMultiplierSolution {
  readonly solution: 0 | 1;
  readonly constant: OrdinaryPolynomial;
  readonly weights: readonly number[];
}

/** One return orbit per free determinant. Quadratic +1 selects even k and −1 odd k.
 * In a unitary similitude block the modulus-th power of its generator is omega^multiplierPower. */
export interface OrdinarySymplecticSlot extends SymplecticPrimaryType {
  readonly quadratic?: 1 | -1;
  readonly multiplierPower?: number;
}

/** Fixed dual symbols appear in marks. The scalar exponent is offset + weights·k + 2b.
 * In PSp omit 2b and take the exponent modulo two. */
export interface OrdinarySymplecticDual {
  readonly kind: 'symplectic-dual';
  readonly slots: readonly OrdinarySymplecticSlot[];
  readonly negative?: {
    readonly rank: number;
    readonly sign: 1 | -1;
    readonly degenerate: boolean;
  };
  readonly offset: OrdinaryPolynomial;
  readonly weights: readonly number[];
  /** Number of multiplier twists stabilizing the row of GSp. */
  readonly twistStabilizer?: 1 | 2;
  /** PGSp in odd characteristic. The caller supplies only the free determinants. */
  readonly multiplier?: OrdinaryMultiplierSolution;
}
