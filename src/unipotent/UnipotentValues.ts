import { Coxeter } from '../coxeter/Coxeter.js';
import { RootDatum } from '../rootdata/RootDatum.js';
import { freezeMatrix, type Matrix } from '../algebra/Matrix.js';
import type { ValuePolynomial } from '../algebra/RationalLaurentPolynomial.js';
import type { Cyclotomic3 } from '../algebra/Cyclotomic3.js';
import { CyclotomicLaurentPolynomial } from '../algebra/CyclotomicLaurentPolynomial.js';
import { finiteField, validateCharacteristic, type FiniteField } from './FiniteField.js';
import { ClassicalBCUnipotentFamily } from './ClassicalBCProvider.js';
import { TypeDUnipotentFamily } from './TypeDProvider.js';
import { TypeAUnipotentFamily } from './TypeAProvider.js';
import { G2UnipotentFamily } from './G2Provider.js';
import { G2Characteristic2UnipotentFamily } from './G2Characteristic2Provider.js';
import { G2Characteristic3UnipotentFamily } from './G2Characteristic3Provider.js';
import type {
  UnipotentFamily,
  UnipotentClass,
  SpringerSeries,
  ValueRowParameters,
} from './UnipotentFamily.js';
export type { UnipotentClass, SpringerSeries, CentralCharacterValue } from './UnipotentFamily.js';

type Family = UnipotentFamily<ValuePolynomial | CyclotomicLaurentPolynomial>;
type FamilyConstructor = (group: RootDatum, characteristic: number) => Family;
const g2Families: ReadonlyMap<number, () => Family> = new Map<number, () => Family>([
  [2, () => new G2Characteristic2UnipotentFamily()],
  [3, () => new G2Characteristic3UnipotentFamily()],
]);
const families: ReadonlyMap<string, FamilyConstructor> = new Map<string, FamilyConstructor>([
  ['A', (group, characteristic) => new TypeAUnipotentFamily(group, characteristic)],
  ['B', (group, characteristic) => new ClassicalBCUnipotentFamily(group, characteristic)],
  ['C', (group, characteristic) => new ClassicalBCUnipotentFamily(group, characteristic)],
  ['D', (group, characteristic) => new TypeDUnipotentFamily(group, characteristic)],
  [
    'G',
    (_group, characteristic) =>
      g2Families.get(characteristic)?.() ?? new G2UnipotentFamily(characteristic),
  ],
]);
const providers = new WeakMap<UnipotentClasses, Family>();
/**
 * Geometric unipotent classes for one supported split root datum and a fixed characteristic.
 * Classical class metadata is computed independently of Green or unipotent value matrices.
 * Split A includes all isogenies. Split B/C/D also expose closure covers and Springer
 * series for their supported forms, including all isogenies in characteristic two.
 * Odd-characteristic B/D retain the connected-center restriction; C includes Sp/PSp/CSp.
 * Reductive centralizers, component actions and twisted rational classes are not yet exposed.
 * Use unipotentClasses to reuse cached records.
 */
export class UnipotentClasses {
  /**
   * The full root datum, including its character lattice and central torus.
   */
  readonly group: RootDatum;
  /**
   * The selected prime, or 0 for the family's generic-characteristic data.
   */
  readonly characteristic: number;
  /**
   * Geometric classes in CHEVIE order; table columns may split a class into several rational classes.
   */
  readonly classes: readonly UnipotentClass[];

  /**
   * Select the geometric classes of a split root datum.
   * characteristic is a prime, or 0 for the generic characteristic of the family.
   * In G2, specify 2 or 3 to select the corresponding bad-characteristic classes.
   * Type A component groups use the prime-to-characteristic part of the center.
   * A class record can exist even when its isogeny form has no supported value table.
   * @throws RangeError for unsupported families, isogeny forms, or characteristics.
   */
  constructor(group: RootDatum, characteristic = 0) {
    if (!(group instanceof RootDatum))
      throw new RangeError('Green tables require a split root datum');
    validateCharacteristic(characteristic);
    const component = group.components[0],
      create = component && families.get(component.type);
    if (group.components.length !== 1 || !create)
      throw new RangeError('Green tables currently support split types A, B/C, D and G2');
    const provider = create(group, characteristic);
    providers.set(this, provider);
    this.group = group;
    this.characteristic = characteristic;
    this.classes = provider.geometricClasses;
    Object.freeze(this);
  }
  /**
   * Generalized Springer correspondence for supported split B/C/D forms.
   * Each series lists its relative Cartan matrix, cuspidal Levi, central character and
   * local systems in relative Weyl-character order. All indices are zero based.
   * This metadata does not require value-table support or a Green factorization.
   * @throws RangeError when the family has no checked Springer metadata yet.
   * @example unipotentClasses(rootdatum("sp", 4), 2).springerSeries.length; // 2
   */
  get springerSeries(): readonly SpringerSeries[] {
    const metadata = providers.get(this)!.classMetadata;
    if (!metadata) throw new RangeError('Springer metadata is not yet available for this family');
    return metadata.springerSeries;
  }
  /**
   * Immediate closure inclusions: closureCovers[i] lists classes whose closures
   * immediately contain class i. Indices refer to classes, and each row is sorted.
   * Characteristic-two epsilon parameters and distinct very-even classes are retained.
   * @throws RangeError when the family has no checked closure metadata yet.
   * @example unipotentClasses(rootdatum("sp", 4), 2).closureCovers.length; // 5
   */
  get closureCovers(): readonly (readonly number[])[] {
    const metadata = providers.get(this)!.classMetadata;
    if (!metadata) throw new RangeError('Closure metadata is not yet available for this family');
    return metadata.closureCovers;
  }
}
/**
 * A split root datum, a Coxeter group's adjoint datum, or classes with a fixed characteristic.
 */
export type ValueInput = RootDatum | Coxeter | UnipotentClasses;
const classCache = new WeakMap<RootDatum, Map<number, UnipotentClasses>>();
/**
 * Return cached geometric unipotent classes for a supported split group.
 * A Coxeter input uses its adjoint root datum. characteristic is a prime or 0 for generic data.
 * Component-group orders depend on the full isogeny form and, in type A, on characteristic.
 * Classical class queries defer Green and unipotent computation until a table is requested.
 * @throws RangeError for unsupported families, isogeny forms, or characteristics.
 * @example unipotentClasses(rootdatum("G2"), 3).classes.length; // 6
 * @example unipotentClasses(rootdatum("sl", 6), 2).classes.at(-1)?.componentGroupOrder; // 3
 */
export function unipotentClasses(group: RootDatum | Coxeter, characteristic = 0): UnipotentClasses {
  const datum = group instanceof Coxeter ? group.datum : group;
  let records = classCache.get(datum);
  if (!records) {
    records = new Map();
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
  /** Fix the symbolic G2 field-size residue in characteristic 2 or p > 3; the default is 1. */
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
function numericLabels(
  table: ValueTableLabels & { readonly cardClass: readonly ValuePolynomial[] },
  field: FiniteField,
) {
  providers.get(table.uc)!.validateField(field, table.qMod3);
  return {
    kind: table.kind,
    ...(table.qMod3 === undefined ? {} : { qMod3: table.qMod3 }),
    uc: table.uc,
    ...(table.rowSymbols ? { rowSymbols: table.rowSymbols } : {}),
    ...(table.rowBipartitions ? { rowBipartitions: table.rowBipartitions } : {}),
    ...(table.rowDegeneracies ? { rowDegeneracies: table.rowDegeneracies } : {}),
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
  kind: 'green' | 'unipotent',
  requested?: 1 | 2,
): ValueTableLabels {
  const f = providers.get(uc)!;
  if (requested !== undefined && requested !== 1 && requested !== 2)
    throw new RangeError('qMod3 must be 1 or 2');
  if (requested !== undefined && f.residue() === undefined)
    throw new RangeError(
      'Symbolic qMod3 residue branches are only supported for G2 in characteristic 2 or p > 3',
    );
  const residue = requested ?? f.residue();
  return {
    kind,
    ...f.rowParameters?.(kind),
    ...(residue === undefined ? {} : { qMod3: residue }),
    uc,
    rowNames: Object.freeze([...(kind === 'green' ? f.greenRowNames : f.unipotentRowNames)]),
    columnNames: Object.freeze([...f.columnNames]),
    rowPartitions: freezeMatrix(kind === 'green' ? f.torusPartitions : f.characterPartitions),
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
  const provider = providers.get(uc)!,
    f = provider.rationalValues();
  const metadata = labels(uc, kind, requested);
  const table: SymbolicValueTable = {
    ...metadata,
    scalar: freezeRows(f.table(kind, metadata.qMod3)),
    cardClass: Object.freeze([...provider.classSizes]),
    specialize: (size) => specialize(table, finiteField(size, uc.characteristic)),
  };
  return Object.freeze(table);
}
function symbolicCyclotomic(
  uc: UnipotentClasses,
  kind: 'green' | 'unipotent',
  requested?: 1 | 2,
): CyclotomicSymbolicValueTable {
  const f = providers.get(uc)!,
    metadata = labels(uc, kind, requested);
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
function valueTable(
  input: ValueInput,
  kind: 'green' | 'unipotent',
  parameter?: number | bigint | ValueTableOptions,
): SymbolicValueTable | NumericValueTable {
  let uc = input instanceof UnipotentClasses ? input : unipotentClasses(input);
  if (parameter === undefined || typeof parameter === 'object')
    return symbolic(uc, kind, parameter?.qMod3);
  const field = finiteField(parameter, uc.characteristic);
  const recorded = providers.get(uc)!.specializationCharacteristic?.(field);
  if (!(input instanceof UnipotentClasses) && recorded !== undefined)
    uc = unipotentClasses(input, recorded);
  return specialize(symbolic(uc, kind, providers.get(uc)!.residue(field)), field);
}
function cyclotomicValueTable(
  input: ValueInput,
  kind: 'green' | 'unipotent',
  parameter?: number | bigint | ValueTableOptions,
): CyclotomicSymbolicValueTable | CyclotomicNumericValueTable {
  if (parameter === undefined || typeof parameter === 'object') {
    const uc = input instanceof UnipotentClasses ? input : unipotentClasses(input);
    return symbolicCyclotomic(uc, kind, parameter?.qMod3);
  }
  const field = finiteField(
    parameter,
    input instanceof UnipotentClasses ? input.characteristic : 0,
  );
  const uc =
    input instanceof UnipotentClasses ? input : unipotentClasses(input, field.characteristic);
  return specializeCyclotomic(
    symbolicCyclotomic(uc, kind, providers.get(uc)!.residue(field)),
    field,
  );
}
/**
 * Compute the symbolic split Green table over Q[q,q^-1].
 * Rows are Weyl conjugacy classes, followed by nonprincipal generalized Springer rows;
 * columns are rational unipotent classes in CHEVIE order. Both are identified in the result.
 * For G2, options.qMod3 selects residue 1 (default) or 2 in characteristic 2 or p>3.
 * @throws RangeError for unsupported input, or characteristic-3 G2 (use cyclotomicGreenTable).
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
export function greenTable(
  input: ValueInput,
  parameter?: number | bigint | ValueTableOptions,
): SymbolicValueTable | NumericValueTable {
  return valueTable(input, 'green', parameter);
}
/**
 * Compute symbolic unipotent-character values on rational unipotent classes over Q[q,q^-1].
 * Rows are unipotent characters and columns are the same rational classes as greenTable.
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
