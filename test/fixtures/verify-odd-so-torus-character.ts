import assert from 'node:assert/strict';
import type {
  ConstrainedDeligneLusztigExpression,
  OddOrthogonalRegularCycleParameter,
  OddOrthogonalJordanExpression,
  EigenvalueExpression,
} from '../../src/index.js';
import { assertCyclicCharacterParameters } from './TorusCharacterAssertions.ts';

/** Public operations used by source and installed odd-SO character checks. */
export type OddSOCharacterAPI = Pick<
  typeof import('../../src/index.js'),
  | 'rootdatum'
  | 'deligneLusztigExpression'
  | 'oddOrthogonalClassTypes'
  | 'symbolicElement'
  | 'symbolicConstant'
  | 'cyclicTorusCharacterParameters'
  | 'torusCharacterPresentation'
  | 'LaurentPolynomial'
  | 'Rational'
  | 'CyclotomicNumber'
>;

/** The marked (+1,-2) or (-2,+1) torus in the primitive SO7 vector lattice. */
export function oddSOCharacterFormula(
  api: OddSOCharacterAPI,
  swapped: boolean = false,
): ConstrainedDeligneLusztigExpression<OddOrthogonalRegularCycleParameter> {
  let word = [2, 1, 0, 1];
  if (swapped) {
    word = [0, 1];
  }
  return api.deligneLusztigExpression(api.rootdatum('so', 7), word, {
    kind: 'odd-orthogonal',
    stratum: 'regular-cycles',
    minusOne: 'absent',
    cycles: [
      { length: 1, sign: 1, element: api.symbolicElement('a', { fieldDegree: 1 }) },
      {
        length: 2,
        sign: -1,
        element: api.symbolicElement('b', {
          fieldDegree: 4,
          norm: api.symbolicConstant(1),
          normToDegree: 2,
        }),
      },
    ],
  });
}

/** Signed first returns give q-1 and q²+1, with all eight independent reciprocal/Frobenius phases. */
export function verifyOddSOCharacterParameters(api: OddSOCharacterAPI, swapped: boolean): void {
  const formula = oddSOCharacterFormula(api, swapped);
  const expected = [
    [-1n, 1n],
    [1n, 0n, 1n],
  ];
  if (swapped) {
    expected.reverse();
  }
  const parameters = api.cyclicTorusCharacterParameters(formula, ['r', 's']);
  assertCyclicCharacterParameters(parameters, expected);
  assert.deepEqual(
    parameters.map((p) => p.name),
    ['r', 's'],
  );
  assert.equal('fieldSize' in formula, false);
  const a: EigenvalueExpression = { kind: 'eigenvalue', name: 'a', degree: 1 };
  const b: EigenvalueExpression = { kind: 'eigenvalue', name: 'b', degree: 4 };
  const inverse = (value: EigenvalueExpression): EigenvalueExpression => ({
    kind: 'power',
    value,
    exponent: -1,
  });
  const phases = [
    b,
    inverse(b),
    { kind: 'frobenius' as const, value: b, power: 1 },
    inverse({ kind: 'frobenius', value: b, power: 1 }),
  ];
  let points = [a, inverse(a)].flatMap((x) => phases.map((y) => [x, y]));
  if (swapped) {
    points = phases.flatMap((y) => [a, inverse(a)].map((x) => [y, x]));
  }
  assert.deepEqual(
    formula.terms.map((t) => t.theta.argument),
    points,
  );
  assert(formula.terms.every((t) => t.coefficient.equals(1)));
  const presentation = api.torusCharacterPresentation(formula);
  assert.equal(presentation.generators.length, 3);
  assert.equal(presentation.similitudeCoordinate, undefined);
  assert.equal(presentation.argumentWeights.length, 2);
}

/** Regular SO7 values and both character periods agree with the exact eight-term orbit sum. */
export function verifyOddSOCharacterSpecialization(api: OddSOCharacterAPI, swapped: boolean): void {
  const formula = oddSOCharacterFormula(api, swapped);
  const parameters = api.cyclicTorusCharacterParameters(formula);
  let character = [2n, 1n];
  if (swapped) {
    character = [1n, 2n];
  }
  const i = api.CyclotomicNumber.rootOfUnity(4);
  const z = api.CyclotomicNumber.rootOfUnity(26);
  const expected = i
    .pow(2)
    .add(i.pow(-2))
    .mul(z.add(z.pow(-1)).add(z.pow(5)).add(z.pow(-5)));
  assert(!expected.isZero);
  const options = {
    fieldSize: 5,
    eigenvalues: { a: new api.Rational(1, 4), b: new api.Rational(1, 26) },
  };
  assert(formula.specialize({ ...options, character }).value.equals(expected));
  const shifted = character.map(
    (exponent, index) => exponent + parameters[index].modulus.evaluate(5).toBigInt(),
  );
  assert(formula.specialize({ ...options, character: shifted }).value.equals(expected));
}

/** Identity on SO3 and regular unipotence in U2 give q+1 at each of four norm-pair points. */
export function oddSOMixedCharacterFormula(api: OddSOCharacterAPI): OddOrthogonalJordanExpression {
  return api
    .oddOrthogonalClassTypes(api.rootdatum('so', 7), { scope: 'all' })
    .expression([1, 0, 1, 2, 1, 0, 1, 2], {
      primary: [{ degree: 1, sign: -1, partition: [2] }],
      plusOne: { rank: 1, unipotentLabel: '11' },
    });
}

/** Keep the Jordan label, four distinct typed arguments and three independent character residues. */
export function verifyOddSOMixedCharacters(api: OddSOCharacterAPI): void {
  const formula = oddSOMixedCharacterFormula(api);
  const parameters = api.cyclicTorusCharacterParameters(formula, ['r', 's', 't']);
  assertCyclicCharacterParameters(parameters, [
    [-1n, 1n],
    [1n, 1n],
    [1n, 1n],
  ]);
  assert.deepEqual(formula.classInfo.profile.primary[0].partition, [2]);
  assert.equal(formula.classInfo.plusOne.unipotentLabel, '11');
  const x: EigenvalueExpression = { kind: 'eigenvalue', name: 'x1', degree: 2 };
  const inverse: EigenvalueExpression = { kind: 'power', value: x, exponent: -1 };
  assert.deepEqual(
    formula.terms.map((term) => term.theta.argument),
    [x, inverse].flatMap((a) => [x, inverse].map((b) => [{ kind: 'constant', value: 1 }, a, b])),
  );
  for (const term of formula.terms) {
    assert.equal(term.coefficient.valuation, 0);
    assert.deepEqual(term.coefficient.coefficients, [1n, 1n]);
  }
  const options = {
    fieldSize: 5,
    eigenvalues: { x1: new api.Rational(1, 6) },
    character: [0n, 1n, 0n],
  };
  assert(formula.specialize(options).value.equals(12));
  assert(formula.specialize({ ...options, character: [0n, 7n, 0n] }).value.equals(12));
}

/** Higher-rank positive and negative two-cycles share the same certified signed-return algorithm. */
export function oddSOHigherCharacterFormula(
  api: OddSOCharacterAPI,
): ConstrainedDeligneLusztigExpression<OddOrthogonalRegularCycleParameter> {
  return api.deligneLusztigExpression(api.rootdatum('so', 9), [1, 2, 1, 0, 1, 2, 3], {
    kind: 'odd-orthogonal',
    stratum: 'regular-cycles',
    minusOne: 'absent',
    cycles: [
      { length: 2, sign: 1, element: api.symbolicElement('a', { fieldDegree: 2 }) },
      {
        length: 2,
        sign: -1,
        element: api.symbolicElement('b', {
          fieldDegree: 4,
          norm: api.symbolicConstant(1),
          normToDegree: 2,
        }),
      },
    ],
  });
}

/** SO9 independently distinguishes q²-1 from q²+1 and retains all sixteen formal points. */
export function verifyOddSOHigherCharacters(api: OddSOCharacterAPI): void {
  const formula = oddSOHigherCharacterFormula(api);
  assertCyclicCharacterParameters(api.cyclicTorusCharacterParameters(formula), [
    [-1n, 0n, 1n],
    [1n, 0n, 1n],
  ]);
  const a: EigenvalueExpression = { kind: 'eigenvalue', name: 'a', degree: 2 };
  const b: EigenvalueExpression = { kind: 'eigenvalue', name: 'b', degree: 4 };
  const phases = (value: EigenvalueExpression): readonly EigenvalueExpression[] => [
    value,
    { kind: 'power', value, exponent: -1 },
    { kind: 'frobenius', value, power: 1 },
    { kind: 'power', value: { kind: 'frobenius', value, power: 1 }, exponent: -1 },
  ];
  assert.deepEqual(
    formula.terms.map((term) => term.theta.argument),
    phases(a).flatMap((x) => phases(b).map((y) => [x, y])),
  );
  assert(formula.terms.every((term) => term.coefficient.equals(1)));
  assert.equal(api.torusCharacterPresentation(formula).specialize(3).order, 80n);
}
