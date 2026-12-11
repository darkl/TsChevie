// Original exact formulas, licensed under MIT. For b in F_q with b^2=mu
// and N_(2/1)(a)=mu, a^2!=mu, the connected centralizer has one A1 factor.
// The double-negative torus gives four points with anisotropic Green factor
// 1-q. The mixed torus gives two points with split factor 1+q. Both give 1
// at regular unipotence. The other C2 torus types have empty intersections.
import type {
  CanonicalCyclotomicTerm,
  EigenvalueExpression,
  SymbolicClassCondition,
} from '../../src/index.js';

export interface FixedNormCase {
  readonly name: string;
  readonly form: 'sp' | 'csp';
  readonly torus: 'double-negative' | 'mixed' | 'split' | 'positive-two-cycle' | 'quartic';
  readonly word: readonly number[];
  readonly unipotent: 'identity' | 'regular';
  readonly coefficient: readonly CanonicalCyclotomicTerm[];
  readonly arguments: readonly (readonly EigenvalueExpression[])[];
  readonly conditions: readonly SymbolicClassCondition[];
}

const a: EigenvalueExpression = { kind: 'eigenvalue', name: 'a', degree: 2 };
const b: EigenvalueExpression = { kind: 'eigenvalue', name: 'b', degree: 1 };
const unit: EigenvalueExpression = { kind: 'constant', value: 1 };
const mu: EigenvalueExpression = { kind: 'eigenvalue', name: 'mu', degree: 1 };
const cases: FixedNormCase[] = [];

for (const form of ['sp', 'csp'] as const) {
  let multiplier: EigenvalueExpression = unit;
  let dual: EigenvalueExpression = { kind: 'power', value: a, exponent: -1 };
  if (form === 'csp') {
    multiplier = mu;
    dual = { kind: 'product', factors: [mu, dual] };
  }
  const conditions: readonly SymbolicClassCondition[] = [
    { kind: 'equal', left: { kind: 'power', value: b, exponent: 2 }, right: multiplier },
    { kind: 'not-equal', left: { kind: 'power', value: a, exponent: 2 }, right: multiplier },
  ];
  for (const torus of [
    'double-negative',
    'mixed',
    'split',
    'positive-two-cycle',
    'quartic',
  ] as const) {
    let word: readonly number[] = [];
    let arguments_: readonly (readonly EigenvalueExpression[])[] = [];
    if (torus === 'double-negative') {
      word = [0, 1, 0, 1];
      arguments_ = [
        [a, b],
        [dual, b],
        [b, a],
        [b, dual],
      ];
      if (form === 'csp') {
        arguments_ = arguments_.map((argument) => [...argument, mu]);
      }
    } else if (torus === 'mixed') {
      word = [0];
      arguments_ = [
        [b, a],
        [b, dual],
      ];
      if (form === 'csp') {
        arguments_ = [
          [b, b, a],
          [b, b, dual],
        ];
      }
    } else if (torus === 'positive-two-cycle') {
      word = [0, 1, 0];
    } else if (torus === 'quartic') {
      word = [0, 1];
    }
    for (const unipotent of ['identity', 'regular'] as const) {
      let coefficient: readonly CanonicalCyclotomicTerm[] = [[0, ['1']]];
      if (unipotent === 'identity') {
        if (torus === 'double-negative') {
          coefficient = [
            [0, ['1']],
            [2, ['-1']],
          ];
        } else if (torus === 'mixed') {
          coefficient = [
            [0, ['1']],
            [2, ['1']],
          ];
        }
      }
      cases.push({
        name: `${form}-${torus}-fixed-norm-${unipotent}`,
        form,
        torus,
        word,
        unipotent,
        coefficient,
        arguments: arguments_,
        conditions,
      });
    }
  }
}

/** Complete q-free arguments, coefficients and class conditions for a fixed and a norm pair. */
export const fixedNormCases: readonly FixedNormCase[] = cases;
