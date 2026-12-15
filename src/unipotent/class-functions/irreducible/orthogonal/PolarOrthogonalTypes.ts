import type { RootDatum } from '../../../../rootdata/RootDatum.js';
import type { RootDatumCoset } from '../../../../rootdata/RootDatumCoset.js';
import type { SymbolicClassCondition } from '../../symbolic/SymbolicElementTypes.js';
import type { SymplecticSemisimpleCycleParameter } from '../../symbolic/ConstrainedExpressionTypes.js';
import type { SymplecticJordanCharacter } from '../even-symplectic/EvenCharacterTypes.js';

/** A rational SO_(2n+1) class at even q, marked by its symplectic polar quotient. */
export interface OddOrthogonalPolarParameter {
  readonly kind: 'odd-orthogonal';
  readonly stratum: 'polar-quotient';
  /** Complete Sp_(2n) class, with characteristic-two rational labels and multiplier one. */
  readonly quotient: SymplecticSemisimpleCycleParameter;
}

/**
 * Pullback of an ordinary Sp_(2n) row through the finite polar-quotient isomorphism.
 * The residual index is unchanged in unipotentCharacters(rootdatum('sp',2*r)).
 * GL/unitary partitions and determinant exponents keep their eigenvalue coordinates.
 */
export interface OddOrthogonalPolarCharacter
  extends Pick<SymplecticJordanCharacter, 'residual' | 'factors'> {
  readonly characteristic: 2;
}

/** Jordan data on the 1-eigenspace, including the nonsingular polar radical line. */
export interface OddOrthogonalPolarFixedSpace {
  /** Half the dimension of the symplectic 1-eigenspace. Zero leaves just the radical line. */
  readonly rank: number;
  /** Jordan partition on the symplectic quotient. */
  readonly quotientPartition: readonly number[];
  /** Natural odd-dimensional partition, obtained by adjoining one part of size one. */
  readonly partition: readonly number[];
  /** Exact rational Sp label, also used by the native characteristic-two SO class provider. */
  readonly label?: string;
  /** Geometric support in the characteristic-two Sp class provider. */
  readonly geometricClassIndex?: number;
  /** Original rational component index, with no fusion. */
  readonly componentRepresentative?: number;
}

/** Field-free translation of one rational quotient class into the odd orthogonal vector group. */
export interface OddOrthogonalPolarClass {
  readonly group: RootDatum;
  readonly coset?: RootDatumCoset;
  /** Canonical symplectic datum used for evaluation; the original SO datum remains in group. */
  readonly quotientGroup: RootDatum;
  readonly parameter: OddOrthogonalPolarParameter;
  readonly radicalDimension: 1;
  readonly oneEigenspace: OddOrthogonalPolarFixedSpace;
  /** Characteristic and supplied eigenvalue constraints, independent of any character value. */
  readonly conditions: readonly SymbolicClassCondition[];
}
