// Matrix-free Faddeev-LeVerrier over the finite standard-basis algebra.
// Only rational integer divisions and a final Laurent-unit inverse are used.
import { Rational } from '../../algebra/Rational.js';
import { MultivariateLaurentPolynomial as P } from '../../algebra/MultivariateLaurentPolynomial.js';
import { Coxeter, allwords, type Word } from '../../coxeter/Coxeter.js';
import { HeckeAlgebra } from '../HeckeAlgebra.js';
import type { HeckeElement } from '../HeckeElement.js';
import type { HeckeTerm } from '../HeckeTypes.js';
import { multiplyHeckeTerms, normalizeHeckeTerms, standardBasisWord } from '../StandardBasis.js';
import { inverseArithmetic } from './Budget.js';

interface Limits {
  readonly maximumElements: bigint;
  readonly maximumOperations: bigint;
}
/** The standard projection onto a parabolic is bimodule-linear. Any inverse
 * in the parent therefore projects to an inverse in the support parabolic.
 * No semisimplicity or invertible-generator assumption is used. */
export function inverseFiniteSum(input: HeckeElement, limits: Limits): HeckeElement {
  const arithmetic = inverseArithmetic(limits.maximumOperations);
  arithmetic.take(BigInt(input.terms.length));
  for (const t of input.terms) {
    arithmetic.take(BigInt(t.word.length));
    arithmetic.visit(t.coefficient);
  }
  const generators = [...new Set(input.terms.flatMap((t) => t.word))].sort((a, b) => a - b);
  const parent = input.algebra;
  let local = parent;
  let terms = input.terms;
  if (generators.length !== parent.group.rank.length) {
    const W = new Coxeter(generators.map((s) => generators.map((t) => parent.group.cartan[s][t])));
    local = new HeckeAlgebra(
      W,
      generators.map((s) => parent.parameters[s]),
    );
    terms = normalizeHeckeTerms(
      W,
      input.terms.map((t) => ({
        word: t.word.map((s) => generators.indexOf(s)),
        coefficient: t.coefficient,
      })),
      arithmetic,
    );
  }
  const order = local.group.orderBigInt;
  if (order > limits.maximumElements) {
    throw new RangeError('Support parabolic exceeds maximumElements for finite Hecke inversion');
  }
  if (order > 0xffffffffn) {
    throw new RangeError('Finite Hecke inversion exceeds the JavaScript array length limit');
  }
  arithmetic.take(order);
  for (const pair of local.parameters) {
    arithmetic.visit(pair[0]);
    arithmetic.visit(pair[1]);
  }
  const words = allwords(local.group, Number(order)).map((w) => standardBasisWord(local.group, w)),
    n = words.length,
    one = P.of(1),
    zero = P.of(0),
    unit: readonly HeckeTerm[] = [{ word: [], coefficient: one }],
    traces = new Map<string, P>();
  function multiply(left: readonly HeckeTerm[], right: readonly HeckeTerm[]): readonly HeckeTerm[] {
    return multiplyHeckeTerms(local.group, local.parameters, left, right, arithmetic);
  }
  function basisTrace(word: Word): P {
    const key = word.join(','),
      previous = traces.get(key);
    if (previous !== undefined) {
      return previous;
    }
    let value = zero;
    if (word.length === 0) {
      value = P.of(n);
      arithmetic.visit(value);
    } else {
      for (const w of words) {
        const expected = w.join(',');
        const product = multiply([{ word, coefficient: one }], [{ word: w, coefficient: one }]);
        const diagonal = product.find((t) => t.word.join(',') === expected);
        if (diagonal !== undefined) {
          value = arithmetic.add(value, diagonal.coefficient);
        }
      }
    }
    traces.set(key, value);
    return value;
  }
  function regularTrace(value: readonly HeckeTerm[]): P {
    let trace = zero;
    for (const t of value) {
      trace = arithmetic.add(trace, arithmetic.mul(t.coefficient, basisTrace(t.word)));
    }
    return trace;
  }
  let b = unit,
    constant = zero;
  for (let k = 1; k <= n; k++) {
    const product = multiply(terms, b);
    constant = arithmetic.mul(arithmetic.neg(regularTrace(product)), P.of(new Rational(1, k)));
    if (k < n) {
      b = normalizeHeckeTerms(
        local.group,
        [...product, { word: [], coefficient: constant }],
        arithmetic,
      );
    }
  }
  if (constant.isZero) {
    throw new RangeError('Element is not a unit: its regular determinant is zero');
  }
  if (constant.terms.length !== 1) {
    throw new RangeError(
      'Regular determinant is a nonunit in the rational Laurent ring; no rational-function inverse is returned',
    );
  }
  const scalar = arithmetic.neg(constant.pow(-1));
  const candidate = normalizeHeckeTerms(
    local.group,
    b.map((t) => ({
      word: t.word,
      coefficient: arithmetic.mul(t.coefficient, scalar),
    })),
    arithmetic,
  );
  function identity(value: readonly HeckeTerm[]): boolean {
    return value.length === 1 && value[0].word.length === 0 && value[0].coefficient.equals(1);
  }
  if (!identity(multiply(terms, candidate)) || !identity(multiply(candidate, terms))) {
    throw new Error('Finite Hecke inverse failed its exact two-sided product check');
  }
  return parent.element(
    candidate.map((t) => ({
      word: t.word.map((s) => generators[s]),
      coefficient: t.coefficient,
    })),
  );
}
