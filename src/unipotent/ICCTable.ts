import type { ValuePolynomial } from '../algebra/RationalLaurentPolynomial.js';
import type { Matrix } from '../algebra/Matrix.js';
import type { RootDatum } from '../rootdata/RootDatum.js';
import type { RootDatumCoset } from '../rootdata/RootDatumCoset.js';
import { finiteField } from './FiniteField.js';
import type { CentralCharacterValue } from './UnipotentFamily.js';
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
 * Split type A includes every isogeny and its prime-to-characteristic central series;
 * tori have the principal series 0.
 * The stored orientation is P[y][x]: the coefficient of Y_y in X_x. Both axes
 * retain relative Weyl-character order; CHEVIE's formatted display transposes P.
 * L retains CHEVIE's relative-series pairing and omega=P^T*L*P. Its principal
 * split-A diagonal gives the class sizes. Construction shares the
 * Green factorization, independently of Green and unipotent row transforms.
 */
export class ICCTable implements ICCIndexing {
  /** Input geometric class record and its defining-characteristic selection. */
  readonly uc: UnipotentClasses;
  /** Full input root datum, retaining the character lattice and central torus. */
  readonly group: RootDatum;
  /** Original ambient Frobenius coset when supplied, including its central action. */
  readonly coset?: RootDatumCoset;
  /** Zero-based Springer-series index; the principal series is 0. */
  readonly series: number;
  /** Number of geometric Springer series for this isogeny and defining characteristic. */
  readonly seriesCount: number;
  /** Exact values on the fixed simply connected central generators; empty for a torus. */
  readonly centralCharacter: readonly CentralCharacterValue[];
  /** Defining prime from uc, or 0 for generic-characteristic data. */
  readonly characteristic: number;
  /** P[y][x], the coefficient of Y_y in X_x, with unit diagonal in split A. */
  readonly scalar: ICCPolynomialMatrix;
  /** Stored CHEVIE local-system pairing; the principal split-A diagonal gives class sizes. */
  readonly L: ICCPolynomialMatrix;
  /** Stored X-pairing P^T*L*P; includes q^(N+relativeRank-semisimpleRank) in split A. */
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
  /** Cuspidal Levi subset in increasing input-root indices; empty for the principal series. */
  readonly levi: readonly number[];

  /**
   * Select an ICC series from a root datum, Coxeter group's adjoint datum or class record.
   * Pass unipotentClasses(group,p) to retain a defining-characteristic choice.
   * Split A includes GL/PGL, SL and intermediate isogenies, equivalent integral
   * lattices and central tori whose Frobenius fixes every root. Primitive central
   * characters use prime-power divisor order, then increasing primitive exponent,
   * after removing the defining-prime part.
   * Relative Green factors are cached by reduced degree, and normalized matrices
   * are shared by central-character order. Use iccTable to cache the whole immutable record.
   * @throws RangeError for an invalid series index, graph twist or unsupported family.
   */
  constructor(input: ValueInput, series: number = 0) {
    if (!Number.isSafeInteger(series) || series < 0) {
      throw new RangeError('ICC series index must be a nonnegative safe integer');
    }

    const uc = classRecord(input);
    const create = providers.get(uc.group.components[0]?.type ?? 'torus');

    if (uc.group.components.length > 1 || create === undefined) {
      throw new RangeError('ICC tables support split type A and tori');
    }

    const data = create(uc, series);
    this.uc = uc;
    this.group = uc.group;

    if (uc.coset !== undefined) {
      this.coset = uc.coset;
    }

    this.series = series;
    this.seriesCount = data.seriesCount;
    this.centralCharacter = data.centralCharacter;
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
   * The selected central character must be Frobenius-stable, so its order divides q-1.
   * Indexing and the original class record are retained; use a class record with p
   * to request its characteristic-dependent component groups before specialization.
   * This evaluates the cached polynomials and performs no factorization or row transform.
   * @throws RangeError for a non-prime-power field size, characteristic mismatch, nonstable central character or nonintegral entry.
   * @example iccTable(rootdatum("gl",4)).specialize(2).scalar[0][1]; // 7n
   */
  specialize(q: number | bigint): NumericICCTable {
    const field = finiteField(q, this.characteristic);

    for (const character of this.centralCharacter) {
      if ((field.q - 1n) % BigInt(character.order) !== 0n) {
        throw new RangeError(
          'The ICC central character must be Frobenius-stable: its order must divide q-1',
        );
      }
    }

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
 * Return cached ICC transition and pairing matrices for every split type-A isogeny or a torus.
 * series is zero based and defaults to the principal series 0; seriesCount gives its range.
 * scalar[y][x]
 * expands X_x in the Y basis; L retains CHEVIE's relative-series normalization, and
 * omega=transpose(scalar)*L*scalar. Use localSystems to find the geometric support
 * of each row. centralCharacter distinguishes primitive central phases.
 * Pass a class record to select its characteristic explicitly.
 * Equivalent forms share their mathematical factors while retaining the input datum and Frobenius.
 * @throws RangeError for unsupported forms, graph twists or series indices.
 * @example iccTable(rootdatum("gl",4)).scalar[0][1].toString(); // "q^2 + q + 1"
 * @example iccTable(rootdatum("slmod",4,2),1).scalar[0][1].toString(); // "q"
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
