import { Coxeter } from '../coxeter/coxeter.js';
import { RootDatum } from '../rootdata/datum.js';
import { freezeMatrix, type Matrix } from '../algebra/matrix.js';
import { type LaurentPolynomial } from '../algebra/polynomial.js';
import { finiteField, validateCharacteristic } from './field.js';
import { TypeAUnipotentFamily, type UnipotentFamily } from './type-a.js';

export interface UnipotentClass {
  readonly partition: readonly number[];
  readonly name: string;
  readonly dimension: number;
  readonly dimBu: number;
  readonly componentGroupOrder: 1;
}
const families: ReadonlyMap<string, (group: RootDatum) => UnipotentFamily> = new Map([
  ['A', (group) => new TypeAUnipotentFamily(group)],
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
      throw new RangeError('Green tables currently support split type A');
    const provider = create(group);
    providers.set(this, provider);
    this.group = group;
    this.characteristic = characteristic;
    this.classes = Object.freeze(
      provider.classPartitions.map((partition, i) =>
        Object.freeze({
          partition: Object.freeze([...partition]),
          name: partition.join(''),
          dimension: provider.classDimensions[i],
          dimBu: provider.dimBu[i],
          componentGroupOrder: 1 as const,
        }),
      ),
    );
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
interface ValueTableLabels {
  readonly kind: 'green' | 'unipotent';
  readonly uc: UnipotentClasses;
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
  readonly scalar: readonly (readonly LaurentPolynomial[])[];
  readonly cardClass: readonly LaurentPolynomial[];
  specialize(fieldSize: number | bigint): NumericValueTable;
}
function freezeRows<T>(rows: readonly (readonly T[])[]): readonly (readonly T[])[] {
  return Object.freeze(rows.map((row) => Object.freeze([...row])));
}
function specialize(table: SymbolicValueTable, fieldSize: number | bigint): NumericValueTable {
  const field = finiteField(fieldSize, table.uc.characteristic);
  return Object.freeze({
    kind: table.kind,
    uc: table.uc,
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
function symbolic(input: ValueInput, kind: 'green' | 'unipotent'): SymbolicValueTable {
  const uc = input instanceof UnipotentClasses ? input : unipotentClasses(input),
    f = providers.get(uc)!;
  const table: SymbolicValueTable = {
    kind,
    uc,
    rowPartitions: freezeMatrix(kind === 'green' ? f.torusPartitions : f.characterPartitions),
    columnPartitions: freezeMatrix(f.classPartitions),
    classes: Object.freeze(f.classPartitions.map((_, i) => Object.freeze([i, 0] as const))),
    scalar: freezeRows(kind === 'green' ? f.green : f.unipotent),
    cardClass: Object.freeze([...f.classSizes]),
    specialize: (fieldSize) => specialize(table, fieldSize),
  };
  return Object.freeze(table);
}
export function greenTable(input: ValueInput): SymbolicValueTable;
export function greenTable(input: ValueInput, fieldSize: number | bigint): NumericValueTable;
export function greenTable(
  input: ValueInput,
  fieldSize?: number | bigint,
): SymbolicValueTable | NumericValueTable {
  const result = symbolic(input, 'green');
  return fieldSize === undefined ? result : result.specialize(fieldSize);
}
export function unipotentValues(input: ValueInput): SymbolicValueTable;
export function unipotentValues(input: ValueInput, fieldSize: number | bigint): NumericValueTable;
export function unipotentValues(
  input: ValueInput,
  fieldSize?: number | bigint,
): SymbolicValueTable | NumericValueTable {
  const result = symbolic(input, 'unipotent');
  return fieldSize === undefined ? result : result.specialize(fieldSize);
}
export const greentable = greenTable;
export const unipotentvalues = unipotentValues;
export const unipotentclasses = unipotentClasses;
