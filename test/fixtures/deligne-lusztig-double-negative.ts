// Original exact C2 formulas, licensed under MIT. Weyl(C2) interchanges two
// reciprocal pairs and inverts either pair independently. For two negative
// one-cycles, N_(2/1)(x)=N_(2/1)(y)=mu. A repeated nonfixed pair has four
// points and anisotropic A1 Green factor 1-q. On a positive two-cycle only
// two points survive, with the split A1 factor q+1. Regular unipotence gives 1.
import type {
  CanonicalCyclotomicTerm,
  EigenvalueExpression,
  SymbolicClassCondition,
} from '../../src/index.js';

export interface DoubleNegativeCase {
  readonly name: string;
  readonly form: 'sp' | 'csp';
  readonly stratum: 'regular' | 'repeated';
  readonly torus: 'double-negative' | 'positive-two-cycle' | 'quartic';
  readonly word: readonly number[];
  readonly unipotent: 'identity' | 'regular';
  readonly coefficient: readonly CanonicalCyclotomicTerm[];
  readonly arguments: readonly (readonly EigenvalueExpression[])[];
  readonly conditions: readonly SymbolicClassCondition[];
}

const a: EigenvalueExpression = { kind: 'eigenvalue', name: 'a', degree: 2 };
const b: EigenvalueExpression = { kind: 'eigenvalue', name: 'b', degree: 2 };
const unit: EigenvalueExpression = { kind: 'constant', value: 1 };
const mu: EigenvalueExpression = { kind: 'eigenvalue', name: 'mu', degree: 1 };
const one: readonly CanonicalCyclotomicTerm[] = [[0, ['1']]];
const cases: DoubleNegativeCase[] = [];

function dual(value: EigenvalueExpression, form: 'sp' | 'csp'): EigenvalueExpression {
  const inverse: EigenvalueExpression = { kind: 'power', value, exponent: -1 };
  if (form === 'csp') {
    return { kind: 'product', factors: [mu, inverse] };
  }
  return inverse;
}

for (const form of ['sp', 'csp'] as const) {
  let multiplier: EigenvalueExpression = unit;
  if (form === 'csp') {
    multiplier = mu;
  }
  const da = dual(a, form);
  const db = dual(b, form);
  const regularConditions: readonly SymbolicClassCondition[] = [
    { kind: 'not-equal', left: a, right: b },
    { kind: 'not-equal', left: { kind: 'product', factors: [a, b] }, right: multiplier },
    { kind: 'not-equal', left: { kind: 'power', value: a, exponent: 2 }, right: multiplier },
    { kind: 'not-equal', left: { kind: 'power', value: b, exponent: 2 }, right: multiplier },
  ];
  const repeatedConditions: readonly SymbolicClassCondition[] = [regularConditions[2]];
  for (const torus of ['double-negative', 'positive-two-cycle', 'quartic'] as const) {
    let word = [0, 1, 0, 1];
    if (torus === 'positive-two-cycle') {
      word = [0, 1, 0];
    } else if (torus === 'quartic') {
      word = [0, 1];
    }
    let regularArguments: readonly (readonly EigenvalueExpression[])[] = [];
    if (torus === 'double-negative') {
      regularArguments = [
        [a, b],
        [a, db],
        [da, b],
        [da, db],
        [b, a],
        [b, da],
        [db, a],
        [db, da],
      ];
    }
    if (form === 'csp') {
      regularArguments = regularArguments.map((argument) => [...argument, mu]);
    }
    cases.push({
      name: `${form}-${torus}-regular`,
      form,
      torus,
      word,
      stratum: 'regular',
      unipotent: 'identity',
      coefficient: one,
      arguments: regularArguments,
      conditions: regularConditions,
    });

    let repeatedArguments: readonly (readonly EigenvalueExpression[])[] = [
      [a, a],
      [a, da],
      [da, a],
      [da, da],
    ];
    if (torus === 'positive-two-cycle') {
      repeatedArguments = [[a], [da]];
    } else if (torus === 'quartic') {
      repeatedArguments = [];
    }
    if (form === 'csp') {
      repeatedArguments = repeatedArguments.map((argument) => [...argument, mu]);
    }
    for (const unipotent of ['identity', 'regular'] as const) {
      let coefficient = one;
      if (unipotent === 'identity') {
        if (torus === 'double-negative') {
          coefficient = [
            [0, ['1']],
            [2, ['-1']],
          ];
        } else if (torus === 'positive-two-cycle') {
          coefficient = [
            [0, ['1']],
            [2, ['1']],
          ];
        }
      }
      cases.push({
        name: `${form}-${torus}-repeated-${unipotent}`,
        form,
        torus,
        word,
        stratum: 'repeated',
        unipotent,
        coefficient,
        arguments: repeatedArguments,
        conditions: repeatedConditions,
      });
    }
  }
}

/** Complete independent arguments, exact coefficients and separate class conditions. */
export const doubleNegativeCases: readonly DoubleNegativeCase[] = cases;
