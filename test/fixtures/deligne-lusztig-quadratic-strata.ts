// Original exact formulas, licensed under MIT. In t(a,mu)=(a,mu/F(a)),
// a in F_q and a^2 != mu gives an A1 centralizer with an anisotropic torus:
// its identity Green value is 1-q. If a^2=mu and a is outside F_q in odd
// characteristic, F(a)=-a and N(a)=-mu. Frobenius exchanges the two
// symplectic eigenspaces, so the Green factor is the split A1 factor over
// F_(q^2), namely 1+q^2. A regular unipotent has Green value 1 in either case.
import type { CanonicalCyclotomicTerm, EigenvalueExpression } from '../../src/index.js';

export interface QuadraticStratumCase {
  readonly name: string;
  readonly form: 'sp' | 'csp';
  readonly branch: 'base-field' | 'square-multiplier';
  readonly unipotent: 'identity' | 'regular';
  readonly coefficient: readonly CanonicalCyclotomicTerm[];
  readonly arguments: readonly (readonly EigenvalueExpression[])[];
  readonly conditions: readonly (
    | {
        readonly kind: 'equal' | 'not-equal';
        readonly left: EigenvalueExpression;
        readonly right: EigenvalueExpression;
      }
    | { readonly kind: 'characteristic-not'; readonly prime: number }
  )[];
}

const unit: EigenvalueExpression = { kind: 'constant', value: 1 };
const minus: EigenvalueExpression = { kind: 'constant', value: -1 };
const mu: EigenvalueExpression = { kind: 'eigenvalue', name: 'mu', degree: 1 };
const result: QuadraticStratumCase[] = [];

for (const form of ['sp', 'csp'] as const) {
  const a: EigenvalueExpression = { kind: 'eigenvalue', name: 'a', degree: 1 };
  let multiplier: EigenvalueExpression = unit;
  let dual: EigenvalueExpression = { kind: 'power', value: a, exponent: -1 };
  if (form === 'csp') {
    multiplier = mu;
    dual = { kind: 'product', factors: [mu, dual] };
  }
  for (const unipotent of ['identity', 'regular'] as const) {
    let coefficient: readonly CanonicalCyclotomicTerm[] = [[0, ['1']]];
    if (unipotent === 'identity') {
      coefficient = [
        [0, ['1']],
        [2, ['-1']],
      ];
    }
    result.push({
      name: `${form}-quadratic-base-field-${unipotent}`,
      form,
      branch: 'base-field',
      unipotent,
      coefficient,
      arguments: [a, dual].map((value) => {
        if (form === 'csp') {
          return [value, mu];
        }
        return [value];
      }),
      conditions: [
        { kind: 'not-equal', left: { kind: 'power', value: a, exponent: 2 }, right: multiplier },
      ],
    });
  }
}

const a: EigenvalueExpression = { kind: 'eigenvalue', name: 'a', degree: 2 };
for (const unipotent of ['identity', 'regular'] as const) {
  let coefficient: readonly CanonicalCyclotomicTerm[] = [[0, ['1']]];
  if (unipotent === 'identity') {
    coefficient = [
      [0, ['1']],
      [4, ['1']],
    ];
  }
  result.push({
    name: `csp-quadratic-square-multiplier-${unipotent}`,
    form: 'csp',
    branch: 'square-multiplier',
    unipotent,
    coefficient,
    arguments: [
      [a, mu],
      [{ kind: 'product', factors: [minus, a] }, mu],
    ],
    conditions: [
      { kind: 'characteristic-not', prime: 2 },
      { kind: 'equal', left: { kind: 'power', value: a, exponent: 2 }, right: mu },
      { kind: 'not-equal', left: a, right: { kind: 'frobenius', value: a, power: 1 } },
      {
        kind: 'equal',
        left: { kind: 'norm', value: a, fromDegree: 2, toDegree: 1 },
        right: { kind: 'product', factors: [minus, mu] },
      },
    ],
  });
}

/** Complete independent formal expectations for the two nonregular quadratic strata. */
export const quadraticStratumCases: readonly QuadraticStratumCase[] = result;
