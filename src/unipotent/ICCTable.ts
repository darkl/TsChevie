import type { ValuePolynomial } from '../algebra/RationalLaurentPolynomial.js';
import type { Matrix } from '../algebra/Matrix.js';
import type { RootDatum } from '../rootdata/RootDatum.js';
import type { RootDatumCoset } from '../rootdata/RootDatumCoset.js';
import { finiteField } from './FiniteField.js';
import type {
  ICCIndexing,
  ICCNumericMatrix,
  ICCPolynomialMatrix,
  ICCSeriesData,
  NumericICCTable,
} from './ICCTypes.js';
import { typeAICCProvider } from './TypeAICC.js';
import { UnipotentClasses, unipotentClasses, type ValueInput } from './UnipotentValues.js';

type ICCProvider = (uc: UnipotentClasses, series: number) => ICCSeriesData;
const providers: ReadonlyMap<string, ICCProvider> = new Map([
  ['A', typeAICCProvider],
  ['torus', typeAICCProvider],
]);

function classRecord(input: ValueInput): UnipotentClasses {
  if (input instanceof UnipotentClasses) {
    return input;
  }

  return unipotentClasses(input);
}

function numericMatrix(matrix: ICCPolynomialMatrix, q: bigint): ICCNumericMatrix {
  return Object.freeze(
    matrix.map((row) =>
      Object.freeze(row.map((value: ValuePolynomial) => value.evaluate(q).toBigInt())),
    ),
  );
}

/**
 * Intersection-cohomology transition and pairing matrices for one Springer series.
 * Split type A with connected center and tori use the principal series 0.
 * The stored orientation is P[y][x]: the coefficient of Y_y in X_x. Both axes
 * retain relative Weyl-character order; CHEVIE's formatted display transposes P.
 * L is the unnormalized Y-pairing and omega=P^T*L*P. Construction shares the
 * Green factorization, independently of Green and unipotent row transforms.
 */
export class ICCTable implements ICCIndexing {
  /** Input geometric class record and its defining-characteristic selection. */
  readonly uc: UnipotentClasses;
  /** Full input root datum, retaining the character lattice and central torus. */
  readonly group: RootDatum;
  /** Original ambient Frobenius coset when supplied, including its central action. */
  readonly coset?: RootDatumCoset;
  /** Zero-based Springer-series index; the connected-center type-A series is 0. */
  readonly series: number;
  /** Defining prime from uc, or 0 for generic-characteristic data. */
  readonly characteristic: number;
  /** P[y][x], the coefficient of Y_y in X_x, with unit diagonal in split A. */
  readonly scalar: ICCPolynomialMatrix;
  /** Unnormalized Y-pairing; diagonal class sizes for connected-center split A. */
  readonly L: ICCPolynomialMatrix;
  /** X-pairing P^T*L*P; includes the q^N normalization, N the number of positive roots. */
  readonly omega: ICCPolynomialMatrix;
  /** Pairs [geometric class, component character], in relative Weyl-character order. */
  readonly localSystems: ICCIndexing['localSystems'];
  /** Springer-fiber dimensions parallel to localSystems. */
  readonly dimBu: readonly number[];
  /** Equal-dimBu index blocks in decreasing dimension, stable within each block. */
  readonly blocks: ICCIndexing['blocks'];
  /** Y-function labels: scalar rows and both L axes. */
  readonly rowNames: readonly string[];
  /** Relative Weyl-character labels: scalar columns and both omega axes. */
  readonly columnNames: readonly string[];
  /** Geometric partitions indexed by uc.classes; localSystems maps matrix indices to them. */
  readonly classPartitions: Matrix;
  /** Semisimple rank of the relative Weyl group. */
  readonly relativeRank: number;
  /** Relative Cartan matrix in its simple-root order. */
  readonly relativeCartan: Matrix;
  /** Input simple-root indices of the cuspidal Levi; empty for the principal series. */
  readonly levi: readonly number[];

  /**
   * Select an ICC series from a root datum, Coxeter group's adjoint datum or class record.
   * Pass unipotentClasses(group,p) to retain a defining-characteristic choice.
   * Connected-center split A includes GL/PGL, equivalent integral lattices and
   * central tori whose Frobenius fixes every root. Matrices are immutable and
   * computed once per natural degree; use iccTable to cache the whole record.
   * @throws RangeError for an invalid series index, disconnected center, graph twist or unsupported family.
   */
  constructor(input: ValueInput, series: number = 0) {
    if (!Number.isSafeInteger(series) || series < 0) {
      throw new RangeError('ICC series index must be a nonnegative safe integer');
    }

    const uc = classRecord(input);
    const create = providers.get(uc.group.components[0]?.type ?? 'torus');

    if (uc.group.components.length > 1 || create === undefined) {
      throw new RangeError('ICC tables support connected-center split type A and tori');
    }

    const data = create(uc, series);
    this.uc = uc;
    this.group = uc.group;

    if (uc.coset !== undefined) {
      this.coset = uc.coset;
    }

    this.series = series;
    this.characteristic = uc.characteristic;
    this.scalar = data.scalar;
    this.L = data.L;
    this.omega = data.omega;
    this.localSystems = data.localSystems;
    this.dimBu = data.dimBu;
    this.blocks = data.blocks;
    this.rowNames = data.rowNames;
    this.columnNames = data.columnNames;
    this.classPartitions = data.classPartitions;
    this.relativeRank = data.relativeRank;
    this.relativeCartan = data.relativeCartan;
    this.levi = data.levi;
    Object.freeze(this);
  }

  /**
   * Substitute a prime power q exactly, returning immutable bigint matrices and the same indexing.
   * The field characteristic must match uc.characteristic when that prime was fixed.
   * This evaluates the cached polynomials and performs no factorization or row transform.
   * @throws RangeError for a non-prime-power field size, characteristic mismatch or nonintegral entry.
   * @example iccTable(rootdatum("gl",4)).specialize(2).scalar[0][1]; // 7n
   */
  specialize(q: number | bigint): NumericICCTable {
    const field = finiteField(q, this.characteristic);

    const { coset, ...indexing } = this;
    let result: NumericICCTable = {
      ...indexing,
      fieldSize: field.q,
      characteristic: field.characteristic,
      frobeniusPower: field.exponent,
      scalar: numericMatrix(this.scalar, field.q),
      L: numericMatrix(this.L, field.q),
      omega: numericMatrix(this.omega, field.q),
    };

    if (coset !== undefined) {
      result = { ...result, coset };
    }

    return Object.freeze(result);
  }
}

const cache = new WeakMap<UnipotentClasses, Map<number, ICCTable>>();

/**
 * Return cached ICC transition and pairing matrices for connected-center split type A or a torus.
 * series is zero based and defaults to the principal series 0. scalar[y][x]
 * expands X_x in the Y basis; L sums Y-pairings over all group elements, and
 * omega=transpose(scalar)*L*scalar. Use localSystems to find the geometric support
 * of each row. Pass a class record to select its characteristic explicitly.
 * Equivalent forms share their mathematical factors while retaining the input datum and Frobenius.
 * @throws RangeError for unsupported forms, graph twists or series indices.
 * @example iccTable(rootdatum("gl",4)).scalar[0][1].toString(); // "q^2 + q + 1"
 */
export function iccTable(input: ValueInput, series: number = 0): ICCTable {
  const uc = classRecord(input);
  let tables = cache.get(uc);
  let result = tables?.get(series);

  if (result === undefined) {
    result = new ICCTable(uc, series);

    if (tables === undefined) {
      tables = new Map<number, ICCTable>();
      cache.set(uc, tables);
    }

    tables.set(series, result);
  }

  return result;
}
