// Schur functor and class order of MIT Chevie.jl src/Chars.jl:1327–1368.
// Copyright (c) 2025 Jean Michel and contributors. See LICENSES/Chevie.jl.txt.
import { CyclotomicNumber as C } from '../algebra/CyclotomicNumber.js';
import { conjugatePartition, typeAHookLengths } from '../algebra/PartitionHooks.js';
import { integer } from '../algebra/Rational.js';
import { resourceBound } from '../coxeter/Computation.js';
import { checkList } from './Axis.js';
import { checkCharacter } from './ClassFunction.js';
import { JacobiTrudi } from './JacobiTrudi.js';
import { allowance, PowerSource, PowerTraces, type Charge } from './PowerTraces.js';
import { checkCharacterValue } from './Powers.js';
import type {
  OrdinaryCharacterTable,
  OrdinaryClassColumn,
  OrdinaryClassFunction,
  OrdinarySchurEntry,
  OrdinarySchurOptions,
  OrdinaryTableIndex,
} from './Types.js';

type Request =
  | { readonly parts: readonly (number | bigint)[] }
  | { readonly exponent: number | bigint; readonly exterior: boolean };

/** Validate before expanding a column partition or allocating a recurrence. */
function partition(request: Request, maximum: bigint, charge: Charge): number[] {
  /** Bound the weight before converting a bigint or expanding repeated parts. */
  function check(weight: bigint): void {
    if (weight > maximum || weight > 0xffffffffn) {
      throw new RangeError('Schur partition exceeds maxWeight or the array length limit');
    }
  }
  if ('exponent' in request) {
    const n = integer(request.exponent);
    if (n < 0n) {
      throw new RangeError('An ordinary power requires a nonnegative exponent');
    }
    check(n);
    if (n === 0n) {
      return [];
    }
    charge(n);
    if (request.exterior) {
      return Array<number>(Number(n)).fill(1);
    }
    return [Number(n)];
  }
  checkList(request.parts, 'Schur partition');
  check(BigInt(request.parts.length));
  charge(BigInt(request.parts.length));
  const parts: number[] = [];
  let weight = 0n;
  for (const value of request.parts) {
    const part = integer(value);
    if (part < 1n || (parts.length !== 0 && part > BigInt(parts[parts.length - 1]))) {
      throw new RangeError('Schur partition parts must be positive and weakly decreasing');
    }
    weight += part;
    check(weight);
    parts.push(Number(part));
  }
  charge(weight - BigInt(parts.length));
  return parts;
}

/** Hook-content specialization s_lambda(1^degree). A column longer than the
 * input dimension gives the zero functor on every class. */
function dimension(parts: readonly number[], degree: bigint, charge: Charge): bigint {
  if (BigInt(parts.length) > degree) {
    return 0n;
  }
  // Bound the total bit lengths of the two products before forming
  // either bigint, even for an evaluation at the identity alone.
  const weight = BigInt(parts.reduce((total, part) => total + part, 0));
  charge(weight * BigInt((degree + weight).toString(2).length + weight.toString(2).length));
  let numerator = 1n,
    denominator = 1n;
  for (const [i, width] of parts.entries()) {
    for (let j = 0; j < width; j++) {
      numerator *= degree + BigInt(j - i);
    }
  }
  for (const hook of typeAHookLengths(parts)) {
    denominator *= BigInt(hook);
  }
  if (numerator % denominator !== 0n) {
    throw new Error('Nonintegral hook-content dimension');
  }
  return numerator / denominator;
}

/** One work allowance, character check and shape for all requested columns. */
class SchurEvaluation {
  readonly #source: PowerSource;
  readonly #dual: boolean;
  readonly #rows: readonly number[];
  readonly #dimension: bigint;
  readonly #maxTerms: bigint;

  constructor(
    table: OrdinaryCharacterTable,
    character: OrdinaryTableIndex | OrdinaryClassFunction,
    request: Request,
    options: OrdinarySchurOptions,
  ) {
    const charge = allowance(resourceBound(options.maxWork, 4000000n));
    this.#maxTerms = resourceBound(options.maxTerms, 4096n);
    if (this.#maxTerms === 0n) {
      throw new RangeError('maxTerms must be positive');
    }
    this.#source = new PowerSource(
      table,
      character,
      resourceBound(options.maxOrder, 65536n),
      charge,
      'Schur functor',
    );
    const parts = partition(request, resourceBound(options.maxWeight, 256n), charge);
    this.#dimension = dimension(parts, this.#source.character.degree.toBigInt(), charge);
    this.#dual = parts.length > (parts[0] ?? 0);
    this.#rows = parts;
    if (this.#dual) {
      this.#rows = conjugatePartition(parts);
    }
  }

  /** Use the smaller of the ordinary and dual Jacobi–Trudi matrices. */
  entry(column: OrdinaryClassColumn): OrdinarySchurEntry {
    const source = this.#source;
    source.charge(1n);
    let value: C;
    if (column.order === 1n || this.#dimension === 0n || this.#rows.length === 0) {
      value = C.of(this.#dimension);
    } else if (this.#rows.length === 1 && this.#rows[0] === 1) {
      value = source.character.value(column.index);
    } else {
      const determinant = new JacobiTrudi(this.#rows, this.#dual, source.charge, this.#maxTerms);
      const powers = new PowerTraces(source, column, BigInt(determinant.limit));
      const result = determinant.entry(column, powers);
      if (result.value !== undefined) {
        checkCharacterValue(result.value, column);
      }
      return result;
    }
    return Object.freeze({ column, value, unresolvedPowers: Object.freeze([]) });
  }

  /** Only a complete result enters the ordinary class-function arithmetic. */
  character(): OrdinaryClassFunction {
    const table = this.#source.character.table;
    this.#source.charge(table.classCount * (table.rowCount + 2n));
    const values: C[] = [];
    for (const column of table.columns()) {
      const item = this.entry(column);
      if (item.value === undefined) {
        throw new RangeError(
          'Undetermined Schur value on class ' +
            column.label +
            ' requires power residues ' +
            item.unresolvedPowers.join(', '),
        );
      }
      values.push(item.value);
    }
    const result = table.classFunction(values);
    checkCharacter(result, 'Schur functor');
    return result;
  }
}

/** Evaluate a Schur character on one class. Missing power traces stay
 * formal until all exact cancellations have been made. The returned
 * residues are relative to the representative of this class.
 * @throws RangeError for invalid inputs, inconsistencies or exceeded bounds. */
export function ordinarySchurEntry(
  table: OrdinaryCharacterTable,
  character: OrdinaryTableIndex | OrdinaryClassFunction,
  partition: readonly (number | bigint)[],
  column: OrdinaryTableIndex,
  options: OrdinarySchurOptions = {},
): OrdinarySchurEntry {
  const evaluation = new SchurEvaluation(table, character, { parts: partition }, options);
  return evaluation.entry(table.column(column));
}

/** Apply the Schur functor of a partition to a row or an ordinary
 * character on the same table. The empty partition gives the trivial
 * character. Results are conditional on the supplied group data.
 * @throws RangeError for invalid inputs, unresolved powers or exceeded bounds. */
export function ordinarySchurFunctor(
  table: OrdinaryCharacterTable,
  character: OrdinaryTableIndex | OrdinaryClassFunction,
  partition: readonly (number | bigint)[],
  options: OrdinarySchurOptions = {},
): OrdinaryClassFunction {
  return new SchurEvaluation(table, character, { parts: partition }, options).character();
}

/** Character of the nonnegative symmetric power, indexed by a single row.
 * @throws RangeError for invalid inputs, unresolved powers or exceeded bounds. */
export function ordinarySymmetricPower(
  table: OrdinaryCharacterTable,
  character: OrdinaryTableIndex | OrdinaryClassFunction,
  exponent: number | bigint,
  options: OrdinarySchurOptions = {},
): OrdinaryClassFunction {
  return new SchurEvaluation(table, character, { exponent, exterior: false }, options).character();
}

/** Character of the nonnegative exterior power, indexed by a single column.
 * Within the configured bounds it vanishes above the input dimension.
 * @throws RangeError for invalid inputs, unresolved powers or exceeded bounds. */
export function ordinaryExteriorPower(
  table: OrdinaryCharacterTable,
  character: OrdinaryTableIndex | OrdinaryClassFunction,
  exponent: number | bigint,
  options: OrdinarySchurOptions = {},
): OrdinaryClassFunction {
  return new SchurEvaluation(table, character, { exponent, exterior: true }, options).character();
}
