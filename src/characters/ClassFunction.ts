// Hermitian convention of MIT Chevie.jl src/Chars.jl:1264–1293.
// Copyright (c) 2025 Jean Michel and contributors. See LICENSES/Chevie.jl.txt.
import { classPairing } from '../algebra/ClassSums.js';
import { CyclotomicNumber as C, type CyclotomicNumberInput } from '../algebra/CyclotomicNumber.js';
import { checkList } from './Axis.js';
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
