// Ordinary character tables follow MIT Chevie.jl src/Chars.jl:1127–1133,1243–1293.
// Copyright (c) 2025 Jean Michel and contributors. See LICENSES/Chevie.jl.txt.
import type { CyclotomicNumber, CyclotomicNumberInput } from '../algebra/CyclotomicNumber.js';
import { integer } from '../algebra/Rational.js';
import { Axis, checkList, classColumn } from './Axis.js';
import { ClassFunction } from './ClassFunction.js';
import { PowerMaps, checkCharacterValue } from './Powers.js';
import type {
  OrdinaryCharacterInput,
  OrdinaryCharacterRow,
  OrdinaryCharacterTable,
  OrdinaryCharacterTableInput,
  OrdinaryClassColumn,
  OrdinaryClassFunction,
  OrdinaryTableIndex,
} from './Types.js';

/** Validate the degree and the algebraic integrality of character and
 * central character values, then test the row against the trivial character. */
function characterRow(
  table: OrdinaryCharacterTable,
  data: OrdinaryCharacterInput,
  i: number,
  f: OrdinaryClassFunction,
): OrdinaryCharacterRow {
  const degree = f.degree.toBigInt();
  if (
    degree <= 0n ||
    table.order % degree !== 0n ||
    (data.degree !== undefined && integer(data.degree) !== degree)
  ) {
    throw new RangeError('Invalid degree on the identity column');
  }
  for (const c of table.columns()) {
    checkCharacterValue(f.value(c.index), c, degree);
  }
  if (!f.values.every((x) => x.equals(1)) && !f.scalarProduct(table.constant(1)).isZero) {
    throw new RangeError('A nontrivial irreducible must be orthogonal to the trivial character');
  }
  return Object.freeze({ index: BigInt(i), label: data.label, degree });
}

/** Full columns, possibly partial rows. No access to group elements is required. */
export class Table implements OrdinaryCharacterTable {
  readonly name: string | undefined;
  readonly order: bigint;
  readonly rowCount: bigint;
  readonly classCount: bigint;
  readonly identity: bigint;
  readonly isComplete: boolean;
  readonly #rows: Axis<OrdinaryCharacterRow>;
  readonly #columns: Axis<OrdinaryClassColumn>;
  readonly #characters: readonly OrdinaryClassFunction[];
  readonly #powers: PowerMaps;

  constructor(input: OrdinaryCharacterTableInput) {
    if (input === null || typeof input !== 'object') {
      throw new RangeError('Expected ordered ordinary table columns and rows');
    }
    checkList(input.columns, 'ordinary class columns');
    checkList(input.rows, 'ordinary character rows');
    this.name = input.name;
    if (
      this.name !== undefined &&
      (typeof this.name !== 'string' || this.name.trim().length === 0)
    ) {
      throw new RangeError('An ordinary table name must be a nonempty string');
    }
    this.order = integer(input.order);
    this.classCount = BigInt(input.columns.length);
    this.rowCount = BigInt(input.rows.length);
    if (this.order <= 0n || this.classCount === 0n || this.rowCount > this.classCount) {
      throw new RangeError(
        'Require positive group order and at most one irreducible per class in total',
      );
    }
    this.isComplete = this.rowCount === this.classCount;
    const columns = Array.from(input.columns, (data, j) => classColumn(this.order, data, j));
    this.#columns = new Axis(columns);
    const identities = columns.filter((c) => c.order === 1n);
    if (
      identities.length !== 1 ||
      columns.reduce((sum, c) => sum + c.classSize, 0n) !== this.order
    ) {
      throw new RangeError(
        'The full class axis must have one identity and total size equal to group order',
      );
    }
    this.identity = identities[0].index;
    this.#characters = Array.from(input.rows, (row: OrdinaryCharacterInput) => {
      if (row === null || typeof row !== 'object') {
        throw new RangeError('Missing ordinary character row');
      }
      return this.classFunction(row.values);
    });
    const rows = Array.from(input.rows, (r, i) => characterRow(this, r, i, this.#characters[i]));
    this.#rows = new Axis(rows);
    const degreeSum = rows.reduce((sum, r) => sum + r.degree * r.degree, 0n);
    if (
      degreeSum + this.classCount - this.rowCount > this.order ||
      (this.isComplete && degreeSum !== this.order)
    ) {
      throw new RangeError('The sum of squared degrees is incompatible with the group order');
    }
    for (const [i, f] of this.#characters.entries()) {
      for (let j = 0; j <= i; j++) {
        if (!f.scalarProduct(this.#characters[j]).equals(Number(i === j))) {
          throw new RangeError('Ordinary character rows must be orthonormal');
        }
      }
    }
    this.#powers = new PowerMaps(this, input.powerMaps);
    Object.freeze(this);
  }
  row(index: OrdinaryTableIndex): OrdinaryCharacterRow {
    return this.#rows.get(index);
  }
  column(index: OrdinaryTableIndex): OrdinaryClassColumn {
    return this.#columns.get(index);
  }
  *rows(): Generator<OrdinaryCharacterRow, void, undefined> {
    yield* this.#rows.entries;
  }
  *columns(): Generator<OrdinaryClassColumn, void, undefined> {
    yield* this.#columns.entries;
  }
  character(index: OrdinaryTableIndex): OrdinaryClassFunction {
    return this.#characters[Number(this.row(index).index)];
  }
  value(row: OrdinaryTableIndex, column: OrdinaryTableIndex): CyclotomicNumber {
    return this.character(row).value(column);
  }
  classFunction(values: readonly CyclotomicNumberInput[]): OrdinaryClassFunction {
    return new ClassFunction(this, values);
  }
  constant(value: CyclotomicNumberInput): OrdinaryClassFunction {
    return this.classFunction(this.#columns.entries.map(() => value));
  }
  get powerExponents(): readonly bigint[] {
    return this.#powers.exponents;
  }
  knownPower(column: OrdinaryTableIndex, exponent: bigint | number): bigint | undefined {
    return this.#powers.image(this.column(column), integer(exponent));
  }
  power(column: OrdinaryTableIndex, exponent: bigint | number): bigint {
    const index = this.knownPower(column, exponent);
    if (index === undefined) {
      throw new RangeError('Class power is undetermined by the supplied rows and power maps');
    }
    return index;
  }
  powerMap(exponent: bigint | number): readonly bigint[] {
    return Object.freeze(this.#columns.entries.map((c) => this.power(c.index, exponent)));
  }
}

/** Reject structural lookalikes before using table identity, caches or ordered axes. */
export function checkTable(table: OrdinaryCharacterTable): void {
  if (!(table instanceof Table)) {
    throw new RangeError('Expected an ordinary character table');
  }
}

/** Construct an ordinary finite-group character table from ordered data.
 * All classes and any subset of irreducible rows may be supplied. The checks
 * are necessary consistency tests, with no inference of an underlying group.
 * @throws RangeError for malformed axes, invalid values or conflicting powers. */
export function ordinaryCharacterTable(input: OrdinaryCharacterTableInput): OrdinaryCharacterTable {
  return new Table(input);
}
