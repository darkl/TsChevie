import { Coxeter } from '../coxeter/coxeter.js';
import { RootDatum } from '../rootdata/datum.js';
import { freezeMatrix, type Matrix } from '../algebra/matrix.js';
import type { ValuePolynomial } from '../algebra/rational-polynomial.js';
import type { Cyclotomic3 } from '../algebra/cyclotomic3.js';
import { CyclotomicLaurentPolynomial } from '../algebra/cyclotomic-polynomial.js';
import { finiteField, validateCharacteristic, type FiniteField } from './field.js';
import { ClassicalBCUnipotentFamily } from './classical-bc.js';
import { TypeDUnipotentFamily } from './type-d.js';
import { TypeAUnipotentFamily } from './type-a.js';
import { G2UnipotentFamily } from './g2.js';
import { G2Characteristic2UnipotentFamily } from './g2-characteristic2.js';
import { G2Characteristic3UnipotentFamily } from './g2-characteristic3.js';
import type { UnipotentFamily, UnipotentClass, ValueRowParameters } from './family.js';
export type { UnipotentClass } from './family.js';

type Family = UnipotentFamily<ValuePolynomial | CyclotomicLaurentPolynomial>;
type FamilyConstructor = (group: RootDatum, characteristic: number) => Family;
const g2Families: ReadonlyMap<number, () => Family> = new Map<number, () => Family>([
  [2, () => new G2Characteristic2UnipotentFamily()],
  [3, () => new G2Characteristic3UnipotentFamily()],
]);
const families: ReadonlyMap<string, FamilyConstructor> = new Map<string, FamilyConstructor>([
  ['A', (group) => new TypeAUnipotentFamily(group)],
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
export class UnipotentClasses {
  readonly group: RootDatum;
  readonly characteristic: number;
  readonly classes: readonly UnipotentClass[];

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
}
export type ValueInput = RootDatum | Coxeter | UnipotentClasses;
const classCache = new WeakMap<RootDatum, Map<number, UnipotentClasses>>();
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
export interface ValueTableOptions {
  /** Fix the symbolic G2 field-size residue in characteristic 2 or p > 3; the default is 1. */
  readonly qMod3?: 1 | 2;
}
interface ValueTableLabels extends ValueRowParameters {
  readonly kind: 'green' | 'unipotent';
  /** The selected G2 residue branch in characteristic 2 or p > 3; absent otherwise. */
  readonly qMod3?: 1 | 2;
  readonly uc: UnipotentClasses;
  readonly rowNames: readonly string[];
  readonly columnNames: readonly string[];
  readonly rowPartitions: Matrix;
  readonly columnPartitions: Matrix;
  /** Zero-based [geometric class, component-group class] pairs. */
  readonly classes: readonly (readonly [number, number])[];
}
export interface NumericValueTable extends ValueTableLabels {
  readonly scalar: readonly (readonly bigint[])[];
  readonly cardClass: readonly bigint[];
  readonly fieldSize: bigint;
  readonly characteristic: number;
  readonly frobeniusPower: number;
}
export interface SymbolicValueTable extends ValueTableLabels {
  readonly scalar: readonly (readonly ValuePolynomial[])[];
  readonly cardClass: readonly ValuePolynomial[];
  specialize(fieldSize: number | bigint): NumericValueTable;
}
/** Exact values over Q(zeta3); class cardinalities remain integers. */
export interface CyclotomicNumericValueTable extends Omit<NumericValueTable, 'scalar'> {
  readonly scalar: readonly (readonly Cyclotomic3[])[];
}
export interface CyclotomicSymbolicValueTable
  extends Omit<SymbolicValueTable, 'scalar' | 'specialize'> {
  readonly scalar: readonly (readonly CyclotomicLaurentPolynomial[])[];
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
export function greenTable(input: ValueInput, options?: ValueTableOptions): SymbolicValueTable;
export function greenTable(input: ValueInput, fieldSize: number | bigint): NumericValueTable;
export function greenTable(
  input: ValueInput,
  parameter?: number | bigint | ValueTableOptions,
): SymbolicValueTable | NumericValueTable {
  return valueTable(input, 'green', parameter);
}
export function unipotentValues(input: ValueInput, options?: ValueTableOptions): SymbolicValueTable;
export function unipotentValues(input: ValueInput, fieldSize: number | bigint): NumericValueTable;
export function unipotentValues(
  input: ValueInput,
  parameter?: number | bigint | ValueTableOptions,
): SymbolicValueTable | NumericValueTable {
  return valueTable(input, 'unipotent', parameter);
}
export function cyclotomicGreenTable(
  input: ValueInput,
  options?: ValueTableOptions,
): CyclotomicSymbolicValueTable;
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
export function cyclotomicUnipotentValues(
  input: ValueInput,
  options?: ValueTableOptions,
): CyclotomicSymbolicValueTable;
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
export const greentable = greenTable;
export const unipotentvalues = unipotentValues;
export const unipotentclasses = unipotentClasses;
