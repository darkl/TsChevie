import { MultivariateLaurentPolynomial as Polynomial } from '../algebra/MultivariateLaurentPolynomial.js';
import type { Word } from '../coxeter/Coxeter.js';
import type { HeckeElement } from './HeckeElement.js';
import { barCoefficient } from './WeightedParameters.js';
import type { WeightedHeckeContext } from './WeightedParameters.js';

/** Bar images are independent of C-prime construction and visit only requested supports. */
export class HeckeBar {
  readonly #context: WeightedHeckeContext;
  readonly #images = new Map<string, HeckeElement>();
  readonly #inverses: readonly HeckeElement[];

  constructor(context: WeightedHeckeContext) {
    this.#context = context;
    const { algebra, variable, weights, normalization } = context;
    const v = Polynomial.variable(variable);
    this.#images.set('', algebra.one);
    this.#inverses = weights.map((a, s) => {
      if (normalization === 'normalized') {
        return algebra.generator(s).sub(v.pow(a).sub(v.pow(-a)));
      }
      const qInverse = v.pow(-2 * a);
      return algebra.generator(s).scale(qInverse).add(qInverse.sub(1));
    });
  }

  #image(word: Word): HeckeElement {
    const key = word.join(',');
    const cached = this.#images.get(key);
    if (cached !== undefined) {
      return cached;
    }
    // Bar preserves multiplication order: inverse(T_(w^-1)) has the
    // same ordered inverse generators as the reduced expression for w.
    const prefix = word.slice(0, -1);
    const result = this.#image(prefix).mul(this.#inverses[word[word.length - 1]]);
    this.#images.set(key, result);
    return result;
  }

  apply(element: HeckeElement): HeckeElement {
    if (element.algebra !== this.#context.algebra) {
      throw new RangeError('The bar requires the same parent Hecke algebra');
    }
    let result = this.#context.algebra.zero;
    for (const term of element.terms) {
      result = result.add(
        this.#image(term.word).scale(barCoefficient(this.#context, term.coefficient)),
      );
    }
    return result;
  }
}
