// Original exact C2 formulas, licensed under MIT. Weyl(C2) permutes two
// reciprocal pairs and inverts them independently. A base-field pair and a
// nonfixed quadratic norm pair have four matches only on the mixed torus.
// A self-dual base-field plane plus a split pair has four split-torus matches
// with A1 degree q+1 and two mixed-torus matches with A1 degree 1-q.
import type {
  CanonicalCyclotomicTerm,
  EigenvalueExpression,
  SymbolicClassCondition,
} from '../../src/index.js';

export interface SplitPairCase {
  readonly name: string;
  readonly form: 'sp' | 'csp';
  readonly stratum: 'regular-split-norm' | 'fixed-split';
  readonly unipotent: 'identity' | 'regular';
  readonly torus: 'split' | 'mixed' | 'double-negative' | 'positive-two-cycle' | 'quartic';
  readonly word: readonly number[];
  readonly coefficient: readonly CanonicalCyclotomicTerm[];
  readonly arguments: readonly (readonly EigenvalueExpression[])[];
  readonly conditions: readonly SymbolicClassCondition[];
}

const a: EigenvalueExpression = { kind: 'eigenvalue', name: 'a', degree: 1 };
const unit: EigenvalueExpression = { kind: 'constant', value: 1 };
const mu: EigenvalueExpression = { kind: 'eigenvalue', name: 'mu', degree: 1 };
const cases: SplitPairCase[] = [];
for (const form of ['sp', 'csp'] as const) {
  let multiplier: EigenvalueExpression = unit;
  if (form === 'csp') {
    multiplier = mu;
  }
  const dual = (value: EigenvalueExpression): EigenvalueExpression => {
    const inverse: EigenvalueExpression = { kind: 'power', value, exponent: -1 };
    if (form === 'csp') {
      return { kind: 'product', factors: [mu, inverse] };
    }
    return inverse;
  };
  const da = dual(a);
  for (const stratum of ['regular-split-norm', 'fixed-split'] as const) {
    let degree = 1;
    if (stratum === 'regular-split-norm') {
      degree = 2;
    }
    const b: EigenvalueExpression = { kind: 'eigenvalue', name: 'b', degree };
    const db = dual(b);
    let conditions: readonly SymbolicClassCondition[] = [
      { kind: 'equal', left: { kind: 'power', value: b, exponent: 2 }, right: multiplier },
      { kind: 'not-equal', left: { kind: 'power', value: a, exponent: 2 }, right: multiplier },
    ];
    let selections: readonly ('identity' | 'regular')[] = ['identity', 'regular'];
    if (stratum === 'regular-split-norm') {
      selections = ['identity'];
      conditions = [
        { kind: 'not-equal', left: a, right: b },
        { kind: 'not-equal', left: { kind: 'product', factors: [a, b] }, right: multiplier },
        { kind: 'not-equal', left: { kind: 'power', value: a, exponent: 2 }, right: multiplier },
        { kind: 'not-equal', left: { kind: 'power', value: b, exponent: 2 }, right: multiplier },
      ];
    }
    for (const torus of [
      'split',
      'mixed',
      'double-negative',
      'positive-two-cycle',
      'quartic',
    ] as const) {
      let word: readonly number[] = [];
      let arguments_: readonly (readonly EigenvalueExpression[])[] = [];
      if (torus === 'mixed') {
        word = [0];
        if (stratum === 'regular-split-norm') {
          arguments_ = [
            [a, b],
            [a, db],
            [da, b],
            [da, db],
          ];
          if (form === 'csp') {
            arguments_ = [
              [a, da, b],
              [a, da, db],
              [da, a, b],
              [da, a, db],
            ];
          }
        } else {
          arguments_ = [
            [a, b],
            [da, b],
          ];
          if (form === 'csp') {
            arguments_ = [
              [a, da, b],
              [da, a, b],
            ];
          }
        }
      } else if (torus === 'split' && stratum === 'fixed-split') {
        arguments_ = [
          [a, b],
          [da, b],
          [b, a],
          [b, da],
        ];
        if (form === 'csp') {
          arguments_ = arguments_.map((point) => [...point, mu]);
        }
      } else if (torus === 'double-negative') {
        word = [0, 1, 0, 1];
      } else if (torus === 'positive-two-cycle') {
        word = [0, 1, 0];
      } else if (torus === 'quartic') {
        word = [0, 1];
      }
      for (const unipotent of selections) {
        let coefficient: readonly CanonicalCyclotomicTerm[] = [[0, ['1']]];
        if (stratum === 'fixed-split' && unipotent === 'identity') {
          if (torus === 'split') {
            coefficient = [
              [0, ['1']],
              [2, ['1']],
            ];
          } else if (torus === 'mixed') {
            coefficient = [
              [0, ['1']],
              [2, ['-1']],
            ];
          }
        }
        cases.push({
          name: `${form}-${stratum}-${torus}-${unipotent}`,
          form,
          stratum,
          unipotent,
          torus,
          word,
          coefficient,
          arguments: arguments_,
          conditions,
        });
      }
    }
  }
}

/** All five torus intersections for each supported split-pair class and Green selection. */
export const splitPairCases: readonly SplitPairCase[] = cases;
