import type { Coxeter, Word } from '../../coxeter/Coxeter.js';
import { Rational, integer } from '../../algebra/Rational.js';
import { lcm } from '../../algebra/Rational.js';
import {
  tableIndex,
  exactFactorIndices,
  ProductVector,
  arrayLength,
} from '../characters/products/TableIndex.js';
import type { HeckeFactorParameter } from '../characters/HeckeCharacterTypes.js';
import type {
  WeylCharacterTable,
  WeylTableIndex,
  WeylParameter,
  WeylCharacterRow,
  WeylClassColumn,
  WeylClassFunction,
  WeylScalar,
} from './Types.js';
import type { WeylFactor } from './Factor.js';
import type { FunctionContext } from './FunctionModel.js';
import { checkedWord } from './Words.js';
import { characterFunction, constantFunction, callbackFunction } from './ClassFunction.js';

function unitParameter(): HeckeFactorParameter {
  return Object.freeze({ family: 'A' as const, partition: Object.freeze([1]) });
}

/** Indexed ordinary facade. Connected providers and entries stay behind the async loader. */
class OrdinaryTable implements WeylCharacterTable {
  readonly group: Coxeter;
  readonly family: WeylParameter['family'];
  readonly size: bigint;
  readonly order: bigint;
  readonly factorSizes: readonly bigint[];
  readonly #factors: readonly WeylFactor[];
  readonly #context: FunctionContext;
  readonly #rows: ProductVector<WeylCharacterRow>;
  readonly #columns: ProductVector<WeylClassColumn>;

  constructor(group: Coxeter, factors: readonly WeylFactor[]) {
    this.group = group;
    this.#factors = Object.freeze([...factors]);
    this.factorSizes = Object.freeze(factors.map((f) => f.size));
    this.size = this.factorSizes.reduce((n, d) => n * d, 1n);
    this.order = factors.reduce((n, f) => n * f.order, 1n);
    if (this.order !== group.orderBigInt) {
      throw new Error('Inconsistent finite Weyl component orders');
    }
    this.family = 'product';
    if (factors.length === 1) {
      this.family = factors[0].family;
    } else if (factors.length === 0) {
      this.family = 'A';
    }
    this.#context = {
      table: this,
      factors: this.#factors,
      index: (i) => this.#index(i),
      tuple: (i) => this.#tuple(i),
    };
    this.#rows = new ProductVector(this.size, (i) => this.#row(i));
    this.#columns = new ProductVector(this.size, (j) => this.#column(j));
    Object.freeze(this);
  }

  #index(i: WeylTableIndex): bigint {
    return tableIndex(i, this.factorSizes, this.size);
  }
  #tuple(i: bigint): readonly bigint[] {
    return exactFactorIndices(i, this.factorSizes);
  }

  #parameter(
    indices: readonly bigint[],
    factors: readonly { readonly parameter: HeckeFactorParameter }[],
    kind: 'character' | 'class',
  ): WeylParameter {
    if (factors.length === 0) {
      return unitParameter();
    }
    return Object.freeze({
      family: 'product',
      kind,
      indices,
      factors: Object.freeze(factors.map((f) => f.parameter)),
    });
  }
  #row(i: bigint): WeylCharacterRow {
    const indices = this.#tuple(i),
      rows = this.#factors.map((f, k) => f.row(indices[k]));
    if (rows.length === 1) {
      return rows[0];
    }
    return Object.freeze({
      index: i,
      label: rows.map((r) => r.label).join(',') || '1',
      parameter: this.#parameter(indices, rows, 'character'),
      degree: rows.reduce((n, r) => n * r.degree, 1n),
    });
  }
  #column(j: bigint): WeylClassColumn {
    const indices = this.#tuple(j),
      columns = this.#factors.map((f, k) => f.column(indices[k]));
    if (columns.length === 1) {
      return columns[0];
    }
    const centralizer = columns.reduce((n, c) => n * c.centralizer, 1n);
    return Object.freeze({
      index: j,
      label: columns.map((c) => c.label).join(',') || '1',
      parameter: this.#parameter(indices, columns, 'class'),
      word: Object.freeze(columns.flatMap((c) => c.word)),
      centralizer,
      classSize: this.order / centralizer,
      order: columns.map((c) => c.order).reduce(lcm, 1n),
    });
  }

  row(index: WeylTableIndex): WeylCharacterRow {
    return this.#rows.at(this.#index(index));
  }
  column(index: WeylTableIndex): WeylClassColumn {
    return this.#columns.at(this.#index(index));
  }

  #locate(p: WeylParameter, kind: 'character' | 'class'): bigint {
    if (this.#factors.length === 1 && p.family !== 'product') {
      if (kind === 'character') {
        return this.#factors[0].rowIndex(p);
      }
      return this.#factors[0].classIndex(p);
    }
    if (
      this.#factors.length === 0 &&
      p.family === 'A' &&
      p.partition.length === 1 &&
      p.partition[0] === 1
    ) {
      return 0n;
    }
    if (p.family !== 'product' || p.kind !== kind || p.factors.length !== this.#factors.length) {
      throw new RangeError('Expected one native Weyl parameter per connected factor');
    }
    const indices = this.#factors.map((f, k) =>
      kind === 'character' ? f.rowIndex(p.factors[k]) : f.classIndex(p.factors[k]),
    );
    const index = this.#index(indices);
    if (this.#index(p.indices) !== index) {
      throw new RangeError('Product indices disagree with their native Weyl parameters');
    }
    return index;
  }
  rowIndex(p: WeylParameter): bigint {
    return this.#locate(p, 'character');
  }
  classIndex(p: WeylParameter): bigint {
    return this.#locate(p, 'class');
  }
  *rows(): Generator<WeylCharacterRow, void, undefined> {
    for (let i = 0n; i < this.size; i++) {
      yield this.row(i);
    }
  }
  *columns(): Generator<WeylClassColumn, void, undefined> {
    for (let j = 0n; j < this.size; j++) {
      yield this.column(j);
    }
  }

  value(row: WeylTableIndex, column: WeylTableIndex): bigint {
    const rows = this.#tuple(this.#index(row)),
      columns = this.#tuple(this.#index(column));
    return this.#factors.reduce((n, f, k) => n * f.value(rows[k], columns[k]), 1n);
  }
  power(column: WeylTableIndex, exponent: number | bigint): bigint {
    const indices = this.#tuple(this.#index(column)),
      k = integer(exponent);
    return this.#index(this.#factors.map((factor, i) => factor.power(indices[i], k)));
  }
  classOf(word: Word): bigint {
    const input = checkedWord(word, this.group.rank.length);
    return this.#index(
      this.#factors.map((f, k) => {
        const frame = this.group.cartantype[k][1];
        return f.classOf(input.filter((s) => frame.includes(s)));
      }),
    );
  }
  powerMap(exponent: number | bigint): readonly bigint[] {
    const k = integer(exponent);
    return Object.freeze(
      Array.from({ length: arrayLength(this.size) }, (_, j) => this.power(j, k)),
    );
  }
  character(row: WeylTableIndex): WeylClassFunction {
    return characterFunction(this.#context, this.#index(row));
  }
  constant(value: WeylScalar): WeylClassFunction {
    return constantFunction(this.#context, value);
  }
  classFunction(
    values: readonly WeylScalar[] | ((column: bigint) => WeylScalar),
  ): WeylClassFunction {
    if (typeof values === 'function') {
      return callbackFunction(this.#context, values);
    }
    if (BigInt(values.length) !== this.size) {
      throw new RangeError('Class-function vector length must equal the Weyl class count');
    }
    const snapshot = values.map(Rational.of);
    return callbackFunction(this.#context, (i) => snapshot[Number(i)]);
  }
}

/**
 * Load only the ordinary Weyl providers for the identified Cartan components.
 * The returned interface is synchronous and indexed. Classical Murnaghan–Nakayama
 * algorithms need no full partition catalog; exceptional traces specialize the
 * native generic table at (1,-1) and its native root, with separate prime maps.
 * This is a group character table, not a singular-specialization irreducibility claim.
 * @example
 * const table = await weylCharacterTable(new Coxeter('A', 3));
 * const square = table.character(1).tensor(table.character(1));
 * [...square.decompose()].map(c => c.multiplicity); // [1n, 1n, 1n, 1n]
 */
export async function weylCharacterTable(group: Coxeter): Promise<WeylCharacterTable> {
  const factors = await Promise.all(
    group.cartantype.map(async ([type, frame]) => {
      if (type === 'A' || type === 'B' || type === 'C' || type === 'D') {
        const { classicalWeylFactor } = await import('./ClassicalFactors.js');
        return classicalWeylFactor(type, frame);
      }
      const { exceptionalWeylFactor } = await import('./ExceptionalFactor.js');
      return exceptionalWeylFactor(type, frame);
    }),
  );
  return new OrdinaryTable(group, factors);
}
