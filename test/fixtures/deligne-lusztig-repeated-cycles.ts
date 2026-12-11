// Original MIT fixtures derived from the signed degree formula
// epsilon_C epsilon_T |C^F|_(p') / |T^F|. A repeated positive orbit gives
// GL_m(q^d); a repeated negative orbit gives U_m(q^d). The literal coefficients
// below are independent expansions of those order quotients, not solver output.
import type { EigenvalueExpression, SymbolicClassCondition } from '../../src/index.js';

export interface RepeatedCycle {
  readonly length: number;
  readonly sign: 1 | -1;
  readonly name: string;
  readonly multiplicity: number;
}

export interface RepeatedCycleFixture {
  readonly name: string;
  readonly cycles: readonly RepeatedCycle[];
  readonly torus: readonly { readonly length: number; readonly sign: 1 | -1 }[];
  readonly coefficient: readonly number[];
  /** Index of the source orbit in each torus coordinate, independently specified. */
  readonly assignment: readonly number[];
  readonly assignments?: readonly (readonly number[])[];
}

export const repeatedCycleFixtures: readonly RepeatedCycleFixture[] = [
  {
    name: 'GL2 split',
    cycles: [{ length: 1, sign: 1, name: 'a', multiplicity: 2 }],
    torus: [
      { length: 1, sign: 1 },
      { length: 1, sign: 1 },
    ],
    coefficient: [1, 1],
    assignment: [0, 0],
  },
  {
    name: 'GL2 anisotropic',
    cycles: [{ length: 1, sign: 1, name: 'a', multiplicity: 2 }],
    torus: [{ length: 2, sign: 1 }],
    coefficient: [1, -1],
    assignment: [0],
  },
  {
    name: 'U2 anisotropic',
    cycles: [{ length: 1, sign: -1, name: 'a', multiplicity: 2 }],
    torus: [
      { length: 1, sign: -1 },
      { length: 1, sign: -1 },
    ],
    coefficient: [1, -1],
    assignment: [0, 0],
  },
  {
    name: 'U2 split',
    cycles: [{ length: 1, sign: -1, name: 'a', multiplicity: 2 }],
    torus: [{ length: 2, sign: 1 }],
    coefficient: [1, 1],
    assignment: [0],
  },
  {
    name: 'GL3 split',
    cycles: [{ length: 1, sign: 1, name: 'a', multiplicity: 3 }],
    torus: [
      { length: 1, sign: 1 },
      { length: 1, sign: 1 },
      { length: 1, sign: 1 },
    ],
    coefficient: [1, 2, 2, 1],
    assignment: [0, 0, 0],
  },
  {
    name: 'GL3 transposition',
    cycles: [{ length: 1, sign: 1, name: 'a', multiplicity: 3 }],
    torus: [
      { length: 2, sign: 1 },
      { length: 1, sign: 1 },
    ],
    coefficient: [1, 0, 0, -1],
    assignment: [0, 0],
  },
  {
    name: 'GL3 three-cycle',
    cycles: [{ length: 1, sign: 1, name: 'a', multiplicity: 3 }],
    torus: [{ length: 3, sign: 1 }],
    coefficient: [1, -1, -1, 1],
    assignment: [0],
  },
  {
    name: 'U3 three negative cycles',
    cycles: [{ length: 1, sign: -1, name: 'a', multiplicity: 3 }],
    torus: [
      { length: 1, sign: -1 },
      { length: 1, sign: -1 },
      { length: 1, sign: -1 },
    ],
    coefficient: [1, -2, 2, -1],
    assignment: [0, 0, 0],
  },
  {
    name: 'U3 rational Borel',
    cycles: [{ length: 1, sign: -1, name: 'a', multiplicity: 3 }],
    torus: [
      { length: 2, sign: 1 },
      { length: 1, sign: -1 },
    ],
    coefficient: [1, 0, 0, 1],
    assignment: [0, 0],
  },
  {
    name: 'U3 negative three-cycle',
    cycles: [{ length: 1, sign: -1, name: 'a', multiplicity: 3 }],
    torus: [{ length: 3, sign: -1 }],
    coefficient: [1, 1, -1, -1],
    assignment: [0],
  },
  {
    name: 'GL2 over q squared split',
    cycles: [{ length: 2, sign: 1, name: 'a', multiplicity: 2 }],
    torus: [
      { length: 2, sign: 1 },
      { length: 2, sign: 1 },
    ],
    coefficient: [1, 0, 1],
    assignment: [0, 0],
  },
  {
    name: 'GL2 over q squared anisotropic',
    cycles: [{ length: 2, sign: 1, name: 'a', multiplicity: 2 }],
    torus: [{ length: 4, sign: 1 }],
    coefficient: [1, 0, -1],
    assignment: [0],
  },
  {
    name: 'U2 over q squared anisotropic',
    cycles: [{ length: 2, sign: -1, name: 'a', multiplicity: 2 }],
    torus: [
      { length: 2, sign: -1 },
      { length: 2, sign: -1 },
    ],
    coefficient: [1, 0, -1],
    assignment: [0, 0],
  },
  {
    name: 'U2 over q squared split',
    cycles: [{ length: 2, sign: -1, name: 'a', multiplicity: 2 }],
    torus: [{ length: 4, sign: 1 }],
    coefficient: [1, 0, 1],
    assignment: [0],
  },
  {
    name: 'independent GL2 and U2 blocks',
    cycles: [
      { length: 1, sign: 1, name: 'a', multiplicity: 2 },
      { length: 1, sign: -1, name: 'b', multiplicity: 2 },
    ],
    torus: [
      { length: 1, sign: 1 },
      { length: 1, sign: 1 },
      { length: 1, sign: -1 },
      { length: 1, sign: -1 },
    ],
    coefficient: [1, 0, -1],
    assignment: [0, 0, 1, 1],
  },
  {
    name: 'one GL2 and one GL1 block',
    cycles: [
      { length: 1, sign: 1, name: 'a', multiplicity: 2 },
      { length: 1, sign: 1, name: 'b', multiplicity: 1 },
    ],
    torus: [
      { length: 1, sign: 1 },
      { length: 1, sign: 1 },
      { length: 1, sign: 1 },
    ],
    coefficient: [1, 1],
    assignment: [0, 0, 1],
    assignments: [
      [0, 0, 1],
      [0, 1, 0],
      [1, 0, 0],
    ],
  },
  {
    name: 'two independent GL2 blocks on two positive two-cycles',
    cycles: [
      { length: 1, sign: 1, name: 'a', multiplicity: 2 },
      { length: 1, sign: 1, name: 'b', multiplicity: 2 },
    ],
    torus: [
      { length: 2, sign: 1 },
      { length: 2, sign: 1 },
    ],
    coefficient: [1, -2, 1],
    assignment: [0, 1],
    assignments: [
      [0, 1],
      [1, 0],
    ],
  },
];

/** Independent native-C word for a displayed signed-cycle shape, retaining its order. */
export function repeatedTorusWord(torus: RepeatedCycleFixture['torus']): readonly number[] {
  const word: number[] = [];
  let start = 0;
  for (const cycle of torus) {
    for (let i = start + 1; i < start + cycle.length; i++) {
      word.push(i);
    }
    if (cycle.sign === -1) {
      for (let i = start; i >= 0; i--) {
        word.push(i);
      }
      for (let i = 1; i <= start; i++) {
        word.push(i);
      }
    }
    start += cycle.length;
  }
  return word;
}

/** Literal Frobenius and reciprocal phases; this fixture never imports production matching. */
export function repeatedArguments(
  fixture: RepeatedCycleFixture,
  similitude: boolean,
): readonly (readonly EigenvalueExpression[])[] {
  const multiplier: EigenvalueExpression = { kind: 'eigenvalue', name: 'mu', degree: 1 };
  const phases = fixture.cycles.map((cycle) => {
    let degree = cycle.length;
    if (cycle.sign === -1) {
      degree *= 2;
    }
    const a: EigenvalueExpression = { kind: 'eigenvalue', name: cycle.name, degree };
    const result: EigenvalueExpression[] = [];
    for (let power = 0; power < cycle.length; power++) {
      let value: EigenvalueExpression = a;
      if (power !== 0) {
        value = { kind: 'frobenius', value: a, power };
      }
      let dual: EigenvalueExpression = { kind: 'power', value, exponent: -1 };
      if (similitude) {
        dual = { kind: 'product', factors: [multiplier, dual] };
      }
      result.push(value, dual);
    }
    return result;
  });
  let result: readonly (readonly EigenvalueExpression[])[] = [];
  for (const assignment of fixture.assignments ?? [fixture.assignment]) {
    let points: readonly (readonly EigenvalueExpression[])[] = [[]];
    for (const block of assignment) {
      points = points.flatMap((point) => phases[block].map((value) => [...point, value]));
    }
    result = [...result, ...points];
  }
  if (similitude) {
    result = result.map((point) => [...point, multiplier]);
  }
  return result;
}

/** Independent primitive/disjoint reciprocal-orbit equations, without repeating multiplicity. */
export function repeatedConditions(
  fixture: RepeatedCycleFixture,
  similitude: boolean,
): readonly SymbolicClassCondition[] {
  let multiplier: EigenvalueExpression = { kind: 'constant', value: 1 };
  if (similitude) {
    multiplier = { kind: 'eigenvalue', name: 'mu', degree: 1 };
  }
  const values = fixture.cycles.flatMap((cycle) => {
    let degree = cycle.length;
    if (cycle.sign === -1) {
      degree *= 2;
    }
    const a: EigenvalueExpression = { kind: 'eigenvalue', name: cycle.name, degree };
    return Array.from({ length: cycle.length }, (_, power): EigenvalueExpression => {
      if (power === 0) {
        return a;
      }
      return { kind: 'frobenius', value: a, power };
    });
  });
  const conditions: SymbolicClassCondition[] = [];
  for (let i = 0; i < values.length; i++) {
    for (let j = i + 1; j < values.length; j++) {
      conditions.push(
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
    conditions.push({
      kind: 'not-equal',
      left: { kind: 'power', value, exponent: 2 },
      right: multiplier,
    });
  }
  return conditions;
}
