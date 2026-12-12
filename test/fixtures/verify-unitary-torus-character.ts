import assert from 'node:assert/strict';
import type { CyclicTorusCharacterParameter, EigenvalueExpression } from '../../src/index.js';

type PublicAPI = Pick<
  typeof import('../../src/index.js'),
  | 'rootdatum'
  | 'unitaryClassTypes'
  | 'specialUnitaryClassTypes'
  | 'cyclicTorusCharacterParameters'
  | 'CyclotomicNumber'
  | 'Rational'
>;

function inverseFrobenius(value: EigenvalueExpression): EigenvalueExpression {
  return { kind: 'power', exponent: -1, value: { kind: 'frobenius', power: 1, value } };
}

function assertParameters(
  parameters: readonly CyclicTorusCharacterParameter[],
  coefficients: readonly (readonly bigint[])[],
): void {
  assert.equal(parameters.length, coefficients.length);
  for (const [coordinate, parameter] of parameters.entries()) {
    assert.equal(parameter.coordinate, coordinate);
    assert.equal(parameter.modulus.valuation, 0);
    assert.deepEqual(parameter.modulus.coefficients, coefficients[coordinate]);
  }
}

/** The (2,3) and (3,2) charts retain inverse-q orbits and the matching signed moduli. */
export function verifyMixedUnitaryCharacterParameters(api: PublicAPI, swapped: boolean): void {
  const catalog = api.unitaryClassTypes(api.rootdatum('u', 5));
  let word = [1];
  let coefficients = [
    [-1n, 0n, 1n],
    [1n, 0n, 0n, 1n],
  ];
  let oddCoordinate = 1;
  if (swapped) {
    word = [0, 1, 0];
    coefficients = [
      [1n, 0n, 0n, 1n],
      [-1n, 0n, 1n],
    ];
    oddCoordinate = 0;
  }
  const formula = catalog.expression(word, {
    primary: [
      { degree: 2, partition: [1] },
      { degree: 3, partition: [1] },
    ],
  });
  const parameters = api.cyclicTorusCharacterParameters(formula, ['r', 's']);
  assertParameters(parameters, coefficients);
  assert.deepEqual(
    parameters.map(({ name }) => name),
    ['r', 's'],
  );
  assert.equal('fieldSize' in formula, false);

  const x: EigenvalueExpression = { kind: 'eigenvalue', name: 'x1', degree: 2 };
  const y: EigenvalueExpression = { kind: 'eigenvalue', name: 'x2', degree: 6 };
  const linearPhases: readonly EigenvalueExpression[] = [x, inverseFrobenius(x)];
  const unitaryPhases: readonly EigenvalueExpression[] = [
    y,
    inverseFrobenius(y),
    { kind: 'frobenius', value: y, power: 2 },
  ];
  let expected = linearPhases.flatMap((a) => unitaryPhases.map((b) => [a, b]));
  if (swapped) {
    expected = unitaryPhases.flatMap((b) => linearPhases.map((a) => [b, a]));
  }
  assert.deepEqual(
    formula.terms.map((term) => term.theta.argument),
    expected,
  );
  for (const term of formula.terms) {
    assert.equal(term.coefficient.valuation, 0);
    assert.deepEqual(term.coefficient.coefficients, [1n]);
  }

  const coordinate = formula.coordinates[oddCoordinate];
  assert.equal(coordinate.field.degree, 6);
  assert.deepEqual(coordinate.constraints, [
    {
      kind: 'norm',
      fromDegree: 6,
      toDegree: 3,
      value: coordinate.expression,
      equals: { kind: 'constant', value: 1 },
    },
  ]);
}

/** Rank-one, even-cycle and higher-rank charts use the same character record. */
export function verifyUnitaryCharacterBoundaries(api: PublicAPI): void {
  const line = api.unitaryClassTypes(api.rootdatum('u', 1)).expression([], {
    primary: [{ degree: 1, partition: [1] }],
  });
  assertParameters(api.cyclicTorusCharacterParameters(line), [[1n, 1n]]);
  const even = api.unitaryClassTypes(api.rootdatum('u', 2)).expression([], {
    primary: [{ degree: 2, partition: [1] }],
  });
  assertParameters(api.cyclicTorusCharacterParameters(even), [[-1n, 0n, 1n]]);
  const higher = api.unitaryClassTypes(api.rootdatum('u', 8)).expression([0], {
    primary: [
      { degree: 1, partition: [1, 1, 1, 1] },
      { degree: 2, partition: [2] },
    ],
  });
  assertParameters(api.cyclicTorusCharacterParameters(higher, ['r', 's', 't']), [
    [-1n, 0n, 0n, 0n, 1n],
    [-1n, 0n, 1n],
    [-1n, 0n, 1n],
  ]);
  assert.equal(higher.terms.length, 6);
}

/** Exact specialization checks both cyclic periods and the inverse-q theta transport. */
export function verifyUnitaryCharacterSpecialization(api: PublicAPI, swapped: boolean): void {
  let word = [1];
  let character = [2n, 1n];
  if (swapped) {
    word = [0, 1, 0];
    character = [1n, 2n];
  }
  const formula = api.unitaryClassTypes(api.rootdatum('u', 5)).expression(word, {
    primary: [
      { degree: 2, partition: [1] },
      { degree: 3, partition: [1] },
    ],
  });
  const parameters = api.cyclicTorusCharacterParameters(formula);
  const root8 = api.CyclotomicNumber.rootOfUnity(8);
  const root28 = api.CyclotomicNumber.rootOfUnity(28);
  const expected = root8
    .pow(2)
    .add(root8.pow(-6))
    .mul(root28.add(root28.pow(-3)).add(root28.pow(9)));
  assert(!expected.isZero);
  const options = {
    fieldSize: 3,
    eigenvalues: { x1: new api.Rational(1, 8), x2: new api.Rational(1, 28) },
  };
  assert(formula.specialize({ ...options, character }).value.equals(expected));
  character = character.map(
    (exponent, i) => exponent + parameters[i].modulus.evaluate(3).toBigInt(),
  );
  assert(formula.specialize({ ...options, character }).value.equals(expected));
}

/** Coupled determinant-kernel charts retain their own character lattice presentation. */
export function verifyUnitaryCharacterScope(api: PublicAPI): void {
  const coupled = api.specialUnitaryClassTypes(api.rootdatum('su', 5)).expression([1], {
    primary: [
      { degree: 2, partition: [1] },
      { degree: 3, partition: [1] },
    ],
  });
  assert.throws(
    () => {
      // Exercise the JavaScript boundary without weakening the checked public signature.
      const result: unknown = Reflect.apply(api.cyclicTorusCharacterParameters, undefined, [
        coupled,
      ]);
      if (result !== undefined) {
        throw new Error('A coupled chart unexpectedly exposed independent character parameters');
      }
    },
    { name: 'RangeError', message: /determinant|coupled/i },
  );
}
