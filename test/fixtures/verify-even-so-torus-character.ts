import assert from 'node:assert/strict';
import type {
  ConstrainedDeligneLusztigExpression,
  EvenOrthogonalRegularCycleParameter,
  EvenOrthogonalJordanExpression,
  EigenvalueExpression,
  RootDatum,
  RootDatumCoset,
} from '../../src/index.js';
import { assertCyclicCharacterParameters } from './TorusCharacterAssertions.ts';

/** Public operations shared by source and installed even-SO character checks. */
export type EvenSOCharacterAPI = Pick<
  typeof import('../../src/index.js'),
  | 'rootdatum'
  | 'evenOrthogonalClassTypes'
  | 'deligneLusztigExpression'
  | 'cyclicTorusCharacterParameters'
  | 'torusCharacterPresentation'
  | 'Rational'
  | 'CyclotomicNumber'
>;

/** Return the two vector forms, with SO2 represented by the corresponding rank-one torus. */
export function evenSOCharacterDatum(
  api: EvenSOCharacterAPI,
  rank: number,
  split: boolean,
): RootDatum | RootDatumCoset {
  if (rank === 1) {
    if (split) {
      return api.rootdatum('gl', 1);
    }
    return api.rootdatum('u', 1);
  }
  if (split) {
    return api.rootdatum('so', 2 * rank);
  }
  return api.rootdatum('so-', 2 * rank);
}

/** One marked torus with independent expected signed-cycle moduli in coordinate order. */
export interface EvenSOCharacterCase {
  readonly rank: number;
  readonly split: boolean;
  readonly word: readonly number[];
  readonly moduli: readonly (readonly bigint[])[];
}

/** Literal positive/negative shapes in the native vector frame, including the outer sign. */
export const evenSOCharacterCases: readonly EvenSOCharacterCase[] = [
  { rank: 1, split: true, word: [], moduli: [[-1n, 1n]] },
  { rank: 1, split: false, word: [], moduli: [[1n, 1n]] },
  { rank: 2, split: true, word: [1], moduli: [[-1n, 0n, 1n]] },
  { rank: 2, split: false, word: [0], moduli: [[1n, 0n, 1n]] },
  {
    rank: 3,
    split: true,
    word: [2],
    moduli: [
      [-1n, 1n],
      [-1n, 0n, 1n],
    ],
  },
  {
    rank: 3,
    split: false,
    word: [2],
    moduli: [
      [1n, 1n],
      [-1n, 0n, 1n],
    ],
  },
  {
    rank: 4,
    split: true,
    word: [1, 3],
    moduli: [
      [-1n, 0n, 1n],
      [-1n, 0n, 1n],
    ],
  },
  {
    rank: 4,
    split: false,
    word: [3],
    moduli: [
      [1n, 1n],
      [-1n, 1n],
      [-1n, 0n, 1n],
    ],
  },
  {
    rank: 5,
    split: true,
    word: [1, 3],
    moduli: [
      [-1n, 0n, 1n],
      [-1n, 0n, 1n],
      [-1n, 1n],
    ],
  },
  {
    rank: 5,
    split: false,
    word: [1, 3, 4, 3, 2, 0, 1, 2, 3, 4],
    moduli: [
      [-1n, 0n, 1n],
      [-1n, 0n, 1n],
      [1n, 1n],
    ],
  },
];

/** Scalar input makes the torus chart available independently of any primary inventory at small q. */
export function evenSOScalarCharacterFormula(
  api: EvenSOCharacterAPI,
  fixture: EvenSOCharacterCase,
): EvenOrthogonalJordanExpression {
  let form: 'split' | 'nonsplit' = 'split';
  if (!fixture.split) {
    form = 'nonsplit';
  }
  return api
    .evenOrthogonalClassTypes(evenSOCharacterDatum(api, fixture.rank, fixture.split), {
      scope: 'all',
    })
    .expression(fixture.word, {
      primary: [],
      plusOne: { rank: fixture.rank, form },
    });
}

/** Check exact signed returns before selecting a finite field or character exponent. */
export function verifyEvenSOSignedParameters(
  api: EvenSOCharacterAPI,
  fixture: EvenSOCharacterCase,
): void {
  const formula = evenSOScalarCharacterFormula(api, fixture);
  assertCyclicCharacterParameters(api.cyclicTorusCharacterParameters(formula), fixture.moduli);
  const presentation = api.torusCharacterPresentation(formula);
  assert.equal(presentation.generators.length, fixture.rank);
  assert.equal(presentation.argumentWeights.length, fixture.moduli.length);
  assert.equal(presentation.similitudeCoordinate, undefined);
  assert.equal(presentation.torus, formula.torus);
}

/** The negative two-cycle in SO4− has two SO orientations under the same O trace profile. */
export function evenSOOrientationFormula(
  api: EvenSOCharacterAPI,
  orientation: 'even' | 'odd',
  fork: 0 | 1,
): ConstrainedDeligneLusztigExpression<EvenOrthogonalRegularCycleParameter> {
  const input = api.rootdatum('so-', 4);
  const catalog = api.evenOrthogonalClassTypes(input);
  const info = catalog.classInfo({
    primary: [{ degree: 2, sign: -1 }],
    plusOne: 'absent',
    minusOne: 'absent',
    orientation,
  });
  return api.deligneLusztigExpression(input, [fork], info.parameter);
}

/**
 * W(D2) inverts both entries together. The two orientations give x+x^-1
 * versus x^q+x^-q on one order-(q²+1) torus. Interchanging the fork word
 * interchanges these sums, without changing the torus order or class label.
 */
export function verifyEvenSOOrientations(api: EvenSOCharacterAPI, fork: 0 | 1): void {
  const even = evenSOOrientationFormula(api, 'even', fork);
  const odd = evenSOOrientationFormula(api, 'odd', fork);
  const x: EigenvalueExpression = { kind: 'eigenvalue', name: 'x1', degree: 4 };
  const forward = [x, { kind: 'power', value: x, exponent: -1 }] as const;
  const frobenius = { kind: 'frobenius', value: x, power: 1 } as const;
  const conjugate = [frobenius, { kind: 'power', value: frobenius, exponent: -1 }] as const;
  const z = api.CyclotomicNumber.rootOfUnity(5);
  const trace = z.add(z.pow(-1));
  const golden = [trace.add(1), trace.mul(-1)];
  assert(golden[0].add(golden[1]).equals(1));
  assert(golden[0].sub(golden[1]).pow(2).equals(5));

  for (const [index, formula] of [even, odd].entries()) {
    let phase = index;
    if (fork === 1) {
      phase = 1 - index;
    }
    let expected: readonly EigenvalueExpression[] = forward;
    if (phase === 1) {
      expected = conjugate;
    }
    assert.deepEqual(
      formula.terms.map((term) => term.theta.argument),
      expected.map((a) => [a]),
    );
    assert(formula.terms.every((term) => term.coefficient.equals(1)));
    assertCyclicCharacterParameters(api.cyclicTorusCharacterParameters(formula), [[1n, 0n, 1n]]);
    assert.equal(api.torusCharacterPresentation(formula).specialize(3).order, 10n);
    assert(
      formula.conditions.some(
        (condition) => condition.kind === 'characteristic-not' && condition.prime === 2,
      ),
    );
    const options = { fieldSize: 3, eigenvalues: { x1: new api.Rational(1, 10) } };
    assert(formula.specialize({ ...options, character: [1] }).value.equals(golden[phase]));
    assert(formula.specialize({ ...options, character: [11] }).value.equals(golden[phase]));
    assert(formula.specialize({ ...options, character: [0] }).value.equals(2));
  }
  assert.notEqual(even.parameter.orientation, odd.parameter.orientation);
}

/** Nonsplit SO6 couples the inverse norm-one argument to the marked SO4 Green factor. */
export function verifyEvenSOMixedCharacters(api: EvenSOCharacterAPI): void {
  const catalog = api.evenOrthogonalClassTypes(api.rootdatum('so-', 6), { scope: 'all' });
  const x: EigenvalueExpression = { kind: 'eigenvalue', name: 'x1', degree: 2 };
  const inverse: EigenvalueExpression = { kind: 'power', value: x, exponent: -1 };
  const minus: EigenvalueExpression = { kind: 'constant', value: -1 };
  const z = api.CyclotomicNumber.rootOfUnity(4);
  for (const [i, unipotentLabel] of ['11,2', '2,11'].entries()) {
    const formula = catalog.expression([2], {
      primary: [{ degree: 1, sign: -1, partition: [1] }],
      minusOne: { rank: 2, form: 'split', unipotentLabel },
    });
    assertCyclicCharacterParameters(api.cyclicTorusCharacterParameters(formula), [
      [1n, 1n],
      [-1n, 0n, 1n],
    ]);
    assert.deepEqual(
      formula.terms.map((term) => term.theta.argument),
      [
        [x, minus],
        [inverse, minus],
      ],
    );
    const slope = 1 - 2 * i;
    assert.deepEqual(
      formula.terms.map((term) => term.coefficient.coefficients),
      [
        [1n, BigInt(slope)],
        [1n, -BigInt(slope)],
      ],
    );
    const options = { fieldSize: 3, eigenvalues: { x1: new api.Rational(1, 4) } };
    assert(formula.specialize({ ...options, character: [1, 0] }).value.equals(z.mul(6 * slope)));
    assert(formula.specialize({ ...options, character: [1, 1] }).value.equals(z.mul(-6 * slope)));
    assert(formula.specialize({ ...options, character: [0, 0] }).value.equals(2));
  }
}
