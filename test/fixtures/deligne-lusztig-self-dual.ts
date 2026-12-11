// Original exact formulas, licensed under MIT. The distinct eigenspaces a,-a
// have A1 x A1 centralizer. Split Frobenius gives two independent root lines;
// outside-field a gives one length-two orbit, so its Green factor uses q^2.
// Rational labels retain the actual Sp2 x Sp2 or coupled SO4 component groups.
import type {
  CanonicalCyclotomicTerm,
  EigenvalueExpression,
  SymbolicClassCondition,
} from '../../src/index.js';

export interface SelfDualLabel {
  readonly label: string;
  readonly geometric: number;
  readonly component: number;
  readonly regular: readonly [boolean, boolean];
}

export interface SelfDualCase {
  readonly name: string;
  readonly form: 'sp' | 'csp';
  readonly exchanged: boolean;
  readonly selection: SelfDualLabel;
  readonly torus: 'split' | 'mixed' | 'double-negative' | 'quadratic' | 'quartic';
  readonly word: readonly number[];
  readonly terms: readonly {
    readonly coefficient: readonly CanonicalCyclotomicTerm[];
    readonly argument: readonly EigenvalueExpression[];
  }[];
  readonly conditions: readonly SymbolicClassCondition[];
}

export const splitSpLabels: readonly SelfDualLabel[] = [
  { label: '11,11', geometric: 0, component: 0, regular: [false, false] },
  { label: '11,2(11)', geometric: 1, component: 0, regular: [false, true] },
  { label: '11,2(2)', geometric: 1, component: 1, regular: [false, true] },
  { label: '2(11),11', geometric: 2, component: 0, regular: [true, false] },
  { label: '2(2),11', geometric: 2, component: 1, regular: [true, false] },
  { label: '2(11),2(11)', geometric: 3, component: 0, regular: [true, true] },
  { label: '2(11),2(2)', geometric: 3, component: 1, regular: [true, true] },
  { label: '2(2),2(11)', geometric: 3, component: 2, regular: [true, true] },
  { label: '2(2),2(2)', geometric: 3, component: 3, regular: [true, true] },
];
export const splitCSpLabels: readonly SelfDualLabel[] = [
  { label: '11,11', geometric: 0, component: 0, regular: [false, false] },
  { label: '11,2', geometric: 1, component: 0, regular: [false, true] },
  { label: '2,11', geometric: 2, component: 0, regular: [true, false] },
  { label: '2,2(11)', geometric: 3, component: 0, regular: [true, true] },
  { label: '2,2(2)', geometric: 3, component: 1, regular: [true, true] },
];
export const exchangedCSpLabels: readonly SelfDualLabel[] = [
  { label: '11,11', geometric: 0, component: 0, regular: [false, false] },
  { label: '2,2(11)', geometric: 1, component: 0, regular: [true, true] },
  { label: '2,2(2)', geometric: 1, component: 1, regular: [true, true] },
];

function polynomial(values: readonly number[]): readonly CanonicalCyclotomicTerm[] {
  return values.flatMap((value, index) => {
    if (value === 0) {
      return [];
    }
    return [[2 * index, [String(value)]] as const];
  });
}

function product(left: readonly number[], right: readonly number[]): readonly number[] {
  const result = Array<number>(left.length + right.length - 1).fill(0);
  for (const [i, a] of left.entries()) {
    for (const [j, b] of right.entries()) {
      result[i + j] += a * b;
    }
  }
  return result;
}

function rankOne(regular: boolean, sign: number): readonly number[] {
  if (regular) {
    return [1];
  }
  return [1, sign];
}

const cases: SelfDualCase[] = [];
for (const form of ['sp', 'csp'] as const) {
  for (const exchanged of [false, true]) {
    if (form === 'sp' && exchanged) {
      continue;
    }
    let labels = splitSpLabels;
    if (form === 'csp') {
      labels = splitCSpLabels;
      if (exchanged) {
        labels = exchangedCSpLabels;
      }
    }
    let degree = 1;
    if (exchanged) {
      degree = 2;
    }
    const a: EigenvalueExpression = { kind: 'eigenvalue', name: 'a', degree };
    const minusA: EigenvalueExpression = {
      kind: 'product',
      factors: [{ kind: 'constant', value: -1 }, a],
    };
    let mu: EigenvalueExpression = { kind: 'constant', value: 1 };
    if (form === 'csp') {
      mu = { kind: 'eigenvalue', name: 'mu', degree: 1 };
    }
    const conditions: SymbolicClassCondition[] = [
      { kind: 'characteristic-not', prime: 2 },
      { kind: 'equal', left: { kind: 'power', value: a, exponent: 2 }, right: mu },
    ];
    if (exchanged) {
      conditions.push(
        { kind: 'not-equal', left: a, right: { kind: 'frobenius', value: a, power: 1 } },
        {
          kind: 'equal',
          left: { kind: 'norm', value: a, fromDegree: 2, toDegree: 1 },
          right: { kind: 'product', factors: [{ kind: 'constant', value: -1 }, mu] },
        },
      );
    }
    for (const selection of labels) {
      for (const torus of ['split', 'mixed', 'double-negative', 'quadratic', 'quartic'] as const) {
        let word: readonly number[] = [];
        let arguments_: readonly (readonly EigenvalueExpression[])[] = [];
        let coefficients: readonly (readonly number[])[] = [];
        const [first, second] = selection.regular;
        if (torus === 'mixed') {
          word = [0];
        } else if (torus === 'double-negative') {
          word = [0, 1, 0, 1];
        } else if (torus === 'quadratic') {
          word = [0, 1, 0];
        } else if (torus === 'quartic') {
          word = [0, 1];
        }
        if (!exchanged && (torus === 'split' || torus === 'double-negative')) {
          arguments_ = [
            [a, minusA],
            [minusA, a],
          ];
          let sign = 1;
          if (torus === 'double-negative') {
            sign = -1;
          }
          const coefficient = product(rankOne(first, sign), rankOne(second, sign));
          coefficients = [coefficient, coefficient];
          if (form === 'csp') {
            arguments_ = arguments_.map((point) => [...point, mu]);
          }
        } else if (!exchanged && torus === 'mixed') {
          arguments_ = [
            [minusA, a],
            [a, minusA],
          ];
          if (form === 'csp') {
            arguments_ = [
              [minusA, minusA, a],
              [a, a, minusA],
            ];
          }
          coefficients = [
            product(rankOne(first, -1), rankOne(second, 1)),
            product(rankOne(first, 1), rankOne(second, -1)),
          ];
        } else if (exchanged && (torus === 'quadratic' || torus === 'quartic')) {
          arguments_ = [
            [a, mu],
            [minusA, mu],
          ];
          let coefficient: readonly number[] = [1];
          if (!first) {
            coefficient = [1, 0, 1];
            if (torus === 'quartic') {
              coefficient = [1, 0, -1];
            }
          }
          coefficients = [coefficient, coefficient];
        }
        cases.push({
          name: `${form}-${exchanged}-${selection.label}-${torus}`,
          form,
          exchanged,
          selection,
          torus,
          word,
          conditions,
          terms: arguments_.map((argument, i) => ({
            argument,
            coefficient: polynomial(coefficients[i]),
          })),
        });
      }
    }
  }
}

/** Complete symbolic data for all 17 rational labels across all five C2 torus types. */
export const selfDualCases: readonly SelfDualCase[] = cases;
