// Hermitian convention of MIT Chevie.jl src/Chars.jl:1264–1293.
// Copyright (c) 2025 Jean Michel and contributors. See LICENSES/Chevie.jl.txt.
import { classPairing } from '../algebra/ClassSums.js';
import { CyclotomicNumber as C, type CyclotomicNumberInput } from '../algebra/CyclotomicNumber.js';
import { checkList, MapConflict } from './Axis.js';
import type {
  OrdinaryCharacterTable,
  OrdinaryClassFunction,
  OrdinaryCoefficient,
  OrdinaryConstituent,
  OrdinaryTableIndex,
} from './Types.js';

/** A dense immutable vector over a checked, explicitly supplied class axis. */
export class ClassFunction implements OrdinaryClassFunction {
  readonly table: OrdinaryCharacterTable;
  readonly values: readonly C[];
  constructor(table: OrdinaryCharacterTable, values: readonly CyclotomicNumberInput[]) {
    checkList(values, 'ordinary class values', table.classCount);
    this.table = table;
    this.values = Object.freeze(Array.from(values, C.of));
    Object.freeze(this);
  }
  get degree(): C {
    return this.values[Number(this.table.identity)];
  }
  value(column: OrdinaryTableIndex): C {
    return this.values[Number(this.table.column(column).index)];
  }

  /** Arithmetic requires both axes and their order to agree by construction. */
  #check(other: OrdinaryClassFunction): void {
    if (other.table !== this.table) {
      throw new RangeError('Class functions require the same table object');
    }
  }
  add(other: OrdinaryClassFunction): OrdinaryClassFunction {
    this.#check(other);
    return this.table.classFunction(this.values.map((x, j) => x.add(other.values[j])));
  }
  sub(other: OrdinaryClassFunction): OrdinaryClassFunction {
    this.#check(other);
    return this.table.classFunction(this.values.map((x, j) => x.sub(other.values[j])));
  }
  tensor(other: OrdinaryClassFunction): OrdinaryClassFunction {
    this.#check(other);
    return this.table.classFunction(this.values.map((x, j) => x.mul(other.values[j])));
  }
  scale(scalar: CyclotomicNumberInput): OrdinaryClassFunction {
    const c = C.of(scalar);
    return this.table.classFunction(this.values.map((x) => x.mul(c)));
  }
  conjugate(): OrdinaryClassFunction {
    return this.table.classFunction(this.values.map((x) => x.conjugate()));
  }
  scalarProduct(other: OrdinaryClassFunction): C {
    this.#check(other);
    return classPairing(
      this.table.classCount,
      (j) => this.values[Number(j)],
      (j) => other.values[Number(j)].conjugate(),
      (j) => this.table.column(j).centralizer,
      C.of(0),
    );
  }
  multiplicity(row: OrdinaryTableIndex): C {
    return this.scalarProduct(this.table.character(row));
  }
  coefficients(): readonly OrdinaryCoefficient[] {
    const result: OrdinaryCoefficient[] = [];
    for (const row of this.table.rows()) {
      const multiplicity = this.multiplicity(row.index);
      if (!multiplicity.isZero) {
        result.push(Object.freeze({ ...row, multiplicity }));
      }
    }
    return Object.freeze(result);
  }
  /** For integral coefficients the squared projection norm is sum m_i².
   * Equality with the original norm checks the entire residual at once. */
  decompose(): readonly OrdinaryConstituent[] {
    const result: OrdinaryConstituent[] = [];
    let norm = 0n;
    for (const term of this.coefficients()) {
      const c = term.multiplicity;
      if (!c.isRational || c.toRational().denominator !== 1n) {
        throw new RangeError('Virtual characters require integral multiplicities');
      }
      const multiplicity = c.toBigInt();
      norm += multiplicity * multiplicity;
      result.push(Object.freeze({ ...term, multiplicity }));
    }
    if (!this.table.isComplete && !this.scalarProduct(this).equals(norm)) {
      throw new RangeError('The function lies outside the span of the supplied characters');
    }
    return Object.freeze(result);
  }
}

type Operation =
  | 'Restriction'
  | 'Induction'
  | 'Cyclic eigenspace'
  | 'Adams operation'
  | 'Schur functor'
  | 'Cyclic restriction';

/** Multiplicities of genuine characters are nonnegative integers. */
function multiplicity(value: C, operation: Operation): bigint {
  if (
    !value.isRational ||
    value.toRational().denominator !== 1n ||
    value.toRational().numerator < 0n
  ) {
    throw new MapConflict(operation + ' requires nonnegative integral multiplicities');
  }
  return value.toBigInt();
}

/** Include the trivial character even if its row is missing. */
export function* knownCharacters(
  table: OrdinaryCharacterTable,
): Generator<OrdinaryClassFunction, void, undefined> {
  let haveTrivial = table.isComplete;
  for (const row of table.rows()) {
    const f = table.character(row.index);
    if (row.degree === 1n && f.values.every((x) => x.equals(1))) {
      haveTrivial = true;
    }
    yield f;
  }
  if (!haveTrivial) {
    yield table.constant(1);
  }
}

/** A residual sum of unknown irreducibles of degree D has integral norm
 * between 1 and D² if D is positive, and zero norm exactly when D is zero.
 * Return D to distinguish a character accounted for by the known rows. */
export function checkCharacter(value: OrdinaryClassFunction, operation: Operation): bigint {
  let degree = value.degree.toBigInt(),
    norm = multiplicity(value.scalarProduct(value), operation);
  for (const row of knownCharacters(value.table)) {
    const m = multiplicity(value.scalarProduct(row), operation);
    norm -= m * m;
    degree -= m * row.degree.toBigInt();
  }
  if (degree < 0n || norm < 0n || norm > degree * degree || (norm === 0n) !== (degree === 0n)) {
    throw new MapConflict(operation + ' has inconsistent residual degree and norm');
  }
  return degree;
}
