import assert from 'node:assert/strict';
import type { CyclicTorusCharacterParameter, EigenvalueExpression } from '../../src/index.js';

type PublicAPI = Pick<
  typeof import('../../src/index.js'),
  | 'rootdatum'
  | 'deligneLusztigExpression'
  | 'symbolicElement'
  | 'symbolicConstant'
  | 'cyclicTorusCharacterParameters'
  | 'CyclotomicNumber'
  | 'Rational'
>;

function inverse(value: EigenvalueExpression): EigenvalueExpression {
  return { kind: 'power', exponent: -1, value };
}

function assertParameters(
  parameters: readonly CyclicTorusCharacterParameter[],
  coefficients: readonly (readonly bigint[])[],
): void {
  assert.equal(parameters.length, coefficients.length);
  assert(Object.isFrozen(parameters));
  for (const [coordinate, parameter] of parameters.entries()) {
    assert(Object.isFrozen(parameter));
    assert.equal(parameter.coordinate, coordinate);
    assert.equal(parameter.modulus.valuation, 0);
    assert.deepEqual(parameter.modulus.coefficients, coefficients[coordinate]);
  }
}

function mixedFormula(api: PublicAPI, swapped: boolean) {
  let word = [2, 1, 0, 1];
  if (swapped) {
    word = [0, 1];
  }
  return api.deligneLusztigExpression(api.rootdatum('sp', 6), word, {
    kind: 'symplectic',
    stratum: 'regular-cycles',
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

/** Independent reciprocal and ordinary Frobenius phases in the marked (+1,−2) chart. */
export function verifyMixedSymplecticCharacterParameters(api: PublicAPI, swapped: boolean): void {
  const formula = mixedFormula(api, swapped);
  let coefficients = [
    [-1n, 1n],
    [1n, 0n, 1n],
  ];
  let negativeCoordinate = 1;
  if (swapped) {
    coefficients = [
      [1n, 0n, 1n],
      [-1n, 1n],
    ];
    negativeCoordinate = 0;
  }
  const parameters = api.cyclicTorusCharacterParameters(formula, ['r', 's']);
  assertParameters(parameters, coefficients);
  assert.deepEqual(
    parameters.map(({ name }) => name),
    ['r', 's'],
  );
  assert.equal('fieldSize' in formula, false);

  const a: EigenvalueExpression = { kind: 'eigenvalue', name: 'a', degree: 1 };
  const b: EigenvalueExpression = { kind: 'eigenvalue', name: 'b', degree: 4 };
  const qb: EigenvalueExpression = { kind: 'frobenius', power: 1, value: b };
  const positivePhases = [a, inverse(a)];
  const negativePhases = [b, inverse(b), qb, inverse(qb)];
  let expected = positivePhases.flatMap((x) => negativePhases.map((y) => [x, y]));
  if (swapped) {
    expected = negativePhases.flatMap((y) => positivePhases.map((x) => [y, x]));
  }
  assert.deepEqual(
    formula.terms.map((term) => term.theta.argument),
    expected,
  );
  for (const term of formula.terms) {
    assert.equal(term.coefficient.valuation, 0);
    assert.deepEqual(term.coefficient.coefficients, [1n]);
  }
  const coordinate = formula.coordinates[negativeCoordinate];
  assert.equal(coordinate.field.degree, 4);
  assert.deepEqual(coordinate.constraints, [
    {
      kind: 'norm',
      fromDegree: 4,
      toDegree: 2,
      value: coordinate.expression,
      equals: { kind: 'constant', value: 1 },
    },
  ]);
}

/** Equal cycle lengths can have opposite signed returns; their residue moduli stay distinct. */
export function verifySymplecticCharacterBoundaries(api: PublicAPI): void {
  const formula = api.deligneLusztigExpression(api.rootdatum('sp', 8), [1, 2, 1, 0, 1, 2, 3], {
    kind: 'symplectic',
    stratum: 'regular-cycles',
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
  assertParameters(api.cyclicTorusCharacterParameters(formula), [
    [-1n, 0n, 1n],
    [1n, 0n, 1n],
  ]);
  const a: EigenvalueExpression = { kind: 'eigenvalue', name: 'a', degree: 2 };
  const qa: EigenvalueExpression = { kind: 'frobenius', value: a, power: 1 };
  const b: EigenvalueExpression = { kind: 'eigenvalue', name: 'b', degree: 4 };
  const qb: EigenvalueExpression = { kind: 'frobenius', value: b, power: 1 };
  assert.deepEqual(
    formula.terms.map((term) => term.theta.argument),
    [a, inverse(a), qa, inverse(qa)].flatMap((x) =>
      [b, inverse(b), qb, inverse(qb)].map((y) => [x, y]),
    ),
  );

  for (const sign of [1, -1] as const) {
    let word: number[] = [];
    let element = api.symbolicElement('a', { fieldDegree: 1 });
    if (sign === -1) {
      word = [0];
      element = api.symbolicElement('a', { fieldDegree: 2, norm: api.symbolicConstant(1) });
    }
    const line = api.deligneLusztigExpression(api.rootdatum('sp', 2), word, {
      kind: 'symplectic',
      stratum: 'regular-cycles',
      cycles: [{ length: 1, sign, element }],
    });
    assertParameters(api.cyclicTorusCharacterParameters(line), [[-BigInt(sign), 1n]]);
  }
}

/** Nonzero exact specialization checks both cyclic periods after the q-free assertions. */
export function verifySymplecticCharacterSpecialization(api: PublicAPI, swapped: boolean): void {
  const formula = mixedFormula(api, swapped);
  const parameters = api.cyclicTorusCharacterParameters(formula);
  let character = [2n, 1n];
  if (swapped) {
    character = [1n, 2n];
  }
  const root4 = api.CyclotomicNumber.rootOfUnity(4);
  const root26 = api.CyclotomicNumber.rootOfUnity(26);
  const expected = root4
    .pow(2)
    .add(root4.pow(-2))
    .mul(root26.add(root26.pow(-1)).add(root26.pow(5)).add(root26.pow(-5)));
  assert(!expected.isZero);
  const options = {
    fieldSize: 5,
    eigenvalues: { a: new api.Rational(1, 4), b: new api.Rational(1, 26) },
  };
  assert(formula.specialize({ ...options, character }).value.equals(expected));
  character = character.map(
    (exponent, i) => exponent + parameters[i].modulus.evaluate(5).toBigInt(),
  );
  assert(formula.specialize({ ...options, character }).value.equals(expected));
}

/** Fixing the multiplier value does not decouple a GSp character lattice. */
export function verifySymplecticCharacterScope(api: PublicAPI): void {
  const parameter = mixedFormula(api, false).parameter;
  assert.equal(parameter.stratum, 'regular-cycles');
  if (parameter.stratum !== 'regular-cycles') {
    throw new Error('The coupling control requires regular signed cycles');
  }
  const coupled = api.deligneLusztigExpression(api.rootdatum('csp', 6), [2, 1, 0, 1], {
    ...parameter,
    multiplier: api.symbolicConstant(1),
  });
  assert.throws(() => api.cyclicTorusCharacterParameters(coupled), {
    name: 'RangeError',
    message: /similitude|coupled/i,
  });
}
