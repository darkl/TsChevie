import type { ValuePolynomial } from '../algebra/RationalLaurentPolynomial.js';
import type { Matrix } from '../algebra/Matrix.js';
import type { RootDatum } from '../rootdata/RootDatum.js';
import type { RootDatumCoset } from '../rootdata/RootDatumCoset.js';
import type { UnipotentClasses } from './UnipotentValues.js';
import type { FiniteField } from './FiniteField.js';
import type { CentralCharacterValue } from './UnipotentFamily.js';

/** Immutable exact rational Laurent-polynomial matrix in q. */
export type ICCPolynomialMatrix = readonly (readonly ValuePolynomial[])[];

/** Immutable integral matrix obtained by exact finite-field specialization. */
export type ICCNumericMatrix = readonly (readonly bigint[])[];

/** Select the Frobenius-stable Springer-series catalog at a finite field. */
export interface ICCTableOptions {
  /**
   * Prime-power q used to select stable central characters: d divides q-1 in
   * split A and q+1 in unitary A. Matrices remain symbolic in q. Omission uses
   * CHEVIE's formal q=1 catalog, including every geometric series in split A.
   * Split B/C catalogs are fixed within their characteristic branch; a constructor
   * field is validated against that branch while the matrices remain symbolic.
   * Split Spin D with geometric center C4 selects its fixed phases by q modulo
   * four. Order-two Spin D composes q with the graph action: odd-rank faithful
   * phases are fixed at q=3 mod 4, and formal q=1 keeps the graph-fixed phases.
   * Other split-D forms and triality D4 keep a fixed catalog in each
   * characteristic branch; triality has one odd-characteristic series and two
   * characteristic-two series. Select the latter with a class record at p=2.
   * Kernel-preserving D4 half-spin has two stable series at every odd field;
   * its constructor field can specialize across odd q congruence classes.
   * Good-characteristic split F4 has a fixed principal/sign catalog; a field
   * is validated against p>3 and the explicit class record characteristic.
   */
  readonly fieldSize?: number | bigint;
}

/** Indexing shared by the transition matrix and the two ICC pairings. */
export interface ICCIndexing {
  /** Input class record, retaining the defining-characteristic selection. */
  readonly uc: UnipotentClasses;
  /** Original integral root datum, including all central directions. */
  readonly group: RootDatum;
  /** Original ambient Frobenius coset, when supplied. */
  readonly coset?: RootDatumCoset;
  /** Zero-based generalized Springer-series index; the principal series is 0. */
  readonly series: number;
  /** Number of Springer series in the selected Frobenius-stable catalog. */
  readonly seriesCount: number;
  /** Constructor field selecting the stable-series catalog; absent for formal q=1. */
  readonly fieldBranch?: bigint;
  /** Values on the fixed simply connected central generators; empty for a torus. */
  readonly centralCharacter: readonly CentralCharacterValue[];
  /** Local systems [geometric class, component character], in relative Weyl-character order. */
  readonly localSystems: readonly (readonly [geometricClass: number, componentCharacter: number])[];
  /** Dimensions of Springer fibers, parallel to localSystems. */
  readonly dimBu: readonly number[];
  /** Equal-dimBu index blocks, in decreasing dimension and stable within each block. */
  readonly blocks: readonly (readonly number[])[];
  /** Y-function class labels, indexing scalar rows and both L axes. */
  readonly rowNames: readonly string[];
  /** Relative Weyl-character labels, indexing scalar columns and both omega axes. */
  readonly columnNames: readonly string[];
  /** Geometric class partitions, indexed by uc.classes rather than rational columns. */
  readonly classPartitions: Matrix;
  /** Semisimple rank of the relative Weyl group. */
  readonly relativeRank: number;
  /** Relative Cartan matrix in its simple-root order. */
  readonly relativeCartan: Matrix;
  /** Permutation of the relative simple roots; omission denotes the identity. */
  readonly relativeFrobenius?: readonly number[];
  /** Cuspidal Levi subset in increasing input-root indices; empty for the principal series. */
  readonly levi: readonly number[];
}

/** Exact numerical ICC matrices, preserving the symbolic record's indexing and input. */
export interface NumericICCTable extends ICCIndexing {
  /** Prime-power field size q, stored as bigint. */
  readonly fieldSize: bigint;
  /** Defining prime p of this specialization. */
  readonly characteristic: number;
  /** Positive exponent f in q=p^f. */
  readonly frobeniusPower: number;
  /** P[y][x], the coefficient of Y_y in X_x. */
  readonly scalar: ICCNumericMatrix;
  /** Stored CHEVIE local-system pairing; the principal type-A diagonal contains class sizes. */
  readonly L: ICCNumericMatrix;
  /** Stored X-pairing P^T*L*P, with the relative-series q-power normalization. */
  readonly omega: ICCNumericMatrix;
}

/** Family data before the public boundary attaches the original input record. */
export interface ICCSeriesData {
  readonly seriesCount: number;
  readonly fieldBranch?: bigint;
  /** Validate specialization against the family's central action and selected catalog. */
  readonly validateField: (field: FiniteField) => void;
  readonly centralCharacter: readonly CentralCharacterValue[];
  readonly localSystems: ICCIndexing['localSystems'];
  readonly dimBu: readonly number[];
  readonly blocks: ICCIndexing['blocks'];
  readonly rowNames: readonly string[];
  readonly columnNames: readonly string[];
  readonly classPartitions: Matrix;
  readonly relativeRank: number;
  readonly relativeCartan: Matrix;
  readonly relativeFrobenius?: readonly number[];
  readonly levi: readonly number[];
  readonly scalar: ICCPolynomialMatrix;
  readonly L: ICCPolynomialMatrix;
  readonly omega: ICCPolynomialMatrix;
}
