import type { RootDatum } from '../../../../rootdata/RootDatum.js';
import type { RootDatumCoset } from '../../../../rootdata/RootDatumCoset.js';
import type { ValuePolynomial } from '../../../../algebra/RationalLaurentPolynomial.js';
import type {
  SymplecticSemisimpleCycleParameter,
  SymbolicSelfDualUnipotentOrbit,
} from '../../symbolic/ConstrainedExpressionTypes.js';
import type { SymbolicClassCondition } from '../../symbolic/SymbolicElementTypes.js';
import type { DeligneLusztigExpressionSpecialization } from '../../symbolic/ExpressionTypes.js';
import type {
  NumericUnipotentCharacterValues,
  UnipotentCharacterValueCondition,
} from '../UnipotentCharacterValueTypes.js';
import type {
  UnipotentCharacter,
  SymbolCharacterParameter,
  PartitionCharacterParameter,
} from '../../../UnipotentCharacterTypes.js';

import type { ProjectiveSymplecticFormulaParameter } from '../../catalogs/projective/ProjectiveSymplecticExpressions.js';
import type { ProjectiveSymplecticClassInfo } from '../../catalogs/projective/ProjectiveSymplecticTypes.js';
import type { ProjectiveSymplecticJordanInfo } from '../../catalogs/projective/ProjectiveSymplecticJordanTypes.js';

/** A covering Jordan class or a marked rational class in the original adjoint lattice. */
export type SymplecticJordanValueParameter =
  | SymplecticSemisimpleCycleParameter
  | ProjectiveSymplecticFormulaParameter;

/** Field and eigenvalue choices, applied only after the q-symbolic row vector is constructed. */
export type SymplecticUnipotentValueSpecialization = Pick<
  DeligneLusztigExpressionSpecialization,
  'fieldSize' | 'eigenvalues'
>;

/** Original catalog parameters, including the type-A partition at the C1/A1 boundary. */
export type SymplecticUnipotentCharacterParameter =
  | SymbolCharacterParameter
  | PartitionCharacterParameter;

/** An actual unipotent catalog record with its original symbol or partition metadata. */
export type SymplecticUnipotentCharacterRecord =
  UnipotentCharacter<SymplecticUnipotentCharacterParameter>;

/** Actual unipotent values on a supplied symplectic Jordan class in its original form. */
export interface SymplecticJordanValueData {
  readonly group: RootDatum;
  readonly coset?: RootDatumCoset;
  /** Normalized covering marks, without changing the caller's group or rational labels. */
  readonly parameter: SymplecticSemisimpleCycleParameter;
  /** Zero selects odd characteristic; two selects characteristic two. */
  readonly characteristic: 0 | 2;
  /** One simultaneous similitude action; representatives do not contribute extra summands. */
  readonly selfDualUnipotentOrbit?: SymbolicSelfDualUnipotentOrbit;
  /** Original adjoint family selection, when supplied through the PGSp catalog. */
  readonly projectiveParameter?: ProjectiveSymplecticFormulaParameter;
  /** Rational family availability, separate from the value and its symbolic class conditions. */
  readonly classInfo?: ProjectiveSymplecticClassInfo | ProjectiveSymplecticJordanInfo;
  readonly characters: readonly SymplecticUnipotentCharacterRecord[];
  readonly characterIndices: readonly number[];
  readonly scalar: readonly ValuePolynomial[];
  readonly uniform: readonly ValuePolynomial[];
  readonly almost: readonly ValuePolynomial[];
  /** Class existence conditions, separate from validity of the comparison formula. */
  readonly classConditions: readonly SymbolicClassCondition[];
  /** Exact hypotheses under which the returned ordinary values are certified. */
  readonly conditions: readonly UnipotentCharacterValueCondition[];
}

/** Numeric values have the same row order as the immutable symbolic catalog. */
export type SpecializedSymplecticJordanValues = NumericUnipotentCharacterValues;
