import { Coxeter } from '../coxeter/coxeter.js';
import { RootDatum } from '../rootdata/datum.js';
import { freezeMatrix, type Matrix } from '../algebra/matrix.js';
import type { ValuePolynomial } from '../algebra/rational-polynomial.js';
import { finiteField, validateCharacteristic, type FiniteField } from './field.js';
import { TypeAUnipotentFamily } from './type-a.js';
import { G2UnipotentFamily } from './g2.js';
import type { UnipotentFamily, UnipotentClass } from './family.js';
export type { UnipotentClass } from './family.js';

type FamilyConstructor = (group: RootDatum, characteristic: number) => UnipotentFamily;
const families: ReadonlyMap<string, FamilyConstructor> = new Map<string, FamilyConstructor>([
  ['A', (group) => new TypeAUnipotentFamily(group)],
  ['G', (_group, characteristic) => new G2UnipotentFamily(characteristic)],
]);
const providers = new WeakMap<UnipotentClasses, UnipotentFamily>();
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
      throw new RangeError('Green tables currently support split type A and G2');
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
  /** Fix the symbolic G2 field-size residue; the default is 1. */
  readonly qMod3?: 1 | 2;
}
interface ValueTableLabels {
  readonly kind: 'green' | 'unipotent';
  /** The selected G2 residue branch; absent for type A. */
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
function freezeRows<T>(rows: readonly (readonly T[])[]): readonly (readonly T[])[] {
  return Object.freeze(rows.map((row) => Object.freeze([...row])));
}
function specialize(table: SymbolicValueTable, field: FiniteField): NumericValueTable {
  providers.get(table.uc)!.validateField(field, table.qMod3);
  return Object.freeze({
    kind: table.kind,
    ...(table.qMod3 === undefined ? {} : { qMod3: table.qMod3 }),
    uc: table.uc,
    rowNames: table.rowNames,
    columnNames: table.columnNames,
    rowPartitions: table.rowPartitions,
    columnPartitions: table.columnPartitions,
    classes: table.classes,
    scalar: freezeRows(table.scalar.map((row) => row.map((x) => x.evaluate(field.q).toBigInt()))),
    cardClass: Object.freeze(table.cardClass.map((x) => x.evaluate(field.q).toBigInt())),
    fieldSize: field.q,
    characteristic: field.characteristic,
    frobeniusPower: field.exponent,
  });
}
function symbolic(
  uc: UnipotentClasses,
  kind: 'green' | 'unipotent',
  requested?: 1 | 2,
): SymbolicValueTable {
  const f = providers.get(uc)!;
  if (requested !== undefined && requested !== 1 && requested !== 2)
    throw new RangeError('qMod3 must be 1 or 2');
  if (requested !== undefined && f.residue() === undefined)
    throw new RangeError('Symbolic qMod3 branches are only supported for G2');
  const residue = requested ?? f.residue();
  const table: SymbolicValueTable = {
    kind,
    ...(residue === undefined ? {} : { qMod3: residue }),
    uc,
    rowNames: Object.freeze([...(kind === 'green' ? f.greenRowNames : f.unipotentRowNames)]),
    columnNames: Object.freeze([...f.columnNames]),
    rowPartitions: freezeMatrix(kind === 'green' ? f.torusPartitions : f.characterPartitions),
    columnPartitions: freezeMatrix(f.classPartitions),
    classes: Object.freeze(
      f.rationalClasses.map((pair) => Object.freeze([...pair] as [number, number])),
    ),
    scalar: freezeRows(f.table(kind, residue)),
    cardClass: Object.freeze([...f.classSizes]),
    specialize: (size) => specialize(table, finiteField(size, uc.characteristic)),
  };
  return Object.freeze(table);
}
function valueTable(
  input: ValueInput,
  kind: 'green' | 'unipotent',
  parameter?: number | bigint | ValueTableOptions,
): SymbolicValueTable | NumericValueTable {
  const uc = input instanceof UnipotentClasses ? input : unipotentClasses(input);
  if (parameter === undefined || typeof parameter === 'object')
    return symbolic(uc, kind, parameter?.qMod3);
  const field = finiteField(parameter, uc.characteristic);
  return specialize(symbolic(uc, kind, providers.get(uc)!.residue(field)), field);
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
export const greentable = greenTable;
export const unipotentvalues = unipotentValues;
export const unipotentclasses = unipotentClasses;
