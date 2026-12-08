// Original exact regular C2 formulas, licensed under MIT. On the quartic
// torus, N_(4/2)(a)=mu gives F^2(a)=mu/a. A regular semisimple class meets
// the torus in its four distinct Frobenius conjugates, each with Green factor 1.
import type { EigenvalueExpression, SymbolicClassCondition } from '../../src/index.js';

export interface QuarticSymbolicCase {
  readonly form: 'sp' | 'csp';
  readonly word: readonly number[];
  readonly arguments: readonly (readonly EigenvalueExpression[])[];
  readonly conditions: readonly SymbolicClassCondition[];
}

function argumentsFor(form: 'sp' | 'csp'): readonly (readonly EigenvalueExpression[])[] {
  const a: EigenvalueExpression = { kind: 'eigenvalue', name: 'a', degree: 4 };
  const Fa: EigenvalueExpression = { kind: 'frobenius', value: a, power: 1 };
  const mu: EigenvalueExpression = { kind: 'eigenvalue', name: 'mu', degree: 1 };
  let second: EigenvalueExpression = { kind: 'power', value: a, exponent: -1 };
  let third: EigenvalueExpression = { kind: 'power', value: Fa, exponent: -1 };
  if (form === 'csp') {
    second = { kind: 'product', factors: [mu, second] };
    third = { kind: 'product', factors: [mu, third] };
  }
  return [a, Fa, second, third].map((value) => {
    if (form === 'csp') {
      return [value, mu];
    }
    return [value];
  });
}

const cases: QuarticSymbolicCase[] = [];
for (const form of ['sp', 'csp'] as const) {
  const args = argumentsFor(form);
  const conditions: SymbolicClassCondition[] = [];
  for (let i = 0; i < args.length; i++) {
    for (let j = i + 1; j < args.length; j++) {
      conditions.push({ kind: 'not-equal', left: args[i][0], right: args[j][0] });
    }
  }
  for (const word of [
    [0, 1],
    [1, 0],
  ]) {
    cases.push({ form, word, arguments: args, conditions });
  }
}

/** Both Coxeter orientations, with complete independent terms and all six collision conditions. */
export const quarticSymbolicCases: readonly QuarticSymbolicCase[] = cases;
