import { MultivariateLaurentPolynomial as Polynomial } from '../algebra/MultivariateLaurentPolynomial.js';
import type { Word } from '../coxeter/Coxeter.js';
import { compareWords } from '../coxeter/Inputs.js';
import type { HeckeElement } from './HeckeElement.js';
import type { KazhdanLusztigTerm } from './KazhdanLusztigTypes.js';
import {
  parentCoefficient,
  reducedWeight,
  reducedWord,
  type WeightedHeckeContext,
} from './WeightedParameters.js';

// C-prime columns and simple corrections only use integral powers of one
// variable, even if the caller's algebra has other central parameters.
export type Laurent = ReadonlyMap<number, bigint>;
type Column = ReadonlyMap<Word, Laurent>;
type Action = readonly KazhdanLusztigTerm[];

/** Add c v^d p to a mutable coefficient, retaining sparse powers even for
 * widely separated weights. No coefficient passes through floating point. */
export function accumulate(target: Map<number, bigint>, p: Laurent, d: number, c: bigint): void {
  for (const [k, a] of p) {
    const exponent = k + d;
    if (!Number.isSafeInteger(exponent)) {
      throw new RangeError('Laurent exponents must remain safe integers');
    }
    const value = (target.get(exponent) ?? 0n) + a * c;
    if (value === 0n) {
      target.delete(exponent);
    } else {
      target.set(exponent, value);
    }
  }
}

/** Convert an internal integral coefficient at the public Laurent boundary. */
export function primePolynomial(variable: string, p: Laurent): Polynomial {
  return new Polynomial(
    [...p].map(([exponent, coefficient]) => ({
      coefficient,
      powers: [[variable, exponent]],
    })),
  );
}

/** The unique bar-invariant Laurent polynomial with the given nonnegative part. */
function correction(value: Laurent): Laurent | undefined {
  let result: Map<number, bigint> | undefined;
  for (const [e, c] of value) {
    if (e >= 0) {
      result ??= new Map<number, bigint>();
      result.set(e, c);
      if (e > 0) {
        result.set(-e, c);
      }
    }
  }
  return result;
}

/** One lazy triangular calculation for normalized columns and simple products.
 * Keys are the immutable, interned words of the standard-basis kernel. Neither
 * single-column access nor the simple recurrence enumerates a group. */
class PrimeColumns {
  readonly #context: WeightedHeckeContext;
  readonly #columns = new Map<Word, Column>();
  readonly #steps: Map<Word, Word>[];
  readonly #actions: Map<Word, Action>[];
  readonly #monomials = new Map<number, Map<number, bigint>>();
  readonly #one = Polynomial.of(1);

  constructor(context: WeightedHeckeContext) {
    this.#context = context;
    this.#steps = context.weights.map(() => new Map<Word, Word>());
    this.#actions = context.weights.map(() => new Map<Word, Action>());
    const identity = reducedWord(context, []);
    this.#columns.set(identity, new Map([[identity, new Map([[0, 1n]])]]));
  }

  #step(s: number, w: Word): Word {
    const table = this.#steps[s];
    let value = table.get(w);
    if (value === undefined) {
      value = reducedWord(this.#context, [s, ...w]);
      table.set(w, value);
      table.set(value, w);
    }
    return value;
  }

  #column(w: Word): Column {
    const previous = this.#columns.get(w);
    if (previous !== undefined) {
      return previous;
    }
    // The first letter is a left descent. The ascent from sw builds w.
    this.left(w[0], this.#step(w[0], w));
    return this.#columns.get(w)!;
  }

  /** Materialize the ambient basis only when requested by the caller. */
  element(w: Word): HeckeElement {
    return this.#context.algebra.element(
      [...this.#column(w)].map(([word, p]) => ({
        word,
        coefficient: parentCoefficient(
          this.#context,
          primePolynomial(this.#context.variable, p),
          word,
        ),
      })),
    );
  }

  coefficient(y: Word, w: Word): Polynomial {
    const p = this.#column(w).get(y);
    if (p === undefined) {
      return Polynomial.of(0);
    }
    return primePolynomial(this.#context.variable, p);
  }

  /** C'_s C'_w. A descent is scalar. On ascent the subtractions used
   * to construct C'_(sw) are precisely the remaining action terms. */
  left(s: number, w: Word): Action {
    const cached = this.#actions[s].get(w);
    if (cached !== undefined) {
      return cached;
    }
    const sw = this.#step(s, w),
      d = this.#context.weights[s];
    let terms: KazhdanLusztigTerm[];
    if (sw.length < w.length) {
      reducedWeight(this.#context, w);
      const v = Polynomial.variable(this.#context.variable);
      terms = [{ word: w, coefficient: v.pow(d).add(v.pow(-d)) }];
    } else {
      terms = this.#ascend(s, w, sw, d);
    }
    const action = Object.freeze(
      terms.sort((a, b) => compareWords(a.word, b.word)).map((t) => Object.freeze(t)),
    );
    this.#actions[s].set(w, action);
    return action;
  }

  #ascend(s: number, w: Word, sw: Word, d: number): KazhdanLusztigTerm[] {
    reducedWeight(this.#context, sw);
    const build = !this.#columns.has(sw);
    const terms: KazhdanLusztigTerm[] = [{ word: sw, coefficient: this.#one }];
    const candidate = new Map<Word, Map<number, bigint>>();
    const levels: Word[][] = Array.from({ length: sw.length + 1 }, () => []);
    function entry(word: Word): Map<number, bigint> {
      let value = candidate.get(word);
      if (value === undefined) {
        value = new Map<number, bigint>();
        candidate.set(word, value);
        levels[word.length].push(word);
      }
      return value;
    }

    // C'_s t_y = t_(sy) + v^(±d) t_y, with +d exactly on descents.
    for (const [y, p] of this.#column(w)) {
      const sy = this.#step(s, y);
      // Another ascent may already have built the same target. In that
      // case only nonnegative powers affect the corrections. The only
      // such lower terms come from v^d p_(y,w) at descents.
      if (build) {
        accumulate(entry(sy), p, 0, 1n);
      }
      if (sy.length < y.length) {
        accumulate(entry(y), p, d, 1n);
      } else if (build) {
        accumulate(entry(y), p, -d, 1n);
      }
    }

    // Removing M C'_z can introduce previously absent words, but only
    // at shorter lengths. Every live coefficient is thus visited once.
    for (let i = w.length; i >= 0; i--) {
      for (const z of levels[i]) {
        const value = candidate.get(z)!;
        const m = correction(value);
        if (m !== undefined) {
          terms.push({ word: z, coefficient: primePolynomial(this.#context.variable, m) });
          for (const [k, c] of m) {
            // Off-diagonal terms of C'_z have strictly negative powers.
            if (!build && k <= 0) {
              continue;
            }
            for (const [y, p] of this.#column(z)) {
              accumulate(entry(y), p, k, -c);
            }
          }
        }
        if (value.size === 0) {
          candidate.delete(z);
        } else if (build && value.size === 1) {
          // A finished level is never mutated again. Share the frequent
          // unit monomials across all columns of this basis.
          const [e, c] = value.entries().next().value!;
          if (c === 1n) {
            const previous = this.#monomials.get(e);
            if (previous !== undefined) {
              candidate.set(z, previous);
            } else {
              this.#monomials.set(e, value);
            }
          }
        }
      }
    }
    if (build) {
      this.#columns.set(sw, candidate);
    }
    return terms;
  }
}

let kernels: WeakMap<WeightedHeckeContext, PrimeColumns> | undefined;

/** Share columns with every cell consumer of the same immutable KL basis. */
export function primeColumns(basis: WeightedHeckeContext): PrimeColumns {
  kernels ??= new WeakMap();
  let kernel = kernels.get(basis);
  if (kernel === undefined) {
    kernel = new PrimeColumns(basis);
    kernels.set(basis, kernel);
  }
  return kernel;
}
