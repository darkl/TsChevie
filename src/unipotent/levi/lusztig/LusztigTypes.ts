import type { Matrix } from '../../../algebra/Matrix.js';
import type { LaurentPolynomial } from '../../../algebra/LaurentPolynomial.js';
import type { ValuePolynomial } from '../../../algebra/RationalLaurentPolynomial.js';
import type { RootDatum } from '../../../rootdata/RootDatum.js';
import type { RootDatumCoset } from '../../../rootdata/RootDatumCoset.js';
import type {
  HarishChandraInput,
  HarishChandraDirection,
  HarishChandraMatrix,
  HarishChandraCharacter,
} from '../harish-chandra/HarishChandraTypes.js';
import type {
  ProductCharacterParameter,
  UnipotentCharacter,
} from '../../UnipotentCharacterTypes.js';

/** Split A/B/C/D, unitary A, order-two D or triality D4 datum or ordinary Frobenius coset, including interchanging D2, split SO4 coupled quotients, central directions and certified fixed/cyclic independent factors, explicit ordinary products, or a Coxeter datum. */
export type LusztigInput = HarishChandraInput;
/** Direction in the orthonormal unipotent-character bases; restriction is the exact adjoint. */
export type LusztigDirection = HarishChandraDirection;
/** Immutable signed integer coefficients with source rows and target columns. */
export type LusztigMatrix = HarishChandraMatrix;
/** Ambient partition, symbol or actual Harish-Chandra label, or rational-Levi tensor parameter, with degrees in the original q. */
export type LusztigCharacter = HarishChandraCharacter;

/** One rational GL_m(q^d) or U_m(q^d) character factor arising from a Frobenius cycle of geometric blocks. */
export interface RationalLeviFactor {
  /** Zero-based character-model blocks, starting at the lowest and following the return row action. A cyclic ambient factor uses its representative model. */
  readonly blocks: readonly number[];
  /** Common geometric block size m; a singleton block contributes an Id character. */
  readonly size: number;
  /** Total field extension degree d, including the ambient factor orbit; generic degrees are evaluated at q^d. */
  readonly extensionDegree: number;
  /** True for U_m(q^d), from a negative classical block cycle or odd unitary-A cycle; omission means split GL_m(q^d). */
  readonly unitary?: true;
}

/** Cached family data for both Lusztig adjoint directions, independent of value-table construction. */
export interface LusztigData {
  readonly group: RootDatum;
  readonly coset?: RootDatumCoset;
  readonly levi: RootDatum;
  readonly leviCoset: RootDatumCoset;
  readonly leviSimpleRoots: readonly number[];
  readonly twistWord: readonly number[];
  readonly chain: readonly number[];
  readonly classicalRank?: number;
  readonly classicalRoots?: readonly number[];
  readonly blockSizes: readonly number[];
  readonly blockRoots: Matrix;
  readonly factors: readonly RationalLeviFactor[];
  readonly leviCharacters: readonly UnipotentCharacter<ProductCharacterParameter>[];
  readonly groupCharacters: readonly HarishChandraCharacter[];
  readonly scalar: LusztigMatrix;
  readonly degreeIndex: LaurentPolynomial;
  readonly inducedDegrees: readonly ValuePolynomial[];
}
