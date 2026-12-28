// Native D/D-prime transport: MIT Chevie.jl KL.jl:486–582.
// Copyright (c) 2025 Jean Michel and contributors. See LICENSES/Chevie.jl.txt.
import { MultivariateLaurentPolynomial as P } from '../algebra/MultivariateLaurentPolynomial.js';
import { longestperm, type Word } from '../coxeter/Coxeter.js';
import type { HeckeElement } from './HeckeElement.js';
import type { KazhdanLusztigConvention } from './KazhdanLusztigTypes.js';
import {
  barCoefficient,
  normalizedCoefficient,
  reducedWeight,
  type WeightedHeckeContext,
} from './WeightedParameters.js';

/** The basis dual to a native label uses the inverse word. */
export function dualConvention(family: KazhdanLusztigConvention): KazhdanLusztigConvention {
  if (family === 'c') {
    return 'd';
  }
  if (family === 'cprime') {
    return 'dprime';
  }
  if (family === 'd') {
    return 'c';
  }
  return 'cprime';
}

/** Cache left longest complements, without enumerating the finite group. */
export class LongestTransform {
  readonly #context: WeightedHeckeContext;
  readonly #longest: readonly number[];
  readonly #complements = new Map<string, Word>();

  constructor(context: WeightedHeckeContext) {
    this.#context = context;
    this.#longest = Object.freeze(longestperm(context.algebra.group));
  }

  /** Input is canonical. Left multiplication by w0 reverses Bruhat order. */
  complement(word: Word): Word {
    const key = word.join(',');
    let result = this.#complements.get(key);
    if (result === undefined) {
      const W = this.#context.algebra.group,
        p = W.wordtoperm(word);
      result = Object.freeze(W.permtoword(this.#longest.map((x) => p[x])));
      this.#complements.set(key, result);
      this.#complements.set(result.join(','), word);
    }
    return result;
  }

  /** beta(t_z)=t_(w0 z), semilinearly in v. In standard coordinates this
   * is v^-L(w0) bar(h_z) at T_(w0 z). Transport via normalized coefficients
   * to avoid forming twice a large intermediate weight. */
  beta(element: HeckeElement): HeckeElement {
    const context = this.#context,
      v = P.variable(context.variable);
    return context.algebra.element(
      element.terms.map((term) => {
        const word = this.complement(term.word);
        let coefficient = barCoefficient(
          context,
          normalizedCoefficient(context, term.coefficient, term.word),
        );
        if (context.normalization === 'standard') {
          coefficient = coefficient.mul(v.pow(-reducedWeight(context, word)));
        }
        return { word, coefficient };
      }),
    );
  }
}
