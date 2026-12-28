// A polynomial lattice for the D constituents of two equal diagrams.
// See docs/hecke-even-signed.md for the cyclic line and the shifted degree argument.
import { MultivariateLaurentPolynomial as P } from '../../../algebra/MultivariateLaurentPolynomial.js';
import { gcd, Rational } from '../../../algebra/Rational.js';
import type { HeckeParameters } from '../../HeckeTypes.js';
import { homogeneousTraceEvaluator } from '../../characters/HomogeneousTraces.js';
import { cachedGenerator, type Column, type GeneratorColumn } from '../TableauAction.js';
import type { BitableauBasis } from '../type-b/Bitableaux.js';

// Working vectors are sparse by row. Each occupied row stores coefficients
// from degree zero upwards, with no trailing zeros. Only the residual is mutated.
type Vector = Map<number, bigint[]>;
interface Lead {
  readonly row: number;
  readonly height: number;
  readonly coefficient: bigint;
}
interface Pivot extends Lead {
  readonly index: number;
  readonly vector: Vector;
}

/** The subgroup permuting the doubled rows has a unique trivial line.
 * At (q,-1) the sum of all balanced shuffles in each row spans it. */
function rowSum(basis: BitableauBasis): Vector {
  const shape = basis.first.shape;
  const colours: number[] = [];
  const seed: Vector = new Map<number, bigint[]>();
  function visit(row: number, zeros: number, ones: number): void {
    if (zeros + ones === 0) {
      if (row + 1 === shape.length) {
        seed.set(basis.index(colours, 0, 0), [1n]);
      } else {
        visit(row + 1, shape[row + 1], shape[row + 1]);
      }
      return;
    }
    if (zeros > 0) {
      colours.push(0);
      visit(row, zeros - 1, ones);
      colours.pop();
    }
    if (ones > 0) {
      colours.push(1);
      visit(row, zeros, ones - 1);
      colours.pop();
    }
  }
  visit(0, shape[0], shape[0]);
  return seed;
}

function inversions(word: readonly number[]): number {
  let count = 0;
  for (let i = 1; i < word.length; i++) {
    for (let j = 0; j < i; j++) {
      if (word[j] > word[i]) {
        count++;
      }
    }
  }
  return count;
}

/** The degree of a basis vector is the number of exchanges in its shuffle
 * and both standardizations. Each D generator raises degree by at most one. */
function leadingTerm(basis: BitableauBasis): (v: Vector) => Lead {
  const shifts = new Map<number, number>();
  return (v: Vector): Lead => {
    let row = -1,
      height = -1,
      coefficient = 0n;
    for (const [j, p] of v) {
      let shift = shifts.get(j);
      if (shift === undefined) {
        const { colours, first, second } = basis.position(j);
        shift =
          inversions(colours) +
          inversions(basis.first.word(first)) +
          inversions(basis.second.word(second));
        shifts.set(j, shift);
      }
      const h = shift + p.length - 1;
      if (h > height || (h === height && j < row)) {
        row = j;
        height = h;
        coefficient = p[p.length - 1];
      }
    }
    return { row, height, coefficient };
  };
}

/** Accumulate c q^k p in one row, without allocating an intermediate
 * polynomial for each elementary column operation. */
function accumulate(v: Vector, row: number, c: bigint, k: number, p: readonly bigint[]): void {
  let value = v.get(row);
  if (value === undefined) {
    value = [];
    v.set(row, value);
  }
  while (value.length < k + p.length) {
    value.push(0n);
  }
  for (let i = 0; i < p.length; i++) {
    value[k + i] += c * p[i];
  }
  while (value[value.length - 1] === 0n) {
    value.pop();
  }
  if (value.length === 0) {
    v.delete(row);
  }
}

interface Term {
  readonly row: number;
  readonly exponent: number;
  readonly coefficient: bigint;
}

/** Convert the normalized integral action once per reached column. */
function action(generator: GeneratorColumn, rank: number): (s: number, v: Vector) => Vector {
  const cache = Array.from({ length: rank }, () => new Map<number, Term[]>());
  function column(s: number, j: number): readonly Term[] {
    let out = cache[s].get(j);
    if (out === undefined) {
      out = [];
      for (const [row, p] of generator(s, j)) {
        for (const { powers, coefficient } of p.terms) {
          out.push({ row, exponent: powers[0]?.[1] ?? 0, coefficient: coefficient.toBigInt() });
        }
      }
      cache[s].set(j, out);
    }
    return out;
  }
  return (s: number, v: Vector): Vector => {
    const result: Vector = new Map<number, bigint[]>();
    for (const [i, x] of v) {
      for (const { row, exponent, coefficient } of column(s, i)) {
        accumulate(result, row, coefficient, exponent, x);
      }
    }
    return result;
  };
}

/** Cancel one leading term over Q[q] while storing integer coefficients.
 * The optional callback receives the numerator and the clearing factor. */
function cancel(
  v: Vector,
  head: Lead,
  pivot: Pivot,
  record?: (c: bigint, d: bigint) => void,
): void {
  let common = gcd(head.coefficient, pivot.coefficient);
  if (pivot.coefficient < 0n) {
    common = -common;
  }
  const c = head.coefficient / common,
    d = pivot.coefficient / common;
  if (d !== 1n) {
    for (const p of v.values()) {
      for (let j = 0; j < p.length; j++) {
        p[j] *= d;
      }
    }
  }
  for (const [i, p] of pivot.vector) {
    accumulate(v, i, -c, head.height - pivot.height, p);
  }
  if (record !== undefined) {
    record(c, d);
  }
}

/** Remove common integer and q factors before accepting a pivot.
 * The new lattice contains the previous vectors and has the same generic span. */
function primitive(v: Vector): void {
  let content = 0n,
    valuation = Infinity;
  for (const p of v.values()) {
    valuation = Math.min(
      valuation,
      p.findIndex((c) => c !== 0n),
    );
    for (const c of p) {
      content = gcd(content, c);
    }
    if (content === 1n && valuation === 0) {
      return;
    }
  }
  for (const p of v.values()) {
    p.splice(0, valuation);
    for (let j = 0; j < p.length; j++) {
      p[j] /= content;
    }
  }
}

/**
 * Close the cyclic line under the D generators in shifted weak Popov form.
 * Distinct leading rows give independent columns. A replacement strictly
 * decreases its pivot height, and the displaced column is reduced again.
 * There is no specialization or division in the caller's parameter ring.
 */
export function splitBasis(
  basis: BitableauBasis,
  generator: GeneratorColumn,
  roots: HeckeParameters[number],
): GeneratorColumn {
  const lead = leadingTerm(basis);
  const apply = action(generator, basis.rank);
  const pivots = new Map<number, Pivot>();
  const pending = new Set<Pivot>();
  function insert(v: Vector): void {
    while (v.size !== 0) {
      const head = lead(v);
      const old = pivots.get(head.row);
      if (old !== undefined && old.height <= head.height) {
        cancel(v, head, old);
        continue;
      }
      primitive(v);
      const pivot = { ...lead(v), vector: v, index: old?.index ?? pivots.size };
      pivots.set(head.row, pivot);
      pending.add(pivot);
      if (old === undefined) {
        return;
      }
      pending.delete(old);
      v = new Map<number, bigint[]>();
      for (const [row, p] of old.vector) {
        v.set(row, p.slice());
      }
    }
  }
  insert(rowSum(basis));
  // Small supports first. T_s + 1 has the same stable submodules as T_s
  // and often cancels the diagonal on a whole block of shuffles.
  while (pending.size > 0) {
    let pivot: Pivot | undefined;
    for (const next of pending) {
      if (pivot === undefined || next.vector.size < pivot.vector.size) {
        pivot = next;
      }
    }
    if (pivot === undefined) {
      break;
    }
    pending.delete(pivot);
    for (let s = 0; s < basis.rank; s++) {
      const v = apply(s, pivot.vector);
      for (const [row, p] of pivot.vector) {
        accumulate(v, row, 1n, 0, p);
      }
      insert(v);
    }
  }
  if (2 * pivots.size !== basis.dimension) {
    throw new Error('Incorrect rank of a split D lattice');
  }
  const ordered = [...pivots.values()];
  const lift = homogeneousTraceEvaluator(roots);
  return cachedGenerator(basis.rank, (s: number, j: number): Column => {
    const source = ordered[j];
    const v = apply(s, source.vector);
    const result = new Map<number, P>();
    let denominator = 1n;
    while (v.size !== 0) {
      const head = lead(v);
      const pivot = pivots.get(head.row);
      if (pivot === undefined || head.height < pivot.height || head.height > source.height + 1) {
        throw new Error('Inconsistent shifted D generator reduction');
      }
      cancel(v, head, pivot, (c, d) => {
        denominator *= d;
        const term = lift([head.height - pivot.height, [1n]], source.height + 1 - pivot.height);
        const coefficient = term.mul(new Rational(c, denominator));
        result.set(pivot.index, coefficient.add(result.get(pivot.index) ?? 0));
      });
    }
    return result;
  });
}
