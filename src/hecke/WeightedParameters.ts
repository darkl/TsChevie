import { MultivariateLaurentPolynomial as Polynomial } from '../algebra/MultivariateLaurentPolynomial.js';
import type { MultivariateInput, MultivariateTermInput } from '../algebra/MultivariateTypes.js';
import type { Word } from '../coxeter/Coxeter.js';
import type { HeckeAlgebra } from './HeckeAlgebra.js';
import { standardBasisWord } from './StandardBasis.js';
import type { HeckeElement } from './HeckeElement.js';
import type { HeckeNormalization, KazhdanLusztigOptions } from './KazhdanLusztigTypes.js';

/** Validated weight data shared by the independent bar and C-prime computations. */
export interface WeightedHeckeContext {
  readonly algebra: HeckeAlgebra;
  readonly weights: readonly number[];
  readonly variable: string;
  readonly normalization: HeckeNormalization;
}

export function weightedContext(
  algebra: HeckeAlgebra,
  weights: readonly number[],
  options: KazhdanLusztigOptions,
): WeightedHeckeContext {
  const variable = options.variable ?? 'v';
  const v = Polynomial.variable(variable);
  const normalization = options.normalization ?? 'standard';

  if (normalization !== 'standard' && normalization !== 'normalized') {
    throw new RangeError('Unknown Hecke normalization');
  }

  if (
    weights.length !== algebra.group.rank.length ||
    weights.some((a) => !Number.isSafeInteger(a) || a <= 0)
  ) {
    throw new RangeError('Supply one positive safe integer weight per simple generator');
  }

  const copied = Object.freeze([...weights]);
  for (let i = 0; i < copied.length; i++) {
    for (let j = 0; j < i; j++) {
      if (
        algebra.group.cartan[i][j] * algebra.group.cartan[j][i] === 1 &&
        copied[i] !== copied[j]
      ) {
        throw new RangeError('Weights must agree across odd Coxeter edges');
      }
    }

    let first: Polynomial;
    let second: Polynomial;
    if (normalization === 'normalized') {
      first = v.pow(copied[i]);
      second = v.pow(-copied[i]).neg();
    } else {
      first = v.pow(2 * copied[i]);
      second = Polynomial.of(-1);
    }

    if (!algebra.parameters[i][0].equals(first) || !algebra.parameters[i][1].equals(second)) {
      throw new RangeError(
        'Hecke parameters must match the explicit variable, weights and normalization',
      );
    }
  }

  return Object.freeze({ algebra, weights: copied, variable, normalization });
}

export function reducedWord(context: WeightedHeckeContext, word: Word): Word {
  return standardBasisWord(context.algebra.group, word);
}

/** Input is reduced: odd-edge compatibility makes this sum independent of its expression. */
export function reducedWeight(context: WeightedHeckeContext, word: Word): number {
  let result = 0;
  for (const s of word) {
    result += context.weights[s];
    if (!Number.isSafeInteger(result)) {
      throw new RangeError('Word weight exceeds the exact integer exponent range');
    }
  }
  return result;
}

export function normalizedBasis(context: WeightedHeckeContext, word: Word): HeckeElement {
  const basis = context.algebra.basis(word);
  if (context.normalization === 'standard') {
    return basis.scale(Polynomial.variable(context.variable).pow(-reducedWeight(context, word)));
  }
  return basis;
}

/** Convert a parent T-word coefficient to normalized t-word coordinates. */
export function normalizedCoefficient(
  context: WeightedHeckeContext,
  coefficient: Polynomial,
  word: Word,
): Polynomial {
  if (context.normalization === 'standard') {
    return coefficient.mul(Polynomial.variable(context.variable).pow(reducedWeight(context, word)));
  }
  return coefficient;
}

/** Convert a normalized t-word coefficient back to the parent basis.
 * Rescaling follows any bar or longest-complement transform, using the
 * target word weight. It is the inverse of normalizedCoefficient. */
export function parentCoefficient(
  context: WeightedHeckeContext,
  coefficient: Polynomial,
  word: Word,
): Polynomial {
  if (context.normalization === 'standard') {
    return coefficient.mul(
      Polynomial.variable(context.variable).pow(-reducedWeight(context, word)),
    );
  }
  return coefficient;
}

export function barCoefficient(
  context: WeightedHeckeContext,
  input: MultivariateInput,
): Polynomial {
  const value = Polynomial.of(input);
  if (value.variables.some((name) => name !== context.variable)) {
    throw new RangeError(
      'The weighted bar requires coefficients in Q[' +
        context.variable +
        ', ' +
        context.variable +
        '^(-1)]',
    );
  }
  return new Polynomial(
    value.terms.map((term) => ({
      powers: term.powers.map(([name, exponent]) => [name, -exponent] as const),
      coefficient: term.coefficient,
    })),
  );
}

/** The unique symmetric polynomial whose nonnegative part is that of coefficient. */
export function symmetricCorrection(
  context: WeightedHeckeContext,
  coefficient: Polynomial,
): Polynomial {
  const terms: MultivariateTermInput[] = [];
  for (const term of coefficient.terms) {
    const exponent = term.powers.find(([name]) => name === context.variable)?.[1] ?? 0;
    if (exponent >= 0) {
      terms.push(term);
      if (exponent > 0) {
        terms.push({ powers: [[context.variable, -exponent]], coefficient: term.coefficient });
      }
    }
  }
  return new Polynomial(terms);
}
