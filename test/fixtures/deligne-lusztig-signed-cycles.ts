// Original MIT symbolic fixtures. A positive one-cycle and negative two-cycle
// have 2*4 Weyl matches. A positive or negative three-cycle has six. The
// reciprocal eigenvalue inequalities are separate from containing-field norms.
import type { EigenvalueExpression, SymbolicClassCondition } from '../../src/index.js';

export interface SymbolicCycle {
  readonly length: number;
  readonly sign: 1 | -1;
  readonly name: string;
}

export interface SignedCycleFixture {
  readonly name: string;
  readonly rank: number;
  readonly word: readonly number[];
  readonly cycles: readonly SymbolicCycle[];
  readonly arguments: readonly (readonly EigenvalueExpression[])[];
  readonly conditions: readonly SymbolicClassCondition[];
}

const unit: EigenvalueExpression = { kind: 'constant', value: 1 };
const mu: EigenvalueExpression = { kind: 'eigenvalue', name: 'mu', degree: 1 };
const a: EigenvalueExpression = { kind: 'eigenvalue', name: 'a', degree: 1 };
const b: EigenvalueExpression = { kind: 'eigenvalue', name: 'b', degree: 4 };
const Fb: EigenvalueExpression = { kind: 'frobenius', value: b, power: 1 };

function inverse(
  value: EigenvalueExpression,
  multiplier: EigenvalueExpression,
): EigenvalueExpression {
  const power: EigenvalueExpression = { kind: 'power', value, exponent: -1 };
  if (multiplier.kind === 'constant' && multiplier.value === 1) {
    return power;
  }
  return { kind: 'product', factors: [multiplier, power] };
}

/** Full reciprocal-pair separation written directly in the exact fixture schema. */
function conditions(
  values: readonly EigenvalueExpression[],
  multiplier: EigenvalueExpression,
): readonly SymbolicClassCondition[] {
  const result: SymbolicClassCondition[] = [];
  for (let i = 0; i < values.length; i++) {
    for (let j = i + 1; j < values.length; j++) {
      result.push(
        { kind: 'not-equal', left: values[i], right: values[j] },
        {
          kind: 'not-equal',
          left: { kind: 'product', factors: [values[i], values[j]] },
          right: multiplier,
        },
      );
    }
  }
  for (const value of values) {
    result.push({
      kind: 'not-equal',
      left: { kind: 'power', value, exponent: 2 },
      right: multiplier,
    });
  }
  return result;
}

/** Literal rank-three formulas for fixed multiplier one or a symbolic GSp multiplier. */
export function signedCycleFixtures(similitude: boolean): readonly SignedCycleFixture[] {
  let multiplier = unit;
  if (similitude) {
    multiplier = mu;
  }
  const da = inverse(a, multiplier);
  const db = inverse(b, multiplier);
  const dFb = inverse(Fb, multiplier);
  let mixed: readonly (readonly EigenvalueExpression[])[] = [
    [a, b],
    [a, Fb],
    [a, db],
    [a, dFb],
    [da, b],
    [da, Fb],
    [da, db],
    [da, dFb],
  ];
  if (similitude) {
    mixed = mixed.map((point) => [...point, mu]);
  }
  const result: SignedCycleFixture[] = [
    {
      name: 'positive-one-negative-two',
      rank: 3,
      word: [2, 1, 0, 1],
      cycles: [
        { length: 1, sign: 1, name: 'a' },
        { length: 2, sign: -1, name: 'b' },
      ],
      arguments: mixed,
      conditions: conditions([a, b, Fb], multiplier),
    },
  ];
  for (const sign of [1, -1] as const) {
    let degree = 3;
    let word = [1, 2];
    if (sign === -1) {
      degree = 6;
      word = [0, 1, 2];
    }
    const c: EigenvalueExpression = { kind: 'eigenvalue', name: 'c', degree };
    const Fc: EigenvalueExpression = { kind: 'frobenius', value: c, power: 1 };
    const FFc: EigenvalueExpression = { kind: 'frobenius', value: c, power: 2 };
    let arguments_: readonly (readonly EigenvalueExpression[])[] = [
      c,
      Fc,
      FFc,
      inverse(c, multiplier),
      inverse(Fc, multiplier),
      inverse(FFc, multiplier),
    ].map((value) => [value]);
    if (similitude) {
      arguments_ = arguments_.map((point) => [...point, mu]);
    }
    result.push({
      name: `three-cycle-${sign}`,
      rank: 3,
      word,
      cycles: [{ length: 3, sign, name: 'c' }],
      arguments: arguments_,
      conditions: conditions([c, Fc, FFc], multiplier),
    });
  }
  return result;
}
