// Power order and Fourier convention of MIT Chevie.jl src/Chars.jl:1295–1325,1371–1400.
// Copyright (c) 2025 Jean Michel and contributors. See LICENSES/Chevie.jl.txt.
import type { CyclotomicNumber as C } from '../algebra/CyclotomicNumber.js';
import { divisors } from '../algebra/Divisors.js';
import { gcd, integer } from '../algebra/Rational.js';
import { resourceBound } from '../coxeter/Computation.js';
import { classesByOrder } from './Axis.js';
import { checkCharacter, ClassFunction } from './ClassFunction.js';
import { cyclicSpectrum } from './CyclicSpectrum.js';
import { canReturn, checkCharacterValue, powerCandidate, residue, unitValue } from './Powers.js';
import { Table } from './Table.js';
import type {
  OrdinaryCharacterRow,
  OrdinaryCharacterTable,
  OrdinaryClassColumn,
  OrdinaryClassFunction,
  OrdinaryCyclicOptions,
  OrdinaryCyclicRestriction,
  OrdinaryTableIndex,
} from './Types.js';

type Charge = (cost: bigint) => void;

/** Reserve logical work before allocating arrays or traversing class and field axes. */
function allowance(maximum: bigint): Charge {
  let remaining = maximum;
  return (cost: bigint): void => {
    if (cost > remaining) {
      throw new RangeError('Cyclic restriction exceeds maxWork');
    }
    remaining -= cost;
  };
}

/** Close supplied maps under composition just on the chosen cyclic subgroup.
 * An exponent k denotes g^k. A path from k under map e ends at ke mod n.
 * The orbit index d=gcd(n,k) groups powers of equal order n/d. */
class CyclicPowers {
  readonly images = new Map<bigint, bigint>();
  readonly #orbits = new Map<bigint, bigint[]>();
  readonly #table: OrdinaryCharacterTable;
  readonly #generator: OrdinaryClassColumn;
  readonly #charge: Charge;
  readonly #f: OrdinaryClassFunction;

  constructor(generator: OrdinaryClassColumn, f: OrdinaryClassFunction, charge: Charge) {
    this.#table = f.table;
    this.#generator = generator;
    this.#charge = charge;
    this.#f = f;
    this.#extend(0n, f.table.identity);
    this.#extend(1n % generator.order, generator.index);
  }

  /** Each residue enters the queue at most once across all calls, even for
   * negative powers or maps returning to the same class. */
  #extend(k: bigint, column: bigint): void {
    const n = this.#generator.order;
    const pending = new Map([[k, column]]);
    for (const [a, j] of pending) {
      const previous = this.images.get(a);
      if (previous !== undefined) {
        if (previous !== j) {
          throw new RangeError('Conflicting compositions of the supplied powers');
        }
        continue;
      }
      this.images.set(a, j);
      const d = gcd(n, a);
      const orbit = this.#orbits.get(d) ?? [];
      orbit.push(a);
      this.#orbits.set(d, orbit);
      this.#charge(1n + BigInt(this.#table.powerExponents.length));
      for (const e of this.#table.powerExponents) {
        const next = residue(a * e, n);
        const target = this.#table.power(j, e);
        const other = pending.get(next) ?? this.images.get(next);
        if (other === undefined) {
          pending.set(next, target);
        } else if (other !== target) {
          throw new RangeError('Conflicting compositions of the supplied powers');
        }
      }
    }
  }

  /** Every reached g^(du) must agree with the unit action on a proposed
   * class for g^d. A class-function argument can extend a partial row axis. */
  #compatible(d: bigint, c: OrdinaryClassColumn): boolean {
    const g = this.#generator;
    const T = this.#table;
    this.#charge(T.rowCount + 1n);
    if (!powerCandidate(T, g, c, d)) {
      return false;
    }
    const x = this.#f.value(c.index);
    for (const k of this.#orbits.get(d) ?? []) {
      const j = this.images.get(k);
      if (j === undefined) {
        throw new Error('Missing cyclic power image');
      }
      if (k === d % g.order) {
        if (j !== c.index) {
          return false;
        }
        continue;
      }
      this.#charge(T.rowCount + 1n);
      if (
        (c.index === j && !canReturn(c, k / d, 1n)) ||
        !powerCandidate(T, c, T.column(j), k / d) ||
        !unitValue(x, c.order, k / d).equals(this.#f.value(j))
      ) {
        return false;
      }
    }
    this.#charge(BigInt(T.powerExponents.length));
    for (const e of T.powerExponents) {
      const j = this.images.get(residue(d * e, g.order));
      if (j !== undefined && T.power(c.index, e) !== j) {
        return false;
      }
    }
    return true;
  }

  /** A character outside the supplied span may separate more columns.
   * Check its unit translates on a resolved orbit against the old rows
   * and use only singletons as new starting points for composition. */
  #additionalValues(d: bigint, base: OrdinaryClassColumn, targets: readonly number[]): void {
    const T = this.#table;
    const r = base.order;
    this.#charge(r);
    for (let u = 2n; u < r; u++) {
      if (gcd(u, r) !== 1n || this.images.has(d * u)) {
        continue;
      }
      this.#charge(BigInt(targets.length) * (T.rowCount + 1n));
      const value = unitValue(this.#f.value(base.index), r, u);
      const allowed = targets.filter((j) => {
        const target = T.column(j);
        if (base.index === target.index && !canReturn(base, u, 1n)) {
          return false;
        }
        return value.equals(this.#f.value(j)) && powerCandidate(T, base, target, u);
      });
      if (allowed.length === 0) {
        throw new RangeError('Missing Galois conjugate of the supplied class function');
      }
      if (allowed.length === 1) {
        this.#extend(d * u, BigInt(allowed[0]));
      }
    }
  }

  /** A unique class seeds more compositions. The gcd can only increase
   * under powering, so processing divisors in ascending order suffices.
   * Even tied classes may all give exactly the same trace. */
  representatives(additional: boolean): {
    values: ReadonlyMap<bigint, C>;
    missing: readonly bigint[];
  } {
    const n = this.#generator.order;
    const T = this.#table;
    this.#charge(n + T.classCount);
    const byOrder = classesByOrder([...T.columns()]);
    let linear: C | undefined;
    if (additional && this.#f.degree.equals(1)) {
      linear = this.#f.value(this.#generator.index);
    }
    const values = new Map<bigint, C>();
    const missing: bigint[] = [];
    for (const divisor of divisors(Number(n))) {
      const d = BigInt(divisor);
      const known = this.images.get(d % n);
      const targets = byOrder.get(n / d) ?? [];
      let choices = targets;
      if (known !== undefined) {
        choices = [Number(known)];
      }
      const scalar = linear?.pow(divisor);
      const candidates = choices.filter(
        (j) =>
          this.#compatible(d, T.column(j)) &&
          (scalar === undefined || scalar.equals(this.#f.value(j))),
      );
      if (candidates.length === 0) {
        throw new RangeError('No compatible class for a cyclic power');
      }
      const first = candidates[0];
      if (candidates.length === 1 && (known === undefined || additional)) {
        if (known === undefined) {
          this.#extend(d % n, BigInt(first));
        }
        if (additional) {
          this.#additionalValues(d, T.column(first), targets);
        }
        if (!this.#compatible(d, T.column(first))) {
          throw new RangeError('Inconsistent Galois orbit of a cyclic power');
        }
      }
      const x = this.#f.value(first);
      if (candidates.every((j) => this.#f.value(j).equals(x))) {
        values.set(d, x);
      } else {
        missing.push(d);
      }
    }
    return { values, missing: Object.freeze(missing) };
  }
}

class Restriction implements OrdinaryCyclicRestriction {
  readonly row: OrdinaryCharacterRow | undefined;
  readonly generator: OrdinaryClassColumn;
  readonly order: bigint;
  readonly complete: boolean;
  readonly unresolvedDivisors: readonly bigint[];
  readonly #f: OrdinaryClassFunction;
  readonly #maxWork: bigint;
  readonly #images: ReadonlyMap<bigint, bigint>;
  readonly #base: ReadonlyMap<bigint, C>;
  readonly #spectrum: readonly bigint[] | undefined;
  #values?: readonly C[];

  constructor(
    f: OrdinaryClassFunction,
    row: OrdinaryCharacterRow | undefined,
    generator: OrdinaryClassColumn,
    maxWork: bigint,
    charge: Charge,
    additional: boolean = false,
  ) {
    this.#f = f;
    this.#maxWork = maxWork;
    this.row = row;
    this.generator = generator;
    this.order = generator.order;
    const powers = new CyclicPowers(generator, f, charge);
    const { values, missing } = powers.representatives(additional);
    this.#images = powers.images;
    this.#base = values;
    this.unresolvedDivisors = missing;
    this.complete = missing.length === 0;
    if (this.complete) {
      this.#spectrum = cyclicSpectrum(this.order, values, f.degree.toBigInt(), charge);
    }
    Object.freeze(this);
  }

  /** Only use a class label fixed by a composition or a unique unit image. */
  knownClass(k: number | bigint): bigint | undefined {
    const a = residue(integer(k), this.order);
    const direct = this.#images.get(a);
    if (direct !== undefined) {
      return direct;
    }
    const d = gcd(a, this.order);
    const base = this.#images.get(d);
    if (base === undefined) {
      return undefined;
    }
    return this.#f.table.knownPower(base, a / d);
  }

  /** The Galois action gives all unit translates of a single divisor value. */
  knownValue(k: number | bigint): C | undefined {
    const a = residue(integer(k), this.order);
    const direct = this.#images.get(a);
    if (direct !== undefined) {
      return this.#f.value(direct);
    }
    const d = gcd(a, this.order);
    const x = this.#base.get(d);
    if (x === undefined) {
      return undefined;
    }
    return unitValue(x, this.order / d, a / d);
  }

  /** Require a determined trace at the requested exponent. */
  value(k: number | bigint): C {
    const x = this.knownValue(k);
    if (x === undefined) {
      throw new RangeError('Undetermined cyclic character value');
    }
    return x;
  }

  /** Materialize the Chevie.jl vector only on request, identity last. */
  values(): readonly C[] {
    if (!this.complete) {
      throw new RangeError('Undetermined cyclic character values');
    }
    if (this.#values === undefined) {
      const charge = allowance(this.#maxWork);
      charge(this.order);
      const result: C[] = [];
      for (let k = 1n; k <= this.order; k++) {
        const x = this.#base.get(gcd(k, this.order));
        if (x !== undefined && !this.#images.has(k % this.order)) {
          charge(BigInt(x.order));
        }
        result.push(this.value(k));
      }
      this.#values = Object.freeze(result);
    }
    return this.#values;
  }

  /** Individual exponents follow the same residue convention as the traces. */
  multiplicity(j: number | bigint): bigint {
    return this.multiplicities()[Number(residue(integer(j), this.order))];
  }

  /** A partial trace vector cannot furnish the complete Fourier transform. */
  multiplicities(): readonly bigint[] {
    if (this.#spectrum === undefined) {
      throw new RangeError('Undetermined cyclic character values prevent Fourier inversion');
    }
    return this.#spectrum;
  }
}

/** Restrict an ordinary character to the cyclic group generated by a class
 * representative. Accept a supplied row or an ordinary character given as a
 * class function on this same table. The checks are necessary conditions
 * under these hypotheses and do not prove that a representation exists.
 * @throws RangeError for invalid or inconsistent data or a computation limit.
 * Missing traces are recorded in unresolvedDivisors. */
export function ordinaryCyclicRestriction(
  table: OrdinaryCharacterTable,
  character: OrdinaryTableIndex | OrdinaryClassFunction,
  column: OrdinaryTableIndex,
  options: OrdinaryCyclicOptions = {},
): OrdinaryCyclicRestriction {
  if (!(table instanceof Table)) {
    throw new RangeError('Expected an ordinary character table');
  }
  const generator = table.column(column);
  const maxOrder = resourceBound(options.maxOrder, 65536n);
  if (generator.order > maxOrder || generator.order > 0xffffffffn) {
    throw new RangeError('Cyclic order exceeds maxOrder or the array index limit');
  }
  const maxWork = resourceBound(options.maxWork, 4000000n);
  const charge = allowance(maxWork);
  if (typeof character !== 'object') {
    return new Restriction(
      table.character(character),
      table.row(character),
      generator,
      maxWork,
      charge,
    );
  }
  if (!(character instanceof ClassFunction) || character.table !== table) {
    throw new RangeError('Expected an ordinary character on this table');
  }
  charge(table.classCount * (table.rowCount + 3n));
  const residual = checkCharacter(character, 'Cyclic restriction');
  for (const c of table.columns()) {
    checkCharacterValue(character.value(c.index), c);
  }
  return new Restriction(character, undefined, generator, maxWork, charge, residual !== 0n);
}
