// The quadratic normalization follows MIT Chevie.jl HeckeAlgebras.jl.
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
// Right multiplication below uses the existing row-action Coxeter permutations.
import type { Coxeter, Word } from '../coxeter/Coxeter.js';
import { MultivariateLaurentPolynomial as Polynomial } from '../algebra/MultivariateLaurentPolynomial.js';
import type { HeckeParameters, HeckeTerm, HeckeTermInput } from './HeckeTypes.js';

/** Coefficient operations used by the bounded finite-sum inverse.
 * Default multiplication retains the same exact polynomial operations. */
export interface HeckeCoefficientArithmetic {
  add(left: Polynomial, right: Polynomial): Polynomial;
  mul(left: Polynomial, right: Polynomial): Polynomial;
  neg(value: Polynomial): Polynomial;
}
const standardArithmetic: HeckeCoefficientArithmetic = {
  add: (a, b) => a.add(b),
  mul: (a, b) => a.mul(b),
  neg: (a) => a.neg(),
};
interface BasisState {
  readonly key: string;
  readonly word: Word;
  readonly permutation: readonly number[];
}
interface Context {
  readonly states: Map<string, BasisState>;
  readonly transitions: Map<string, BasisState>;
}
interface Entry {
  readonly state: BasisState;
  readonly coefficient: Polynomial;
}
const contexts = new WeakMap<Coxeter, Context>();

function context(W: Coxeter): Context {
  let result = contexts.get(W);
  if (result === undefined) {
    result = { states: new Map<string, BasisState>(), transitions: new Map<string, BasisState>() };
    contexts.set(W, result);
  }
  return result;
}

function fromPermutation(W: Coxeter, permutation: readonly number[]): BasisState {
  const key = permutation.join(',');
  const cache = context(W).states;
  let state = cache.get(key);
  if (state === undefined) {
    state = {
      key,
      permutation: Object.freeze([...permutation]),
      word: Object.freeze(W.permtoword(permutation)),
    };
    cache.set(key, state);
  }
  return state;
}

function state(W: Coxeter, word: Word): BasisState {
  return fromPermutation(W, W.wordtoperm(word));
}

/** Canonical reduced group word from the same lazy metadata cache used by multiplication. */
export function standardBasisWord(W: Coxeter, word: Word): Word {
  return state(W, word).word;
}

function transition(W: Coxeter, current: BasisState, s: number): BasisState {
  const key = current.key + ';' + s;
  const cache = context(W).transitions;
  let next = cache.get(key);
  if (next === undefined) {
    next = fromPermutation(
      W,
      current.permutation.map((x) => W.permgens[s][x]),
    );
    cache.set(key, next);
  }
  return next;
}

function collect(
  result: Map<string, Entry>,
  basis: BasisState,
  coefficient: Polynomial,
  arithmetic: HeckeCoefficientArithmetic,
): void {
  const value = arithmetic.add(coefficient, result.get(basis.key)?.coefficient ?? Polynomial.of(0));
  if (value.isZero) {
    result.delete(basis.key);
  } else {
    result.set(basis.key, { state: basis, coefficient: value });
  }
}

function entries(terms: Map<string, Entry>): readonly HeckeTerm[] {
  return Object.freeze(
    [...terms.values()]
      .map((entry) => Object.freeze({ word: entry.state.word, coefficient: entry.coefficient }))
      .sort((a, b) => {
        if (a.word.length !== b.word.length) {
          return a.word.length - b.word.length;
        }
        for (let i = 0; i < a.word.length; i++) {
          if (a.word[i] !== b.word[i]) {
            return a.word[i] - b.word[i];
          }
        }
        return 0;
      }),
  );
}

/** Normalize supplied group words, combine coefficients and discard zero support. */
export function normalizeHeckeTerms(
  W: Coxeter,
  terms: readonly HeckeTermInput[],
  arithmetic: HeckeCoefficientArithmetic = standardArithmetic,
): readonly HeckeTerm[] {
  const result = new Map<string, Entry>();
  for (const term of terms) {
    collect(result, state(W, term.word), Polynomial.of(term.coefficient), arithmetic);
  }
  return entries(result);
}

// Every step uses T_w T_s = T_ws on ascent, and
// T_w T_s = (a_s+b_s)T_w - a_s b_s T_ws on descent. Basis states and
// right transitions are cached only when encountered; W is never enumerated.
function byWord(
  W: Coxeter,
  parameters: HeckeParameters,
  initial: BasisState,
  coefficient: Polynomial,
  word: Word,
  arithmetic: HeckeCoefficientArithmetic,
): Map<string, Entry> {
  let result = new Map<string, Entry>();
  collect(result, initial, coefficient, arithmetic);
  for (const s of word) {
    const next = new Map<string, Entry>();
    const [a, b] = parameters[s];
    const sum = arithmetic.add(a, b);
    const product = arithmetic.neg(arithmetic.mul(a, b));
    for (const entry of result.values()) {
      const target = transition(W, entry.state, s);
      if (target.word.length > entry.state.word.length) {
        collect(next, target, entry.coefficient, arithmetic);
      } else {
        collect(next, entry.state, arithmetic.mul(entry.coefficient, sum), arithmetic);
        collect(next, target, arithmetic.mul(entry.coefficient, product), arithmetic);
      }
    }
    result = next;
  }
  return result;
}

/** Multiply arbitrary sparse standard-basis elements via right descents. */
export function multiplyHeckeTerms(
  W: Coxeter,
  parameters: HeckeParameters,
  left: readonly HeckeTerm[],
  right: readonly HeckeTerm[],
  arithmetic: HeckeCoefficientArithmetic = standardArithmetic,
): readonly HeckeTerm[] {
  const result = new Map<string, Entry>();
  for (const a of left) {
    for (const b of right) {
      const product = byWord(
        W,
        parameters,
        state(W, a.word),
        arithmetic.mul(a.coefficient, b.coefficient),
        b.word,
        arithmetic,
      );
      for (const entry of product.values()) {
        collect(result, entry.state, entry.coefficient, arithmetic);
      }
    }
  }
  return entries(result);
}

/** Interpret a written generator product, retaining quadratic reductions in nonreduced words. */
export function heckeWord(
  W: Coxeter,
  parameters: HeckeParameters,
  word: Word,
): readonly HeckeTerm[] {
  W.wordtoperm(word);
  return entries(byWord(W, parameters, state(W, []), Polynomial.of(1), word, standardArithmetic));
}
