import assert from 'node:assert/strict';
import type { CyclicTorusCharacterParameter, EigenvalueExpression } from '../../src/index.js';

type PublicAPI = Pick<
  typeof import('../../src/index.js'),
  | 'rootdatum'
  | 'subspets'
  | 'deligneLusztigExpression'
  | 'cyclicTorusCharacterParameters'
  | 'LaurentPolynomial'
  | 'Rational'
  | 'CyclotomicNumber'
>;

/** Select a full cyclic GL torus and a formal residue parameter before choosing q. */
export function verifyTorusCharacterSelection(api: PublicAPI, degree: number): void {
  const dimension = 3 * degree;
  const group = api.rootdatum('gl', dimension);
  const word = Array.from({ length: dimension - 1 }, (_, i) => i);
  const torus = api.subspets(group, [], word);
  const formula = api.deligneLusztigExpression(group, torus.twistWord, [
    { eigenvalue: 'a', degree, partition: [2, 1] },
  ]);
  const character: readonly CyclicTorusCharacterParameter[] = api.cyclicTorusCharacterParameters(
    formula,
    ['r'],
  );

  assert.equal(torus.parent.W, group);
  assert.equal(torus.W.rank, dimension);
  assert.deepEqual(torus.generatingRoots, []);
  assert.equal(formula.torus.parent.W, group);
  assert.deepEqual(formula.torus.inputF, torus.inputF);
  assert.deepEqual(formula.torusDegrees, [dimension]);
  assert.equal('fieldSize' in formula, false);
  assert.equal(character.length, 1);
  assert.equal(character[0].name, 'r');
  assert.equal(character[0].coordinate, 0);
  assert.equal(character[0].modulus.valuation, 0);
  assert.equal(character[0].modulus.degree, dimension);
  assert.deepEqual(
    character[0].modulus.coefficients,
    Array.from({ length: dimension + 1 }, (_, i) => {
      if (i === 0) {
        return -1n;
      }
      if (i === dimension) {
        return 1n;
      }
      return 0n;
    }),
  );
  assert(Object.isFrozen(character) && Object.isFrozen(character[0]));

  // The Coxeter Green value on (2,1) in GL3(q^degree) is 1-q^degree.
  assert.equal(formula.terms.length, degree);
  const eigenvalue: EigenvalueExpression = { kind: 'eigenvalue', name: 'a', degree };
  const expectedArguments = Array.from({ length: degree }, (_, power): EigenvalueExpression => {
    if (power === 0) {
      return eigenvalue;
    }
    return { kind: 'frobenius', value: eigenvalue, power };
  });
  assert.deepEqual(
    formula.terms.map((term) => term.theta.argument),
    expectedArguments.map((a) => [a]),
  );
  for (const term of formula.terms) {
    assert.equal(term.theta.kind, 'theta');
    assert.equal(term.coefficient.valuation, 0);
    assert.equal(term.coefficient.degree, degree);
    for (let exponent = 0; exponent <= degree; exponent++) {
      let expected = 0n;
      if (exponent === 0) {
        expected = 1n;
      } else if (exponent === degree) {
        expected = -1n;
      }
      assert.equal(term.coefficient.coefficient(exponent), expected);
    }
  }
  const norm: EigenvalueExpression = {
    kind: 'norm',
    value: eigenvalue,
    fromDegree: degree,
    toDegree: 1,
  };
  assert.deepEqual(formula.determinant, { kind: 'product', factors: [norm, norm, norm] });
}

/** Every ordered torus coordinate has its own formal character residue and exact modulus. */
export function verifyTorusCharacterCoordinates(api: PublicAPI): void {
  const formula = api.deligneLusztigExpression(
    api.rootdatum('gl', 3),
    [0],
    [
      { eigenvalue: 'a', degree: 1, partition: [2] },
      { eigenvalue: 'b', degree: 1, partition: [1] },
    ],
  );
  assert.deepEqual(formula.torusDegrees, [2, 1]);
  assert.equal(formula.terms.length, 1);
  assert.deepEqual(formula.terms[0].theta.argument, [
    { kind: 'eigenvalue', name: 'a', degree: 1 },
    { kind: 'eigenvalue', name: 'b', degree: 1 },
  ]);
  const names = ['r', 's'];
  const selected = api.cyclicTorusCharacterParameters(formula, names);
  names[0] = 'changed';
  assert.deepEqual(
    selected.map(({ name, coordinate }) => [name, coordinate]),
    [
      ['r', 0],
      ['s', 1],
    ],
  );
  assert.deepEqual(
    selected.map(({ modulus }) => modulus.coefficients),
    [
      [-1n, 0n, 1n],
      [-1n, 1n],
    ],
  );
  assert.deepEqual(
    api.cyclicTorusCharacterParameters(formula).map(({ name }) => name),
    ['k1', 'k2'],
  );
  assert.throws(() => api.cyclicTorusCharacterParameters(formula, ['r']), /one name/);
  assert.throws(() => api.cyclicTorusCharacterParameters(formula, ['r', 'r']), /distinct/);
  assert.throws(
    () => api.cyclicTorusCharacterParameters(formula, ['r', 'not a name']),
    /identifier/,
  );
}

/** Later residue specialization agrees with the existing exact evaluator and its period. */
export function verifyTorusCharacterSpecialization(api: PublicAPI): void {
  const formula = api.deligneLusztigExpression(
    api.rootdatum('gl', 6),
    [0, 1, 2, 3, 4],
    [{ eigenvalue: 'a', degree: 2, partition: [2, 1] }],
  );
  const [parameter] = api.cyclicTorusCharacterParameters(formula, ['r']);
  const options = { fieldSize: 3, eigenvalues: { a: new api.Rational(1, 8) } };
  const root = api.CyclotomicNumber.rootOfUnity(8);
  const expected = root.add(root.pow(3)).mul(-8);
  assert(formula.specialize({ ...options, character: [1] }).value.equals(expected));
  const period = parameter.modulus.evaluate(3).toBigInt();
  assert.equal(period, 728n);
  assert(formula.specialize({ ...options, character: [1n + period] }).value.equals(expected));
}
