import { Rational } from '../../algebra/Rational.js';
import { ProductVector } from '../characters/products/TableIndex.js';
import type {
  WeylClassFunction,
  WeylCharacterTable,
  WeylClassFunctionOptions,
  WeylCoefficient,
  WeylConstituent,
  WeylScalar,
  WeylTableIndex,
} from './Types.js';
import {
  checkClasses,
  checkSupport,
  localCharacter,
  localTensor,
  localScalar,
  tensorCoefficients,
  type FunctionContext,
  type TensorTerm,
} from './FunctionModel.js';

/** Shared exact pointwise and Fourier operations; construction stays behind the table facade. */
class OrdinaryFunction implements WeylClassFunction {
  readonly table: WeylCharacterTable;
  readonly #context: FunctionContext;
  readonly #terms: readonly TensorTerm[] | undefined;
  readonly #values: ProductVector<Rational>;

  constructor(
    context: FunctionContext,
    terms: readonly TensorTerm[] | undefined,
    at?: (i: bigint) => Rational,
  ) {
    this.table = context.table;
    this.#context = context;
    this.#terms = terms?.filter((t) => !t.coefficient.equals(0));
    this.#values = new ProductVector(
      this.table.size,
      at ??
        ((j) => {
          const tuple = context.tuple(j);
          let result = new Rational(0);
          for (const term of this.#terms ?? []) {
            let value = term.coefficient;
            for (const [k, f] of term.factors.entries()) {
              value = value.mul(f.value(tuple[k]));
            }
            result = result.add(value);
          }
          return result;
        }),
    );
  }

  get degree(): Rational {
    return this.value(0n);
  }
  get values(): readonly Rational[] {
    return this.#values.all();
  }
  value(column: WeylTableIndex): Rational {
    return this.#values.at(this.#context.index(column));
  }

  #other(other: WeylClassFunction): OrdinaryFunction {
    if (other.table !== this.table) {
      throw new RangeError('Class-function operations require the same table object');
    }
    if (other instanceof OrdinaryFunction) {
      return other;
    }
    return new OrdinaryFunction(this.#context, undefined, (j) => Rational.of(other.value(j)));
  }

  add(other: WeylClassFunction): WeylClassFunction {
    const g = this.#other(other);
    if (this.#terms !== undefined && g.#terms !== undefined) {
      return new OrdinaryFunction(this.#context, [...this.#terms, ...g.#terms]);
    }
    return new OrdinaryFunction(this.#context, undefined, (j) => this.value(j).add(g.value(j)));
  }
  sub(other: WeylClassFunction): WeylClassFunction {
    return this.add(this.#other(other).scale(-1));
  }
  scale(scalar: WeylScalar): WeylClassFunction {
    const c = Rational.of(scalar);
    if (c.equals(0)) {
      return new OrdinaryFunction(this.#context, []);
    }
    if (this.#terms !== undefined) {
      return new OrdinaryFunction(
        this.#context,
        this.#terms.map((t) => ({ ...t, coefficient: t.coefficient.mul(c) })),
      );
    }
    return new OrdinaryFunction(this.#context, undefined, (j) => this.value(j).mul(c));
  }
  tensor(other: WeylClassFunction): WeylClassFunction {
    const g = this.#other(other);
    if (this.#terms?.length === 0 || g.#terms?.length === 0) {
      return new OrdinaryFunction(this.#context, []);
    }
    if (this.#terms !== undefined && g.#terms !== undefined) {
      return new OrdinaryFunction(
        this.#context,
        this.#terms.flatMap((a) =>
          g.#terms!.map((b) => ({
            coefficient: a.coefficient.mul(b.coefficient),
            factors: this.#context.factors.map((factor, k) =>
              localTensor(factor, a.factors[k], b.factors[k]),
            ),
          })),
        ),
      );
    }
    return new OrdinaryFunction(this.#context, undefined, (j) => this.value(j).mul(g.value(j)));
  }

  scalarProduct(other: WeylClassFunction, options: WeylClassFunctionOptions = {}): Rational {
    const g = this.#other(other);
    if (this.#terms?.length === 0 || g.#terms?.length === 0) {
      return new Rational(0);
    }
    if (this.#terms !== undefined && g.#terms !== undefined) {
      let result = new Rational(0);
      for (const a of this.#terms) {
        for (const b of g.#terms) {
          let value = a.coefficient.mul(b.coefficient);
          for (const [k, factor] of this.#context.factors.entries()) {
            value = value.mul(localScalar(factor, a.factors[k], b.factors[k], options));
            if (value.equals(0)) {
              break;
            }
          }
          result = result.add(value);
        }
      }
      return result;
    }
    checkClasses(this.table.size, options);
    let result = new Rational(0);
    for (let j = 0n; j < this.table.size; j++) {
      result = result.add(this.value(j).mul(g.value(j)).div(this.table.column(j).centralizer));
    }
    return result;
  }

  multiplicity(row: WeylTableIndex, options: WeylClassFunctionOptions = {}): Rational {
    return this.scalarProduct(characterFunction(this.#context, this.#context.index(row)), options);
  }
  *coefficients(
    options: WeylClassFunctionOptions = {},
  ): Generator<WeylCoefficient, void, undefined> {
    if (this.#terms !== undefined) {
      const entries = [...tensorCoefficients(this.#context, this.#terms, options)].sort(
        ([a], [b]) => (a < b ? -1 : Number(a > b)),
      );
      for (const [i, multiplicity] of entries) {
        yield Object.freeze({ ...this.table.row(i), multiplicity });
      }
      return;
    }
    checkClasses(this.table.size, options);
    let count = 0n;
    for (let i = 0n; i < this.table.size; i++) {
      const multiplicity = this.multiplicity(i, options);
      if (!multiplicity.equals(0)) {
        checkSupport(++count, options);
        yield Object.freeze({ ...this.table.row(i), multiplicity });
      }
    }
  }
  *decompose(options: WeylClassFunctionOptions = {}): Generator<WeylConstituent, void, undefined> {
    for (const coefficient of this.coefficients(options)) {
      if (coefficient.multiplicity.denominator !== 1n) {
        throw new RangeError(
          'Ordinary character decomposition requires integral multiplicities; use coefficients() for rational class functions',
        );
      }
      yield Object.freeze({ ...coefficient, multiplicity: coefficient.multiplicity.toBigInt() });
    }
  }
}

/** A pure tensor of ordered irreducibles, including the empty tensor for the unit. */
export function characterFunction(context: FunctionContext, index: bigint): WeylClassFunction {
  const indices = context.tuple(index);
  return new OrdinaryFunction(context, [
    {
      coefficient: new Rational(1),
      factors: context.factors.map((factor, k) => localCharacter(factor, indices[k])),
    },
  ]);
}

/** Constants are multiples of the product trivial character, preserving sparse Fourier support. */
export function constantFunction(context: FunctionContext, scalar: WeylScalar): WeylClassFunction {
  return new OrdinaryFunction(context, [
    {
      coefficient: Rational.of(scalar),
      factors: context.factors.map((factor) => localCharacter(factor, factor.trivial)),
    },
  ]);
}

/** A callback is intentionally unstructured; it cannot promise a product factorization. */
export function callbackFunction(
  context: FunctionContext,
  at: (index: bigint) => WeylScalar,
): WeylClassFunction {
  return new OrdinaryFunction(context, undefined, (index) => Rational.of(at(index)));
}
