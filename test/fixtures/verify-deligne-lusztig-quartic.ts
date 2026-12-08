import assert from 'node:assert/strict';
import type {
  ConstrainedDeligneLusztigExpression,
  EigenvalueExpression,
  SymbolicElement,
} from '../../src/index.js';
import { quarticSymbolicCases, type QuarticSymbolicCase } from './deligne-lusztig-quartic.ts';

type PublicAPI = Pick<
  typeof import('../../src/index.js'),
  | 'rootdatum'
  | 'symbolicElement'
  | 'symbolicConstant'
  | 'deligneLusztigExpression'
  | 'CyclotomicHalfPolynomial'
  | 'Rational'
  | 'ss'
  | 'rationalSemisimpleClasses'
  | 'mixedClasses'
  | 'deligneLusztigMixedValue'
>;

interface QuarticParameter {
  readonly kind: 'symplectic';
  readonly stratum: 'quartic';
  readonly element: SymbolicElement;
  readonly multiplier: SymbolicElement;
}

/** Construct a variable with an explicit intermediate norm; raw records test the shared representation too. */
export function quarticSymbolicParameter(
  api: PublicAPI,
  c: QuarticSymbolicCase,
  raw: boolean = false,
): QuarticParameter {
  let mu = api.symbolicConstant(1);
  if (c.form === 'csp') {
    mu = api.symbolicElement('mu', { fieldDegree: 1 });
  }
  let a: SymbolicElement;
  if (raw) {
    const free = api.symbolicElement('a', { fieldDegree: 4 });
    a = {
      ...free,
      variables: [...mu.variables, ...free.variables],
      constraints: [
        { kind: 'norm', value: free.expression, fromDegree: 4, toDegree: 2, equals: mu.expression },
      ],
    };
  } else {
    const options = { fieldDegree: 4, norm: mu, normToDegree: 2 };
    a = api.symbolicElement('a', options);
  }
  return { kind: 'symplectic', stratum: 'quartic', element: a, multiplier: mu };
}

/** Compare all exact formal terms, the intermediate norm and every class condition before specialization. */
export function verifyQuarticSymbolicCase(
  api: PublicAPI,
  c: QuarticSymbolicCase,
  raw: boolean = false,
): ConstrainedDeligneLusztigExpression {
  const parameter = quarticSymbolicParameter(api, c, raw);
  const expression = api.deligneLusztigExpression(api.rootdatum(c.form, 4), c.word, parameter);
  assert.equal(expression.terms.length, 4);
  const terms = expression.terms.map((term) => ({
    coefficient: api.CyclotomicHalfPolynomial.of(term.coefficient).toCanonical(1),
    argument: term.theta.argument,
  }));
  const expected = c.arguments.map((argument) => ({ coefficient: [[0, ['1']]], argument }));
  const order = (term: { readonly argument: readonly EigenvalueExpression[] }): string =>
    JSON.stringify(term.argument);
  assert.deepEqual(
    terms.sort((a, b) => order(a).localeCompare(order(b))),
    expected.sort((a, b) => order(a).localeCompare(order(b))),
  );
  assert.deepEqual(expression.conditions, c.conditions);
  assert.deepEqual(expression.elements[0].constraints, [
    {
      kind: 'norm',
      value: parameter.element.expression,
      fromDegree: 4,
      toDegree: 2,
      equals: parameter.multiplier.expression,
    },
  ]);
  assert.equal(expression.coordinates[0].field.degree, 4);
  const constraint = expression.coordinates[0].constraints.find((item) => item.kind === 'norm');
  assert(constraint !== undefined && constraint.kind === 'norm');
  assert.equal(constraint.fromDegree, 4);
  assert.equal(constraint.toDegree, 2);
  assert.equal('fieldSize' in expression, false);
  assert(Object.isFrozen(expression) && Object.isFrozen(expression.conditions));
  return expression;
}

/** Check exact later phases against individual torus matches in the independent mixed evaluator. */
export function verifyQuarticSpecialization(
  api: PublicAPI,
  c: QuarticSymbolicCase,
  q: number,
): number {
  const expression = verifyQuarticSymbolicCase(api, c);
  let order = q * q + 1;
  let mu = new api.Rational(0);
  if (c.form === 'csp') {
    order *= q - 1;
    mu = new api.Rational(1, q - 1);
  }
  const a = new api.Rational(1, order);
  let coordinates = [a, a.mul(q)];
  if (c.form === 'csp') {
    coordinates = [mu, mu.sub(a), mu.sub(a.mul(q))];
  }
  const splitting = api.rationalSemisimpleClasses(
    expression.group,
    api.ss(expression.group, coordinates),
    q,
  );
  assert.equal(splitting.centralizer.componentGroupOrder, 1n);
  const mixed = api.mixedClasses(splitting);
  assert.equal(mixed.connectedCentralizer.W.N, 0);
  assert.deepEqual(
    mixed.classes.map((cl) => cl.representative.name),
    ['1'],
  );
  const length = expression.coordinateWeights.length;
  const candidates = [
    Array<bigint>(length).fill(0n),
    ...Array.from({ length }, (_, i) => Array.from({ length }, (_, j) => BigInt(Number(i === j)))),
    Array.from({ length }, (_, i) => BigInt(i + 1)),
    Array.from({ length }, (_, i) => 2n * BigInt(i + 1)),
  ];
  const characters = new Map(candidates.map((character) => [character.join(','), character]));
  for (const character of characters.values()) {
    const ambient = Array<bigint>(expression.group.rank).fill(0n);
    for (const [i, row] of expression.coordinateWeights.entries()) {
      for (const [j, value] of row.entries()) {
        ambient[j] += character[i] * BigInt(value);
      }
    }
    const specialized = expression.specialize({ fieldSize: q, eigenvalues: { a, mu }, character });
    const reference = api.deligneLusztigMixedValue(mixed, expression.torus, mixed.classes[0], {
      character: ambient,
    });
    assert.equal(reference.terms.length, 4);
    assert(reference.terms.every((term) => term.greenValue.toBigInt() === 1n));
    assert(
      specialized.value.equals(reference.value),
      `${c.form} q=${q} word=${c.word} theta=${character}`,
    );
    const observed = specialized.terms
      .map((term) =>
        JSON.stringify({
          coefficient: String(term.coefficient),
          theta: term.theta.toCanonical(order),
        }),
      )
      .sort();
    const expected = reference.terms
      .map((term) =>
        JSON.stringify({
          coefficient: String(term.greenValue.toBigInt()),
          theta: term.theta.toCanonical(order),
        }),
      )
      .sort();
    assert.deepEqual(observed, expected);
  }
  return characters.size;
}

/** Verify complete formal formulas before later exact comparisons through a public package import. */
export function verifyQuarticSymbolicFixtures(api: PublicAPI): {
  formulas: number;
  specializations: number;
} {
  let specializations = 0;
  for (const c of quarticSymbolicCases) {
    verifyQuarticSymbolicCase(api, c);
    verifyQuarticSymbolicCase(api, c, true);
    for (const q of [2, 3, 4, 5]) {
      specializations += verifyQuarticSpecialization(api, c, q);
    }
  }
  return { formulas: quarticSymbolicCases.length, specializations };
}
