import { unipotentFamilyType } from '../FamilyType.js';
import type { Matrix } from '../../algebra/Matrix.js';
import type { ValuePolynomial } from '../../algebra/RationalLaurentPolynomial.js';
import type { RootDatum } from '../../rootdata/RootDatum.js';
import type { RootDatumCoset } from '../../rootdata/RootDatumCoset.js';
import { finiteField, type FiniteField } from '../FiniteField.js';
import { typeAICCProvider } from '../type-a/TypeAICC.js';
import type { CentralCharacterValue } from '../UnipotentFamily.js';
import { familyExactICCProvider, familyICCProvider } from './ClassProviders.js';
import { exactICCRecord, liftICCData } from './ExactICC.js';
import type {
  ExactICCSeriesData,
  ExactICCTableOptions,
  ExactSymbolicICCTable,
  ICCIndexing,
  ICCNumericMatrix,
  ICCPolynomialMatrix,
  ICCSeriesData,
  ICCTableOptions,
  NumericICCTable,
} from './ICCTypes.js';
import { UnipotentClasses, unipotentClasses } from './UnipotentClasses.js';
import type { ValueInput } from './ValueTableTypes.js';

type ICCProvider = (
  uc: UnipotentClasses,
  series: number,
  options: ICCTableOptions,
) => ICCSeriesData;
const providers: ReadonlyMap<string, ICCProvider> = new Map([
  ['product', familyICCProvider],
  ['A', typeAICCProvider],
  ['torus', typeAICCProvider],
  ['B', familyICCProvider],
  ['C', familyICCProvider],
  ['D', familyICCProvider],
  ['so4', familyICCProvider],
  ['twistedD2', familyICCProvider],
  ['F', familyICCProvider],
]);

function seriesData(uc: UnipotentClasses, series: number, options: ICCTableOptions): ICCSeriesData {
  let key = unipotentFamilyType(uc.group, uc.coset);

  if (uc.productFrobenius !== undefined) {
    key = 'product';
  }

  const create = providers.get(key);

  if (create === undefined) {
    throw new RangeError(
      'ICC tables support split and unitary type A, split B/C/D, order-two D, triality D4, split/Ree F4, and tori',
    );
  }

  return create(uc, series, options);
}

/** Reuse exact family factors and their validator without constructing or evaluating a public table. */
export function exactICCSeriesData(
  uc: UnipotentClasses,
  series: number,
  options: ICCTableOptions,
): ExactICCSeriesData {
  return (
    familyExactICCProvider(uc, series, options) ?? liftICCData(seriesData(uc, series, options))
  );
}

function classRecord(input: ValueInput): UnipotentClasses {
  if (input instanceof UnipotentClasses) {
    return input;
  }

  return unipotentClasses(input);
}

function validateSeries(series: number): void {
  if (!Number.isSafeInteger(series) || series < 0) {
    throw new RangeError('ICC series index must be a nonnegative safe integer');
  }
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
 * Split/unitary A, split B/C/D and tori support their stable Springer series.
 * Order-two D in ranks at least four (including kernel-preserving D4
 * half-spin involutions) and triality support both characteristic branches.
 * Split F4 supplies every characteristic-specific
 * Springer series, including the S3 sign singleton and relative B2 block in p=2.
 * Ree F4 principal and singleton matrices use this rational API; iccTable with
 * exact:true retains the relative Suzuki B2 sqrt(Q) transitions and pairings.
 * The record preserves the input lattice, ambient Frobenius and geometric
 * component indices. Preferred relative frames and Levi indices come from the
 * selected family provider.
 * The stored orientation is P[y][x]: the coefficient of Y_y in X_x. Both axes
 * retain relative Weyl-character order; CHEVIE's formatted display transposes P.
 * L retains CHEVIE's relative-series pairing and omega=P^T*L*P. Its principal
 * type-A diagonal gives the class sizes. B/C retains its component-character
 * pairing and uses the same relative-series q-power convention. Construction
 * shares the Green factorization independently of Green and unipotent row transforms.
 * Odd twisted D2 retains swapping relative Frobenius and full geometric Spin indices.
 * Split SO4 transports the D2 factors to native A1 x A1 order on the coupled lattice.
 * Certified products tensor cached P, L and omega within each Cartesian series tuple;
 * localSystems keeps tensor geometric component indices, and shifts add factorwise.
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
  /** Number of Springer series in the selected Frobenius-stable catalog. */
  readonly seriesCount: number;
  /** Constructor field selecting the stable catalog; absent for formal q=1. */
  readonly fieldBranch?: bigint;
  /** Exact values on the fixed simply connected central generators; empty for a torus. */
  readonly centralCharacter: readonly CentralCharacterValue[];
  /** Defining prime from uc, or 0 for generic-characteristic data. */
  readonly characteristic: number;
  /** P[y][x], the coefficient of Y_y in X_x, with unit diagonal. */
  readonly scalar: ICCPolynomialMatrix;
  /** Stored CHEVIE local-system pairing; the principal type-A diagonal gives class sizes. */
  readonly L: ICCPolynomialMatrix;
  /** Stored X-pairing P^T*L*P; includes q^(N+relativeRank-semisimpleRank) for split families. */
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
  /** Relative simple-root permutation; omission denotes the identity. */
  readonly relativeFrobenius?: readonly number[];
  /** Cuspidal Levi subset in increasing input-root indices; empty for the principal series. */
  readonly levi: readonly number[];

  readonly #validateField: (field: FiniteField) => void;

  /**
   * Select an ICC series from a root datum, Coxeter group's adjoint datum or class record.
   * Pass unipotentClasses(group,p) to retain a defining-characteristic choice.
   * The principal series is 0; later indices follow the selected family's
   * stable catalog. Matrix axes use relative Weyl-character order. localSystems
   * maps those axes to the original geometric class and component-character
   * indices, independently of the field's rational-class splitting.
   * In type A, options.fieldSize selects stable central characters using q-1 or
   * q+1; omission uses the formal q=1 catalog. B/C validates the chosen field
   * against its fixed characteristic branch. Odd-rank Spin D selects its C4
   * central characters by q modulo 4 composed with its graph action. Formal q=1
   * keeps all split phases and the graph-fixed phases in the twisted form.
   * Type-A primitive central characters use prime-power divisor order, then increasing
   * primitive exponent, after removing the defining-prime part.
   * Type-A Green factors are cached by reduced degree. B/C/D shares Springer
   * factors by relative Weyl data and support dimensions. Use iccTable to
   * cache the whole immutable record.
   * @throws RangeError for an invalid index/field, unsupported root action or family,
   * or nonrational/half-power coefficients (use iccTable with exact:true).
   */
  constructor(input: ValueInput, series: number = 0, options: ICCTableOptions = {}) {
    validateSeries(series);

    const uc = classRecord(input);
    const data = seriesData(uc, series, options);
    this.#validateField = data.validateField;
    this.uc = uc;
    this.group = uc.group;

    if (uc.coset !== undefined) {
      this.coset = uc.coset;
    }

    this.series = series;
    this.seriesCount = data.seriesCount;

    if (data.fieldBranch !== undefined) {
      this.fieldBranch = data.fieldBranch;
    }

    if (data.relativeFrobenius !== undefined) {
      this.relativeFrobenius = data.relativeFrobenius;
    }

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
   * The selected central character must be Frobenius-stable, so its order divides q-1
   * in split A or q+1 in unitary A. An explicit constructor field also fixes the
   * full stable-series catalog; specialization must stay in that branch. B/C
   * uses its characteristic-specific class record: p=0 denotes the odd branch,
   * while a class record with p=2 selects the even branch. The same characteristic
   * distinction applies to D. Its formal Spin catalog permits specializations
   * fixing the selected character; an explicit constructor field also fixes
   * whether the faithful C4 characters belong to the full catalog.
   * Indexing and the original class record are retained; use a class record with p
   * to request its characteristic-dependent component groups before specialization.
   * This evaluates the cached polynomials and performs no factorization or row transform.
   * @throws RangeError for a non-prime-power field size, characteristic mismatch, nonstable central character or nonintegral entry.
   * @example iccTable(rootdatum("F4"),1).specialize(5).L[0][0]; // 244140625n
   * @example iccTable(rootdatum("gl",4)).specialize(2).scalar[0][1]; // 7n
   */
  specialize(q: number | bigint): NumericICCTable {
    const field = finiteField(q, this.characteristic);

    this.#validateField(field);

    const { coset, fieldBranch, relativeFrobenius, ...indexing } = this;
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

    if (fieldBranch !== undefined) {
      result = { ...result, fieldBranch };
    }

    if (relativeFrobenius !== undefined) {
      result = { ...result, relativeFrobenius };
    }

    return Object.freeze(result);
  }
}

const cache = new WeakMap<UnipotentClasses, Map<string, ICCTable>>();
const exactCache = new WeakMap<UnipotentClasses, Map<string, ExactSymbolicICCTable>>();

/**
 * Return cached ICC transition and pairing matrices for the supported classical forms or a torus.
 * B/C includes PSO/SO/Spin and Sp/PSp/CSp, every nonprincipal Springer series,
 * and the characteristic-two catalog selected by unipotentClasses(group,2).
 * B/C central-torus extensions and root-fixed Frobenius cosets reuse the integral
 * connected-central quotient while retaining the caller's full datum and coset.
 * Split D adds degenerate characters, SO/Spin/half-spin isogenies and central tori.
 * Order-two D adds preferred extensions and relative Frobenius. At p=2
 * use unipotentClasses(group,2) for the epsilon-refined stable supports.
 * Triality D4 includes both graph orientations and its characteristic-two
 * cuspidal series, with the simply connected geometric V4 indices retained.
 * Kernel-preserving D4 half-spin involutions include their faithful B2 series
 * and retain caller-frame geometric indices and central characters.
 * Odd-rank Spin retains its geometric C4 component while selecting stable phases.
 * Split F4 has its full characteristic-specific catalog: 25+1 in good characteristic,
 * 25+1+1+1 in p=3 and 25+1+5+1+1+1+1 in p=2. The F4(a3) sign singleton
 * has scalar1 and L=omega=q^12 in each branch. Ree F4 adds its principal and
 * singleton ICC matrices; exact:true also includes its Suzuki B2 half-powers.
 * series is zero based and defaults to the principal series 0; seriesCount gives its range.
 * scalar[y][x] expands X_x in the Y basis; L retains CHEVIE's relative-series
 * normalization, and
 * omega=transpose(scalar)*L*scalar. Use localSystems to find the geometric support
 * of each row. centralCharacter distinguishes primitive central phases.
 * Pass a class record to select its characteristic explicitly. options.fieldSize
 * selects the stable central-character catalog, while coefficients remain symbolic.
 * Without this option, the formal q=1 catalog selects all split-A series and the
 * unitary series whose central order divides 2. B/C catalogs are stable within
 * their characteristic branch. Split Spin D additionally selects faithful phases
 * by q modulo 4; the order-two graph action composes this with inversion on C4 characters.
 * Formal q=1 keeps graph-fixed phases. localSystems retains geometric indices.
 * Equivalent forms share their mathematical factors while retaining the input datum and Frobenius.
 * @throws RangeError for unsupported root actions/families, invalid indices or fields.
 * @example iccTable(spets(rootdatum("halfspin",8),[0,3,2,1]),1).relativeRank; // 2
 * @example iccTable(unipotentClasses(rootdatum("3D4"),2),1).L[0][0].toString(); // "q^8"
 * @example iccTable(rootdatum("spin-",10),0,{fieldSize:3}).seriesCount; // 6
 * @example iccTable(rootdatum("spin",10),0,{fieldSize:3}).seriesCount; // 2
 * @example iccTable(rootdatum("sp",4),1).L[1][1].toString(); // "q^4 - q^2"
 * @example iccTable(rootdatum("F4"),1).L[0][0].toString(); // "q^12"
 * @example iccTable(unipotentClasses(rootdatum("F4"),2),2).relativeRank; // 2
 * @example iccTable(rootdatum("gl",4)).scalar[0][1].toString(); // "q^2 + q + 1"
 * @example iccTable(rootdatum("slmod",4,2),1).scalar[0][1].toString(); // "q"
 * @example iccTable(rootdatum("su",6),1,{fieldSize:3}).scalar[0][1].toString(); // "-q^3 + q^2"
 */
export function iccTable(input: ValueInput, series?: number, options?: ICCTableOptions): ICCTable;

/**
 * Return ICC matrices with exact cyclotomic coefficients and half-integral field-size powers.
 * The same local-system indices, P[y,x] orientation and P^T*L*P normalization apply.
 * Ree F4 includes all seven stable series; its Suzuki B2 block has genuine sqrt(Q) entries.
 * fieldSize selects a compatible branch while Q remains symbolic; specialize takes Q.
 * Rational family factors are embedded exactly, with their existing caches and indexing.
 * @throws RangeError for unsupported families, invalid series or incompatible fields.
 * @example iccTable(rootdatum("2F4"),2,{exact:true}).scalar[2][0].toCanonical(8); // [[1,["-1","0","0","0"]]]
 */
export function iccTable(
  input: ValueInput,
  series: number | undefined,
  options: ExactICCTableOptions,
): ExactSymbolicICCTable;

export function iccTable(
  input: ValueInput,
  series: number = 0,
  options: ICCTableOptions | ExactICCTableOptions = {},
): ICCTable | ExactSymbolicICCTable {
  validateSeries(series);
  const uc = classRecord(input);
  let field = 'formal';

  if (options.fieldSize !== undefined) {
    field = finiteField(options.fieldSize, uc.characteristic).q.toString();
  }

  const key = `${series}:${field}`;

  if (options.exact === true) {
    let tables = exactCache.get(uc);
    let result = tables?.get(key);

    if (result === undefined) {
      const rationalOptions: ICCTableOptions = { ...options, exact: false };
      const data = exactICCSeriesData(uc, series, rationalOptions);
      result = exactICCRecord(uc, series, data);

      if (tables === undefined) {
        tables = new Map<string, ExactSymbolicICCTable>();
        exactCache.set(uc, tables);
      }

      tables.set(key, result);
    }

    return result;
  }

  let tables = cache.get(uc);
  let result = tables?.get(key);

  if (result === undefined) {
    result = new ICCTable(uc, series, options);

    if (tables === undefined) {
      tables = new Map<string, ICCTable>();
      cache.set(uc, tables);
    }

    tables.set(key, result);
  }

  return result;
}
