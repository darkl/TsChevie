import type { RationalLeviFactor } from '../lusztig/LusztigTypes.js';
import type { RootDatumProduct } from '../../../rootdata/RootDatumProduct.js';
import type { Coxeter } from '../../../coxeter/Coxeter.js';
import type { RootDatum } from '../../../rootdata/RootDatum.js';
import type { RootDatumCoset } from '../../../rootdata/RootDatumCoset.js';
import type { Matrix } from '../../../algebra/Matrix.js';
import type { LaurentPolynomial } from '../../../algebra/LaurentPolynomial.js';
import type { ValuePolynomial } from '../../../algebra/RationalLaurentPolynomial.js';
import type {
  PartitionCharacterParameter,
  SymbolCharacterParameter,
  HarishChandraCharacterParameter,
  ProductCharacterParameter,
  UnipotentCharacter,
} from '../../UnipotentCharacterTypes.js';

/** Split A/B/C/D, unitary A, order-two D or triality D4 datum/coset, including interchanging D2, split SO4 coupled quotients, central directions and certified fixed/cyclic independent factors, explicit ordinary products, or a Coxeter adjoint datum. */
export type HarishChandraInput = RootDatum | RootDatumCoset | RootDatumProduct | Coxeter;
/** Direction of the exact adjoint maps between the Levi and ambient irreducible bases. */
export type HarishChandraDirection = 'induction' | 'restriction';
/** Immutable integral multiplicities with source-character rows and target-character columns. */
export type HarishChandraMatrix = readonly (readonly bigint[])[];
/** An ambient partition, symbol or actual Harish-Chandra label, or a Levi tensor parameter, with exact rational degrees. */
export type HarishChandraCharacter = UnipotentCharacter<
  | PartitionCharacterParameter
  | SymbolCharacterParameter
  | HarishChandraCharacterParameter
  | ProductCharacterParameter
>;

/** Family data shared by both adjoint table directions; no value tables are involved. */
export interface HarishChandraData {
  readonly group: RootDatum;
  readonly coset?: RootDatumCoset;
  readonly levi: RootDatum;
  readonly leviCoset?: RootDatumCoset;
  readonly leviSimpleRoots: readonly number[];
  readonly chain: readonly number[];
  readonly blockSizes: readonly number[];
  readonly blockRoots: Matrix;
  readonly classicalRank?: number;
  readonly classicalRoots?: readonly number[];
  readonly forkOrientation?: 0 | 1;
  readonly factors?: readonly RationalLeviFactor[];
  readonly leviCharacters: readonly UnipotentCharacter<ProductCharacterParameter>[];
  readonly groupCharacters: readonly HarishChandraCharacter[];
  readonly scalar: HarishChandraMatrix;
  readonly parabolicIndex: LaurentPolynomial;
  readonly inducedDegrees: readonly ValuePolynomial[];
}
