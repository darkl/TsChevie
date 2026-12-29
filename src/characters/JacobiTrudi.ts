// The power sums follow MIT Chevie.jl src/Chars.jl:1327–1368.
// Copyright (c) 2025 Jean Michel and contributors. See LICENSES/Chevie.jl.txt.
import { CyclotomicNumber as C } from '../algebra/CyclotomicNumber.js';
import { Rational } from '../algebra/Rational.js';
import type { Charge, PowerTraces } from './PowerTraces.js';
import type { OrdinaryClassColumn, OrdinarySchurEntry } from './Types.js';

type Polynomial = ReadonlyMap<bigint, C>;
type Matrix = readonly (readonly Polynomial[])[];

/** Evaluate a Jacobi–Trudi determinant with coefficients in the
 * cyclotomic field and one formal variable per unresolved power residue.
 * All divisions in Newton's identities are by positive integers. */
export class JacobiTrudi {
  readonly #rows: readonly number[];
  readonly #dual: boolean;
  readonly #charge: Charge;
  readonly #maxTerms: bigint;
  readonly #radix: bigint;
  readonly #variables = new Map<bigint, bigint>();
  readonly #zero: Polynomial = new Map<bigint, C>();
  readonly #one: Polynomial = new Map([[0n, C.of(1)]]);
  readonly limit: number;
  #next = 1n;

  constructor(rows: readonly number[], dual: boolean, charge: Charge, maxTerms: bigint) {
    this.#rows = rows;
    this.#dual = dual;
    this.#charge = charge;
    this.#maxTerms = maxTerms;
    this.limit = rows[0] + rows.length - 1;
    const h = BigInt(this.limit),
      r = BigInt(rows.length);
    // A Newton coefficient contains at most h factors. At most r of
    // these occur in any intermediate determinant product. Radix rh+1
    // makes addition of monomial codes carry-free in every variable.
    this.#radix = r * h + 1n;
    charge((h * (h + 1n)) / 2n + r ** 4n);
  }

  /** A known power is a constant. Repeated unknown residues must use
   * the same indeterminate, including in different determinant entries. */
  #trace(value: C | undefined, residue: bigint): Polynomial {
    if (value !== undefined) {
      if (value.isZero) {
        return this.#zero;
      }
      return new Map([[0n, value]]);
    }
    let key = this.#variables.get(residue);
    if (key === undefined) {
      key = this.#next;
      this.#variables.set(residue, key);
      this.#next *= this.#radix;
    }
    return new Map([[key, C.of(1)]]);
  }

  /** Collect equal monomials as they arise. A zero coefficient never
   * keeps a dependency on a missing power. */
  #add(out: Map<bigint, C>, key: bigint, coefficient: C): void {
    const previous = out.get(key);
    if (previous !== undefined) {
      coefficient = previous.add(coefficient);
    }
    if (coefficient.isZero) {
      out.delete(key);
    } else {
      out.set(key, coefficient);
      if (BigInt(out.size) > this.#maxTerms) {
        throw new RangeError('Schur polynomial exceeds maxTerms');
      }
    }
  }

  /** Accumulate a signed polynomial product into a fresh sum. */
  #product(out: Map<bigint, C>, a: Polynomial, b: Polynomial, negative: boolean = false): void {
    if (a.size === 0 || b.size === 0) {
      return;
    }
    this.#charge(BigInt(a.size) * BigInt(b.size));
    for (const [i, x] of a) {
      for (const [j, y] of b) {
        let value = x.mul(y);
        if (negative) {
          value = value.neg();
        }
        this.#add(out, i + j, value);
      }
    }
  }

  /** Complete or elementary symmetric functions from power sums.
   * For a matrix the elementary sequence ends in its determinant. */
  #newton(traces: readonly Polynomial[], elementary: boolean): Polynomial[] {
    const result = [this.#one];
    for (let k = 1; k <= traces.length; k++) {
      const coefficient = new Map<bigint, C>();
      for (let i = 1; i <= k; i++) {
        this.#product(coefficient, result[k - i], traces[i - 1], elementary && i % 2 === 0);
      }
      this.#charge(BigInt(coefficient.size));
      const reciprocal = new Rational(1, k);
      for (const [key, x] of coefficient) {
        coefficient.set(key, x.mul(reciprocal));
      }
      result.push(coefficient);
    }
    return result;
  }

  /** The trace sequence avoids division by pivots which could vanish
   * identically or only after the missing powers become known. */
  #determinant(matrix: Matrix): Polynomial {
    const n = matrix.length;
    if (n === 1) {
      return matrix[0][0];
    }
    let power = matrix;
    const traces: Polynomial[] = [];
    for (let k = 1; k <= n; k++) {
      const trace = new Map<bigint, C>();
      for (let i = 0; i < n; i++) {
        this.#charge(BigInt(power[i][i].size));
        for (const [key, x] of power[i][i]) {
          this.#add(trace, key, x);
        }
      }
      traces.push(trace);
      if (k < n) {
        power = power.map((row) =>
          matrix.map((_, j) => {
            const cell = new Map<bigint, C>();
            for (let i = 0; i < n; i++) {
              this.#product(cell, row[i], matrix[i][j]);
            }
            return cell;
          }),
        );
      }
    }
    return this.#newton(traces, true)[n];
  }

  /** Evaluate at the supplied powers of one representative. The
   * transposed partition uses elementary functions with the same indices. */
  entry(column: OrdinaryClassColumn, powers: PowerTraces): OrdinarySchurEntry {
    const traces: Polynomial[] = [];
    const byResidue = new Map<bigint, Polynomial>();
    for (let i = 1; i <= this.limit; i++) {
      const k = BigInt(i) % column.order;
      let trace = byResidue.get(k);
      if (trace === undefined) {
        trace = this.#trace(powers.knownValue(k, this.#charge), k);
        byResidue.set(k, trace);
      }
      traces.push(trace);
    }
    const functions = this.#newton(traces, this.#dual);
    const matrix = this.#rows.map((part, i) =>
      this.#rows.map((_, j) => functions[part - i + j] ?? this.#zero),
    );
    const polynomial = this.#determinant(matrix);
    this.#charge(BigInt(this.#variables.size) * BigInt(polynomial.size));
    const unresolvedPowers: bigint[] = [];
    for (const [exponent, place] of this.#variables) {
      for (const key of polynomial.keys()) {
        if ((key / place) % this.#radix !== 0n) {
          unresolvedPowers.push(exponent);
          break;
        }
      }
    }
    unresolvedPowers.sort((a, b) => Number(a - b));
    let value: C | undefined;
    if (unresolvedPowers.length === 0) {
      value = polynomial.get(0n) ?? C.of(0);
    }
    return Object.freeze({ column, value, unresolvedPowers: Object.freeze(unresolvedPowers) });
  }
}
