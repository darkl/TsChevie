import { Coxeter } from '../coxeter/Coxeter.js';
import { RootDatumCoset } from '../rootdata/RootDatumCoset.js';
import { RootDatum } from '../rootdata/RootDatum.js';
import { freezeMatrix, type Matrix } from '../algebra/Matrix.js';
import type { ValuePolynomial } from '../algebra/RationalLaurentPolynomial.js';
import { SquareRootLaurentPolynomial } from '../algebra/SquareRootLaurentPolynomial.js';
import type { QuadraticNumber } from '../algebra/QuadraticNumber.js';
import type { Cyclotomic3 } from '../algebra/Cyclotomic3.js';
import { CyclotomicLaurentPolynomial } from '../algebra/CyclotomicLaurentPolynomial.js';
import { finiteField, validateCharacteristic, type FiniteField } from './FiniteField.js';
import { classicalBCProvider } from './ClassicalBCProvider.js';
import { typeDProvider } from './TypeDProvider.js';
import { typeAProvider } from './TypeAProvider.js';
import { G2UnipotentFamily } from './G2Provider.js';
import { G2Characteristic2UnipotentFamily } from './G2Characteristic2Provider.js';
import { G2Characteristic3UnipotentFamily } from './G2Characteristic3Provider.js';
import type {
  UnipotentFamily,
  UnipotentValueProvider,
  UnipotentClass,
  SpringerSeries,
  ValueRowParameters,
} from './UnipotentFamily.js';
export type { UnipotentClass, SpringerSeries, CentralCharacterValue } from './UnipotentFamily.js';

type ScalarPolynomial = ValuePolynomial | CyclotomicLaurentPolynomial;
type Family = UnipotentFamily<ScalarPolynomial>;
type FamilyConstructor = (
  group: RootDatum,
  characteristic: number,
  coset?: RootDatumCoset,
) => Family;
const g2Families: ReadonlyMap<number, () => Family> = new Map<number, () => Family>([
  [2, () => new G2Characteristic2UnipotentFamily()],
  [3, () => new G2Characteristic3UnipotentFamily()],
]);
const families: ReadonlyMap<string, FamilyConstructor> = new Map<string, FamilyConstructor>([
  ['A', typeAProvider],
  ['B', classicalBCProvider],
  ['C', classicalBCProvider],
  ['D', typeDProvider],
  [
    'G',
    (_group, characteristic) =>
      g2Families.get(characteristic)?.() ?? new G2UnipotentFamily(characteristic),
  ],
]);
const twistedFamilies: ReadonlyMap<string, FamilyConstructor> = new Map([['D', typeDProvider]]);
const providers = new WeakMap<UnipotentClasses, Family>();

/**
 * Unipotent classes for one supported root datum and a fixed characteristic.
 * Split A includes all isogenies. B/C/D expose Springer, closure and rational-class
 * metadata for their supported forms, including every isogeny in characteristic two.
 * In odd characteristic, C includes Sp/PSp/CSp, B includes connected-center forms,
 * and D includes connected-center forms and SO. Semisimple Spin and half-spin also
 * expose geometric records, component centers, closures and field-dependent rational counts.
 * Order-two D twists retain stable geometric classes. Each getter documents its available metadata; value matrices are computed on demand.
 * Use unipotentClasses to reuse cached records.
 */
export class UnipotentClasses {
  /**
   * The full root datum, including its character lattice and central torus.
   */
  readonly group: RootDatum;
  /** Original normalized Frobenius coset when class metadata was requested for a supported twist. */
  readonly coset?: RootDatumCoset;
  /**
   * The defining prime p in q=p^f, or 0 for generic-characteristic data.
   */
  readonly characteristic: number;
  /**
   * Geometric classes in CHEVIE order; table columns may split a class into several rational classes.
   */
  readonly classes: readonly UnipotentClass[];

  /**
   * Select geometric classes of a split datum, or stable classes of a supported type D coset.
   * characteristic is a prime, or 0 for the generic characteristic of the family.
   * In G2, specify 2 or 3 to select the corresponding bad-characteristic classes.
   * Type A component groups use the prime-to-characteristic part of the center.
   * @throws RangeError for unsupported families, isogeny forms, or characteristics.
   */
  constructor(input: RootDatum | RootDatumCoset, characteristic: number = 0) {
    let coset: RootDatumCoset | undefined;
    let group = input;

    if (input instanceof RootDatumCoset) {
      coset = input;
      group = input.W;
    }

    if (!(group instanceof RootDatum)) {
      throw new RangeError('Class metadata requires a root datum or supported Frobenius coset');
    }

    validateCharacteristic(characteristic);
    let registry = families;

    if (coset) {
      registry = twistedFamilies;
    }

    const component = group.components[0];
    const create = component && registry.get(component.type);

    if (group.components.length !== 1 || !create) {
      throw new RangeError('Class metadata supports split A, B/C, D, G2 and order-two D twists');
    }

    const provider = create(group, characteristic, coset);
    providers.set(this, provider);
    this.group = group;

    if (coset) {
      this.coset = coset;
    }

    this.characteristic = characteristic;
    this.classes = provider.geometricClasses;
    Object.freeze(this);
  }

  /**
   * Generalized Springer correspondence for supported B/C/D forms and order-two D twists.
   * Each series lists its relative Cartan matrix, cuspidal Levi, central character and
   * local systems in relative Weyl-character order (preferred extensions for twisted D).
   * relativeFrobenius records the forward permutation on relative simple roots. All indices are zero based.
   * Computed directly from the family's local-system correspondence.
   * @throws RangeError for A/G2, odd-characteristic Spin/half-spin, or other forms
   * whose Springer metadata is unavailable.
   * @example unipotentClasses(rootdatum("sp", 4), 2).springerSeries.length; // 2
   */
  get springerSeries(): readonly SpringerSeries[] {
    const metadata = providers.get(this)!.classMetadata;

    if (!metadata?.springerSeries) {
      throw new RangeError('Springer metadata is not yet available for this family');
    }

    return metadata.springerSeries;
  }

  /**
   * Immediate closure inclusions: closureCovers[i] lists classes whose closures
   * immediately contain class i. Indices refer to classes, and each row is sorted.
   * Characteristic-two epsilon parameters and distinct very-even classes are retained.
   * Available for supported B/C/D forms, including odd Spin and half-spin.
   * The order is on geometric classes.
   * @throws RangeError for A/G2 or other forms whose closure metadata is unavailable.
   * @example unipotentClasses(rootdatum("sp", 4), 2).closureCovers.length; // 5
   */
  get closureCovers(): readonly (readonly number[])[] {
    const metadata = providers.get(this)!.classMetadata;

    if (!metadata) {
      throw new RangeError('Closure metadata is not yet available for this family');
    }

    return metadata.closureCovers;
  }

  /**
   * Rational unipotent class indices [geometric class, component conjugacy class] for supported B/C/D.
   * The implemented forms have trivial action on their retained component groups;
   * supported odd-characteristic D twists retain Frobenius-stable geometric classes.
   * Indices address classes and each record's componentClassNames.
   * @throws RangeError for A/G2, odd Spin/half-spin, or other forms whose rational-class
   * metadata is unavailable.
   */
  get rationalClasses(): readonly (readonly [number, number])[] {
    const provider = providers.get(this)!;

    if (!provider.classMetadata?.rationalClasses) {
      throw new RangeError('Rational-class metadata is not yet available for this family');
    }

    return provider.classMetadata.rationalClasses;
  }

  /**
   * Number of rational unipotent classes over F_q in each geometric class.
   * Available for odd-characteristic Spin and half-spin, including order-two
   * Spin twists. The result is parallel to classes and counts F-twisted
   * conjugacy classes in the full geometric component groups.
   * q must be an odd prime power within the safe integer range, compatible
   * with the recorded characteristic. Generic records (characteristic=0) accept
   * any such odd prime power.
   * @throws RangeError for invalid fields or a provider without this capability.
   * @example
   * const uc = unipotentClasses(rootdatum("spin", 10), 3);
   * uc.rationalClassCounts(3)[uc.classes.findIndex(c => c.dimBu === 0)]; // 2
   */
  rationalClassCounts(q: number | bigint): readonly number[] {
    const field = finiteField(q, this.characteristic);
    const provider = providers.get(this)!;

    if (!provider.rationalClassCounts) {
      throw new RangeError('Field-dependent rational-class counts are unavailable for this family');
    }

    return provider.rationalClassCounts(field);
  }

  /**
   * Labels parallel to rationalClasses: a geometric name with its nontrivial component-class suffix.
   * These labels follow the same component and class order as the checked CHEVIE metadata.
   * Available for the same forms as rationalClasses.
   * @throws RangeError when this family lacks checked rational-class metadata.
   */
  get rationalClassNames(): readonly string[] {
    const provider = providers.get(this)!;

    if (!provider.classMetadata?.rationalClassNames) {
      throw new RangeError('Rational-class metadata is not yet available for this family');
    }

    return provider.classMetadata.rationalClassNames;
  }
}

/**
 * A split root datum, a Coxeter group's adjoint datum, or classes with a fixed characteristic.
 */
export type ValueInput = RootDatum | Coxeter | UnipotentClasses;
const classCache = new WeakMap<RootDatum | RootDatumCoset, Map<number, UnipotentClasses>>();

/**
 * Return cached unipotent classes for a supported split group or order-two type D coset.
 * A Coxeter input uses its adjoint root datum. characteristic is a prime or 0 for generic data.
 * Component-group orders depend on the full isogeny form and, in type A, on characteristic.
 * A twisted input retains Frobenius-stable geometric classes and preserves its full coset.
 * Pass the defining prime p for a field of size q=p^f.
 * The result is immutable and cached by input object identity and characteristic.
 * Each metadata getter documents its supported forms and characteristics.
 * Classical class queries defer Green and unipotent computation until a table is requested.
 * @throws RangeError for unsupported families, isogeny forms, or characteristics.
 * @example unipotentClasses(rootdatum("G2"), 3).classes.length; // 6
 * @example unipotentClasses(rootdatum("spin", 14), 3).classes.find(c => c.dimBu === 0)?.componentGroupInvariantFactors; // [4]
 * @example unipotentClasses(rootdatum("sl", 6), 2).classes.at(-1)?.componentGroupOrder; // 3
 */
export function unipotentClasses(
  group: RootDatum | RootDatumCoset | Coxeter,
  characteristic: number = 0,
): UnipotentClasses {
  let datum: RootDatum | RootDatumCoset;

  if (group instanceof Coxeter) {
    datum = group.datum;
  } else {
    datum = group;
  }

  let records = classCache.get(datum);

  if (!records) {
    records = new Map<number, UnipotentClasses>();
    classCache.set(datum, records);
  }

  let result = records.get(characteristic);

  if (!result) {
    result = new UnipotentClasses(datum, characteristic);
    records.set(characteristic, result);
  }

  return result;
}

/**
 * Options for a symbolic table; G2 residue branches must be chosen before specialization.
 */
export interface ValueTableOptions {
  /** Retain the rational polynomial and bigint scalar types of the default entry points. */
  readonly squareRoots?: false;
  /** Fix the symbolic G2 field-size residue in characteristic 2 or p > 3; the default is 1. */
  readonly qMod3?: 1 | 2;
}
/** Request exact half-integral q powers for generalized Green tables, including odd-characteristic Sp. */
export interface SquareRootValueTableOptions {
  /** Store values as polynomials in v=sqrt(q), with exact quadratic specialization. */
  readonly squareRoots: true;
  /** Select a symbolic G2 residue branch when lifting rational G2 tables. */
  readonly qMod3?: 1 | 2;
}

/**
 * Shared row and column metadata, in the same order as the scalar matrix.
 */
interface ValueTableLabels extends ValueRowParameters {
  readonly kind: 'green' | 'unipotent';
  /** The selected G2 residue branch in characteristic 2 or p > 3; absent otherwise. */
  readonly qMod3?: 1 | 2;
  readonly uc: UnipotentClasses;
  /**
   * Green: Weyl-class labels, followed by nonprincipal Springer rows where present.
   * Unipotent values: unipotent-character labels.
   */
  readonly rowNames: readonly string[];
  /**
   * Rational unipotent-class labels, including component-group class or split-constituent suffixes.
   */
  readonly columnNames: readonly string[];
  /**
   * Partition parameters for type A rows; empty when symbols or signed cycles are used instead.
   */
  readonly rowPartitions: Matrix;
  /**
   * Jordan partition of each rational class in classical types; empty for G2.
   */
  readonly columnPartitions: Matrix;
  /** Zero-based [geometric class, component-group class] pairs. */
  readonly classes: readonly (readonly [number, number])[];
}
/**
 * An exact integer matrix at q=p^f, together with rational class sizes and labels.
 * scalar[row][column] and cardClass[column] use the displayed row and column orders.
 */
export interface NumericValueTable extends ValueTableLabels {
  readonly scalar: readonly (readonly bigint[])[];
  readonly cardClass: readonly bigint[];
  /**
   * The prime power q used for specialization, stored exactly as bigint.
   */
  readonly fieldSize: bigint;
  readonly characteristic: number;
  /**
   * The exponent f in q=p^f; this does not denote a diagram twist.
   */
  readonly frobeniusPower: number;
}
/**
 * A matrix of exact rational Laurent polynomials in the formal field size q.
 * Integer-coefficient entries retain LaurentPolynomial; denominators use RationalLaurentPolynomial.
 */
export interface SymbolicValueTable extends ValueTableLabels {
  readonly scalar: readonly (readonly ValuePolynomial[])[];
  readonly cardClass: readonly ValuePolynomial[];
  /**
   * Evaluate every entry and rational class size at the prime power q=p^f.
   * Return bigint values and retain the row/column labels of this symbolic table.
   * @throws RangeError for a non-prime-power or unsafe field size, incompatible characteristic,
   * or a G2 residue that disagrees with this table's qMod3 branch.
   */
  specialize(fieldSize: number | bigint): NumericValueTable;
}
/** Exact values a+b*sqrt(d) at q=p^f, with squarefree d and integer class sizes. */
export interface SquareRootNumericValueTable extends Omit<NumericValueTable, 'scalar'> {
  readonly scalar: readonly (readonly QuadraticNumber[])[];
}

/** A table over Q[q^(1/2),q^(-1/2)], retaining half-integral Springer normalizations. */
export interface SquareRootSymbolicValueTable
  extends Omit<SymbolicValueTable, 'scalar' | 'specialize'> {
  readonly scalar: readonly (readonly SquareRootLaurentPolynomial[])[];
  /**
   * Specialize at q=p^f using the positive real square root, retaining exact quadratic coordinates.
   * @throws RangeError for an invalid field size, incompatible characteristic, or residue branch.
   */
  specialize(fieldSize: number | bigint): SquareRootNumericValueTable;
}

/** Exact values over Q(zeta3); class cardinalities remain integers. */
export interface CyclotomicNumericValueTable extends Omit<NumericValueTable, 'scalar'> {
  readonly scalar: readonly (readonly Cyclotomic3[])[];
}
/**
 * A symbolic value matrix over Q(zeta3)[q,q^-1], with rational class-size polynomials.
 * Each coefficient is exact in the basis (1, zeta3), where zeta3^2+zeta3+1=0.
 */
export interface CyclotomicSymbolicValueTable
  extends Omit<SymbolicValueTable, 'scalar' | 'specialize'> {
  readonly scalar: readonly (readonly CyclotomicLaurentPolynomial[])[];
  /**
   * Evaluate the table at q=p^f, retaining exact Cyclotomic3 scalars and bigint class sizes.
   * @throws RangeError for a non-prime-power or unsafe field size, incompatible characteristic,
   * or an incompatible G2 residue branch.
   */
  specialize(fieldSize: number | bigint): CyclotomicNumericValueTable;
}

function freezeRows<T>(rows: readonly (readonly T[])[]): readonly (readonly T[])[] {
  return Object.freeze(rows.map((row) => Object.freeze([...row])));
}

/** Request the table capability only at a value entry point, never during class enumeration. */
function valueProvider(uc: UnipotentClasses): UnipotentValueProvider<ScalarPolynomial> {
  return providers.get(uc)!.valueProvider();
}

type RowParameterFields = {
  -readonly [K in keyof ValueRowParameters]: ValueRowParameters[K];
};

function numericLabels(
  table: ValueTableLabels & { readonly cardClass: readonly ValuePolynomial[] },
  field: FiniteField,
): Omit<NumericValueTable, 'scalar'> {
  valueProvider(table.uc).validateField(field, table.qMod3);
  let residueLabels: Pick<ValueTableLabels, 'qMod3'> = {};

  if (table.qMod3 !== undefined) {
    residueLabels = { qMod3: table.qMod3 };
  }

  const rowParameters: RowParameterFields = {};

  if (table.rowSymbols) {
    rowParameters.rowSymbols = table.rowSymbols;
  }

  if (table.rowBipartitions) {
    rowParameters.rowBipartitions = table.rowBipartitions;
  }

  if (table.rowDegeneracies) {
    rowParameters.rowDegeneracies = table.rowDegeneracies;
  }

  return {
    kind: table.kind,
    ...residueLabels,
    uc: table.uc,
    ...rowParameters,
    rowNames: table.rowNames,
    columnNames: table.columnNames,
    rowPartitions: table.rowPartitions,
    columnPartitions: table.columnPartitions,
    classes: table.classes,
    cardClass: Object.freeze(table.cardClass.map((x) => x.evaluate(field.q).toBigInt())),
    fieldSize: field.q,
    characteristic: field.characteristic,
    frobeniusPower: field.exponent,
  };
}

function specialize(table: SymbolicValueTable, field: FiniteField): NumericValueTable {
  return Object.freeze({
    ...numericLabels(table, field),
    scalar: freezeRows(table.scalar.map((row) => row.map((x) => x.evaluate(field.q).toBigInt()))),
  });
}

function specializeCyclotomic(
  table: CyclotomicSymbolicValueTable,
  field: FiniteField,
): CyclotomicNumericValueTable {
  return Object.freeze({
    ...numericLabels(table, field),
    scalar: freezeRows(table.scalar.map((row) => row.map((x) => x.evaluate(field.q)))),
  });
}

function labels(
  uc: UnipotentClasses,
  f: UnipotentValueProvider<ScalarPolynomial>,
  kind: 'green' | 'unipotent',
  requested?: 1 | 2,
): ValueTableLabels {
  if (requested !== undefined && requested !== 1 && requested !== 2) {
    throw new RangeError('qMod3 must be 1 or 2');
  }

  if (requested !== undefined && f.residue() === undefined) {
    throw new RangeError(
      'Symbolic qMod3 residue branches are only supported for G2 in characteristic 2 or p > 3',
    );
  }

  const residue = requested ?? f.residue();
  const rowParameters = f.rowParameters?.(kind);
  let residueLabels: Pick<ValueTableLabels, 'qMod3'> = {};

  if (residue !== undefined) {
    residueLabels = { qMod3: residue };
  }

  let rowNames: readonly string[];

  if (kind === 'green') {
    rowNames = Object.freeze([...f.greenRowNames]);
  } else {
    rowNames = Object.freeze([...f.unipotentRowNames]);
  }

  const columnNames = Object.freeze([...f.columnNames]);
  let rowPartitions: Matrix;

  if (kind === 'green') {
    rowPartitions = freezeMatrix(f.torusPartitions);
  } else {
    rowPartitions = freezeMatrix(f.characterPartitions);
  }

  return {
    kind,
    ...rowParameters,
    ...residueLabels,
    uc,
    rowNames,
    columnNames,
    rowPartitions,
    columnPartitions: freezeMatrix(f.classPartitions),
    classes: Object.freeze(
      f.rationalClasses.map((pair) => Object.freeze([...pair] as [number, number])),
    ),
  };
}

function symbolic(
  uc: UnipotentClasses,
  kind: 'green' | 'unipotent',
  requested?: 1 | 2,
): SymbolicValueTable {
  const provider = valueProvider(uc),
    f = provider.rationalValues();
  const metadata = labels(uc, provider, kind, requested);
  const table: SymbolicValueTable = {
    ...metadata,
    scalar: freezeRows(f.table(kind, metadata.qMod3)),
    cardClass: Object.freeze([...provider.classSizes]),

    specialize: (size) => specialize(table, finiteField(size, uc.characteristic)),
  };

  return Object.freeze(table);
}

function specializeSquareRoot(
  table: SquareRootSymbolicValueTable,
  field: FiniteField,
): SquareRootNumericValueTable {
  return Object.freeze({
    ...numericLabels(table, field),
    scalar: freezeRows(table.scalar.map((row) => row.map((p) => p.evaluate(field.q)))),
  });
}

function symbolicSquareRoot(uc: UnipotentClasses, requested?: 1 | 2): SquareRootSymbolicValueTable {
  const provider = valueProvider(uc);
  const metadata = labels(uc, provider, 'green', requested);
  let scalar: readonly (readonly SquareRootLaurentPolynomial[])[];

  if (provider.squareRootTable) {
    scalar = provider.squareRootTable('green', metadata.qMod3);
  } else {
    scalar = provider
      .rationalValues()
      .table('green', metadata.qMod3)
      .map((row) => row.map(SquareRootLaurentPolynomial.of));
  }

  const table: SquareRootSymbolicValueTable = {
    ...metadata,
    scalar: freezeRows(scalar),
    cardClass: Object.freeze([...provider.classSizes]),
    specialize: (size: number | bigint): SquareRootNumericValueTable =>
      specializeSquareRoot(table, finiteField(size, uc.characteristic)),
  };

  return Object.freeze(table);
}

function squareRootGreenTable(
  input: ValueInput,
  parameter?: number | bigint | SquareRootValueTableOptions,
): SquareRootSymbolicValueTable | SquareRootNumericValueTable {
  let uc = classRecord(input);

  if (parameter === undefined || typeof parameter === 'object') {
    return symbolicSquareRoot(uc, parameter?.qMod3);
  }

  const field = finiteField(parameter, uc.characteristic);
  const recorded = providers.get(uc)!.specializationCharacteristic?.(field);

  if (!(input instanceof UnipotentClasses) && recorded !== undefined) {
    uc = unipotentClasses(input, recorded);
  }

  return specializeSquareRoot(symbolicSquareRoot(uc, valueProvider(uc).residue(field)), field);
}

function symbolicCyclotomic(
  uc: UnipotentClasses,
  kind: 'green' | 'unipotent',
  requested?: 1 | 2,
): CyclotomicSymbolicValueTable {
  const f = valueProvider(uc),
    metadata = labels(uc, f, kind, requested);
  const table: CyclotomicSymbolicValueTable = {
    ...metadata,
    scalar: freezeRows(
      f.table(kind, metadata.qMod3).map((row) => row.map(CyclotomicLaurentPolynomial.of)),
    ),
    cardClass: Object.freeze([...f.classSizes]),

    specialize: (size) => specializeCyclotomic(table, finiteField(size, uc.characteristic)),
  };

  return Object.freeze(table);
}

/** Reuse a supplied class record or select the datum's characteristic-specific records. */
function classRecord(input: ValueInput, characteristic: number = 0): UnipotentClasses {
  if (input instanceof UnipotentClasses) {
    return input;
  } else {
    return unipotentClasses(input, characteristic);
  }
}

function valueTable(
  input: ValueInput,
  kind: 'green' | 'unipotent',
  parameter?: number | bigint | ValueTableOptions,
): SymbolicValueTable | NumericValueTable {
  let uc = classRecord(input);

  if (parameter === undefined || typeof parameter === 'object') {
    return symbolic(uc, kind, parameter?.qMod3);
  }

  const field = finiteField(parameter, uc.characteristic);
  const recorded = providers.get(uc)!.specializationCharacteristic?.(field);

  if (!(input instanceof UnipotentClasses) && recorded !== undefined) {
    uc = unipotentClasses(input, recorded);
  }

  return specialize(symbolic(uc, kind, valueProvider(uc).residue(field)), field);
}

function cyclotomicValueTable(
  input: ValueInput,
  kind: 'green' | 'unipotent',
  parameter?: number | bigint | ValueTableOptions,
): CyclotomicSymbolicValueTable | CyclotomicNumericValueTable {
  if (parameter === undefined || typeof parameter === 'object') {
    const uc = classRecord(input);

    return symbolicCyclotomic(uc, kind, parameter?.qMod3);
  }

  let characteristic = 0;

  if (input instanceof UnipotentClasses) {
    characteristic = input.characteristic;
  }

  const field = finiteField(parameter, characteristic);
  const uc = classRecord(input, field.characteristic);

  return specializeCyclotomic(
    symbolicCyclotomic(uc, kind, valueProvider(uc).residue(field)),
    field,
  );
}

/**
 * Compute the symbolic split Green table over Q[q,q^-1].
 * Supported domains: A with connected center; B/C/D with connected center in odd
 * characteristic; and G2 in characteristic 2 or greater than 3. A generic class
 * record uses good characteristic. Supply a split datum or its class record.
 * Rows are Weyl conjugacy classes, followed by nonprincipal generalized Springer rows;
 * columns are rational unipotent classes in CHEVIE order. Both are identified in the result.
 * For G2, options.qMod3 selects residue 1 (default) or 2 in characteristic 2 or p>3.
 * @throws RangeError for half-integral Sp/SL2 entries (request squareRoots:true), unsupported input,
 * or characteristic-3 G2 (use cyclotomicGreenTable).
 * @example greenTable(rootdatum("gl", 2)).scalar[0][0].toString(); // "q + 1"
 */
export function greenTable(input: ValueInput, options?: ValueTableOptions): SymbolicValueTable;

/**
 * Compute the split Green table at the prime power fieldSize=p^f, returning bigint entries.
 * A group input selects its characteristic from fieldSize; a UnipotentClasses input retains
 * its recorded characteristic. Row and rational-class column conventions match the symbolic table.
 * @throws RangeError for an invalid field size, incompatible characteristic, unsupported form,
 * or characteristic-3 G2 (use cyclotomicGreenTable).
 */
export function greenTable(input: ValueInput, fieldSize: number | bigint): NumericValueTable;

/**
 * Compute generalized Green functions in exact half-integral powers of q.
 * Includes split Sp in odd characteristic, including Sp2=SL2, and lifts rational tables.
 * Nonprincipal Springer rows retain q^(Levi rank/2); columns are rational unipotent classes.
 * @throws RangeError for unsupported forms or characteristics, including characteristic-3 G2.
 * @example greenTable(rootdatum("sp", 4), {squareRoots:true}).scalar[5][5].toJSON(); // {coefficients:["1"], valuation:1, exponentDenominator:2}
 * @example greenTable(rootdatum("sl", 2), {squareRoots:true}).rowNames; // ["11", "2", "cuspidal"]
 */
export function greenTable(
  input: ValueInput,
  options: SquareRootValueTableOptions,
): SquareRootSymbolicValueTable;

/**
 * Evaluate generalized Green functions at q=p^f as exact a+b*sqrt(d), using the positive square root.
 * Pass squareRoots:true to retain genuine radicals; even Frobenius powers reduce to rational values.
 * Class sizes remain bigint. Field validation and labels follow the symbolic half-power table.
 * @throws RangeError for an invalid field, incompatible characteristic, or unsupported form.
 */
export function greenTable(
  input: ValueInput,
  fieldSize: number | bigint,
  options: SquareRootValueTableOptions,
): SquareRootNumericValueTable;

export function greenTable(
  input: ValueInput,
  parameter?: number | bigint | ValueTableOptions | SquareRootValueTableOptions,
  options?: SquareRootValueTableOptions,
):
  | SymbolicValueTable
  | NumericValueTable
  | SquareRootSymbolicValueTable
  | SquareRootNumericValueTable {
  if (typeof parameter === 'object' && parameter.squareRoots === true) {
    return squareRootGreenTable(input, parameter);
  }

  if (
    options?.squareRoots === true &&
    (typeof parameter === 'number' || typeof parameter === 'bigint')
  ) {
    return squareRootGreenTable(input, parameter);
  }

  return valueTable(input, 'green', parameter);
}

/**
 * Compute symbolic unipotent-character values on rational unipotent classes over Q[q,q^-1].
 * Rows are unipotent characters and columns are the same rational classes as greenTable.
 * Includes split Sp in odd characteristic, including Sp2=SL2, as well as the
 * rational forms supported by greenTable. Springer series with hc=0 contribute zero
 * before the Fourier transform, so these Sp values have integral q powers.
 * G2 options.qMod3 selects residue 1 (default) or 2 in characteristic 2 or p>3.
 * @throws RangeError for unsupported input, or characteristic-3 G2 (use cyclotomicUnipotentValues).
 */
export function unipotentValues(input: ValueInput, options?: ValueTableOptions): SymbolicValueTable;

/**
 * Evaluate split unipotent-character values at the prime power fieldSize=p^f, as bigint entries.
 * A group input selects its characteristic from fieldSize; an explicit class record keeps its
 * selected characteristic. Labels follow the symbolic table, including nonuniform characters.
 * @throws RangeError for an invalid field size, incompatible characteristic, unsupported form,
 * or characteristic-3 G2 (use cyclotomicUnipotentValues).
 */
export function unipotentValues(input: ValueInput, fieldSize: number | bigint): NumericValueTable;

export function unipotentValues(
  input: ValueInput,
  parameter?: number | bigint | ValueTableOptions,
): SymbolicValueTable | NumericValueTable {
  return valueTable(input, 'unipotent', parameter);
}

/**
 * Compute the symbolic Green table with exact Q(zeta3) Laurent coefficients.
 * Use unipotentClasses(group, 3) for characteristic-3 G2; rational families are lifted exactly.
 * Rows and rational-class columns follow greenTable. The basis is (1,zeta3), zeta3^2=-1-zeta3.
 * @throws RangeError for unsupported groups, characteristics, or residue options.
 */
export function cyclotomicGreenTable(
  input: ValueInput,
  options?: ValueTableOptions,
): CyclotomicSymbolicValueTable;

/**
 * Evaluate the Green table at a prime power, retaining exact Cyclotomic3 entries.
 * A group input selects the field characteristic automatically, including characteristic-3 G2.
 * Class sizes remain bigint; row and column orders match the corresponding symbolic table.
 * @throws RangeError for an invalid field size or incompatible group or characteristic.
 */
export function cyclotomicGreenTable(
  input: ValueInput,
  fieldSize: number | bigint,
): CyclotomicNumericValueTable;

export function cyclotomicGreenTable(
  input: ValueInput,
  parameter?: number | bigint | ValueTableOptions,
): CyclotomicSymbolicValueTable | CyclotomicNumericValueTable {
  return cyclotomicValueTable(input, 'green', parameter);
}

/**
 * Compute unipotent-character values with exact Q(zeta3) Laurent coefficients.
 * Use unipotentClasses(group, 3) for characteristic-3 G2; rational families are lifted exactly.
 * Rows are unipotent characters; columns and coefficient basis match cyclotomicGreenTable.
 * @throws RangeError for unsupported groups, characteristics, or residue options.
 */
export function cyclotomicUnipotentValues(
  input: ValueInput,
  options?: ValueTableOptions,
): CyclotomicSymbolicValueTable;

/**
 * Evaluate unipotent-character values at a prime power, as exact Cyclotomic3 entries.
 * A group input selects the field characteristic automatically; class sizes remain bigint.
 * @throws RangeError for an invalid field size or incompatible group or characteristic.
 * @example cyclotomicUnipotentValues(rootdatum("G2"), 3).scalar[8][6].toJSON(); // {a:"-2", b:"-3"}
 */
export function cyclotomicUnipotentValues(
  input: ValueInput,
  fieldSize: number | bigint,
): CyclotomicNumericValueTable;

export function cyclotomicUnipotentValues(
  input: ValueInput,
  parameter?: number | bigint | ValueTableOptions,
): CyclotomicSymbolicValueTable | CyclotomicNumericValueTable {
  return cyclotomicValueTable(input, 'unipotent', parameter);
}

/**
 * CHEVIE-style alias for greenTable, with the same symbolic and prime-power overloads.
 */
export const greentable = greenTable;
/**
 * CHEVIE-style alias for unipotentValues, with the same symbolic and prime-power overloads.
 */
export const unipotentvalues = unipotentValues;
/**
 * CHEVIE-style alias for unipotentClasses; characteristic 0 selects generic family data.
 */
export const unipotentclasses = unipotentClasses;
