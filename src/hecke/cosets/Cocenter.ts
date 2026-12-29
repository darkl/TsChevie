// Reduction by cyclic shifts and length descent, MIT Chevie.jl
// HeckeAlgebras.jl:1177–1260 (Geck–Kim–Pfeiffer and He–Nie).
// Copyright (c) 2025 Jean Michel and contributors. See LICENSES/Chevie.jl.txt.
import type { Word } from '../../coxeter/Coxeter.js';
import { composePermutation } from '../../coxeter/WeylEnumeration.js';
import { MultivariateLaurentPolynomial as P } from '../../algebra/MultivariateLaurentPolynomial.js';
import { HeckeElement } from '../HeckeElement.js';
import type { HeckeAlgebra } from '../HeckeAlgebra.js';
import { standardBasisWord } from '../StandardBasis.js';
import { checkedWord } from '../weyl/Words.js';

export interface TraceClasses {
  classOf(word: Word): bigint;
  column(index: bigint): { readonly word: Word };
}
type ClassPolynomial = ReadonlyMap<bigint, P>;
interface Budget {
  used: bigint;
}

/** Sparse twisted cocenter reductions, cached independently of the character.
 * The final minimal-lift equality is the finite Coxeter Red-Min theorem,
 * not a heuristic based on matching word invariants. */
export class TraceReduction {
  readonly #algebra: HeckeAlgebra;
  readonly #classes: TraceClasses;
  readonly #inverse: readonly number[];
  readonly #limit: bigint;
  readonly #memo = new Map<string, ClassPolynomial>();

  constructor(algebra: HeckeAlgebra, classes: TraceClasses, diagram: Word, limit: bigint) {
    this.#algebra = algebra;
    this.#classes = classes;
    this.#limit = limit;
    this.#inverse = diagram.map((_, s) => diagram.indexOf(s));
    if (
      this.#inverse.some((s) => s < 0) ||
      new Set(diagram).size !== diagram.length ||
      diagram.length !== algebra.group.rank.length
    ) {
      throw new RangeError('A trace reduction requires a diagram permutation');
    }
    for (const [s, t] of diagram.entries()) {
      if (algebra.parameters[s].some((p, i) => !p.equals(algebra.parameters[t][i]))) {
        throw new RangeError('Trace parameters must be invariant under the diagram');
      }
    }
  }
  #spend(budget: Budget): void {
    budget.used++;
    if (budget.used > this.#limit) {
      throw new RangeError('Hecke trace exceeds maxTraceStates');
    }
  }
  #lower(
    word: Word,
    budget: Budget,
  ): { readonly left: Word; readonly twice: Word; readonly s: number } {
    const W = this.#algebra.group,
      queue: Word[] = [word],
      seen = new Set([word.join(',')]);
    for (const current of queue) {
      this.#spend(budget);
      const p = W.wordtoperm(current);
      for (const s of W.rank) {
        if (p[s] < W.N) {
          continue;
        }
        const left = composePermutation(W.permgens[s], p),
          t = this.#inverse[s];
        const twice = W.permtoword(composePermutation(left, W.permgens[t]));
        if (twice.length === current.length - 2) {
          return { left: W.permtoword(left), twice, s };
        }
        if (twice.length !== current.length) {
          throw new Error('Invalid cyclic-shift length');
        }
        const key = twice.join(',');
        if (!seen.has(key)) {
          seen.add(key);
          queue.push(twice);
        }
      }
    }
    throw new Error('No Red-Min reduction to the supplied native minimal class');
  }
  #reduce(word: Word, budget: Budget): ClassPolynomial {
    const key = word.join(','),
      previous = this.#memo.get(key);
    if (previous !== undefined) {
      return previous;
    }
    const j = this.#classes.classOf(word),
      minimum = this.#classes.column(j).word.length;
    if (word.length === minimum) {
      const result = new Map([[j, P.of(1)]]);
      this.#memo.set(key, result);
      return result;
    }
    if (word.length < minimum) {
      throw new Error('Native Hecke class lift is not of minimal length');
    }
    const { left, twice, s } = this.#lower(word, budget),
      [a, b] = this.#algebra.parameters[s];
    const result = new Map<bigint, P>();
    for (const [input, factor] of [
      [twice, a.mul(b).neg()],
      [left, a.add(b)],
    ] as const) {
      if (factor.isZero) {
        continue;
      }
      for (const [column, c] of this.#reduce(input, budget)) {
        const value = c.mul(factor).add(result.get(column) ?? 0);
        if (value.isZero) {
          result.delete(column);
        } else {
          result.set(column, value);
        }
      }
    }
    this.#memo.set(key, result);
    return result;
  }
  /** Sparse minimal-class expansion for the standard basis label at w.
   * Return an iterator so callers cannot mutate the shared reduction map. */
  basisTerms(word: Word): IterableIterator<[bigint, P], void, undefined> {
    const w = standardBasisWord(this.#algebra.group, word);
    return this.#reduce(w, { used: 0n }).entries();
  }
  /** Evaluate a written product or a same-parent standard-basis sum. */
  trace(input: Word | HeckeElement, minimum: (column: bigint) => P): P {
    let element: HeckeElement;
    let supportLimit = 1n;
    if (this.#limit > 0n) {
      supportLimit = this.#limit;
    }
    if (input instanceof HeckeElement) {
      if (input.algebra !== this.#algebra) {
        throw new RangeError('A trace requires the same parent Hecke algebra');
      }
      element = input;
    } else {
      element = this.#algebra.one;
      for (const s of checkedWord(input, this.#algebra.group.rank.length)) {
        element = element.mul(this.#algebra.generator(s));
        if (BigInt(element.terms.length) > supportLimit) {
          throw new RangeError('Hecke trace support exceeds maxTraceStates');
        }
      }
    }
    if (BigInt(element.terms.length) > supportLimit) {
      throw new RangeError('Hecke trace support exceeds maxTraceStates');
    }
    let result = P.of(0);
    const budget: Budget = { used: 0n };
    for (const term of element.terms) {
      const word = standardBasisWord(this.#algebra.group, term.word);
      for (const [j, c] of this.#reduce(word, budget)) {
        result = result.add(minimum(j).mul(c).mul(term.coefficient));
      }
    }
    return result;
  }
}
