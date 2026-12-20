import { Rational } from '../../src/index.js';
import type { EigenvalueExpression, SymplecticCharacterExpressionData } from '../../src/index.js';

type Powers = readonly [number, number];

/** Test-only F(x)=x and N_(q^d/q)(x)=x^d on the two named base-field variables. */
function powers(value: EigenvalueExpression, xName: string): Powers {
  switch (value.kind) {
    case 'constant':
      if (value.value !== 1) throw new Error('Unexpected sign in the base-field determinant');
      return [0, 0];
    case 'eigenvalue':
      if (value.degree !== 1)
        throw new Error('The determinant comparison requires base-field variables');
      if (value.name === xName) return [1, 0];
      if (value.name === 'mu') return [0, 1];
      throw new Error('Unexpected ordinary character argument ' + value.name);
    case 'power': {
      const [x, mu] = powers(value.value, xName);
      return [x * value.exponent, mu * value.exponent];
    }
    case 'frobenius':
      return powers(value.value, xName);
    case 'norm': {
      if (value.fromDegree % value.toDegree !== 0)
        throw new Error('A norm requires integral relative degree');
      const [x, mu] = powers(value.value, xName);
      const d = value.fromDegree / value.toDegree;
      return [d * x, d * mu];
    }
    case 'product':
      return value.factors.reduce<Powers>(
        (sum, factor) => {
          const next = powers(factor, xName);
          return [sum[0] + next[0], sum[1] + next[1]];
        },
        [0, 0],
      );
    default:
      throw new Error('The odd-field parabolic calculation uses no scalar square-root argument');
  }
}

/**
 * Group typed eta/omega terms by determinant monomials in x and mu.
 * Only elementary base-field identities are used: no production matcher,
 * induction matrix, local trace or formatted character label is evaluated.
 */
export function baseFieldOrdinaryTerms(
  expression: SymplecticCharacterExpressionData,
  xName: string = 'x',
): ReadonlyMap<string, readonly Rational[]> {
  const values = new Map<string, Rational[]>();
  for (const term of expression.terms) {
    if (
      term.orthogonalPhase !== undefined ||
      term.qMod4 !== undefined ||
      term.theta.argument.length !== 2 ||
      term.coefficient.valuation < 0
    ) {
      throw new Error(
        'Expected two ordinary determinant/multiplier coordinates with polynomial coefficients',
      );
    }
    const multiplier = powers(term.theta.argument[1], xName);
    if (multiplier[0] !== 0 || multiplier[1] !== 1) {
      throw new Error('The multiplier coordinate must occur exactly once');
    }
    const key = JSON.stringify(powers(term.theta.argument[0], xName));
    const old = values.get(key) ?? [];
    for (let d = 0; d <= term.coefficient.degree; d++) {
      old[d] = (old[d] ?? new Rational(0)).add(Rational.of(term.coefficient.coefficient(d)));
    }
    values.set(key, old);
  }
  for (const [key, value] of values) {
    if (value.every((coefficient) => coefficient.equals(0))) values.delete(key);
  }
  return values;
}
