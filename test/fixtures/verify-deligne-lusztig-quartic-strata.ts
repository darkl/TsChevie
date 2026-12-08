import assert from 'node:assert/strict';
import type {
  ConstrainedDeligneLusztigExpression,
  EigenvalueExpression,
  SymbolicElement,
  SymbolicUnipotentClass,
} from '../../src/index.js';
import { quarticStratumCases, type QuarticStratumCase } from './deligne-lusztig-quartic-strata.ts';
import { scalarSymbolicCases, type ScalarSymbolicCase } from './verify-deligne-lusztig-scalar.ts';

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

interface QuarticParameterBase {
  readonly kind: 'symplectic';
  readonly stratum: 'quartic';
  readonly element: SymbolicElement;
  readonly multiplier: SymbolicElement;
}

type QuarticStratumParameter = QuarticParameterBase &
  (
    | { readonly relation: 'scalar'; readonly unipotentClass?: SymbolicUnipotentClass }
    | { readonly relation: 'square-multiplier'; readonly unipotent: 'identity' | 'regular' }
  );

/** Keep the original containing field and explicit intermediate norm on shorter orbits too. */
export function quarticStratumParameter(
  api: PublicAPI,
  c: QuarticStratumCase,
  selected?: ScalarSymbolicCase,
): QuarticStratumParameter {
  let multiplier = api.symbolicConstant(1);
  if (c.form === 'csp') {
    multiplier = api.symbolicElement('mu', { fieldDegree: 1 });
  }
  const common: QuarticParameterBase = {
    kind: 'symplectic',
    stratum: 'quartic',
    multiplier,
    element: api.symbolicElement('a', { fieldDegree: 4, norm: multiplier, normToDegree: 2 }),
  };
  if (c.relation === 'square-multiplier') {
    return { ...common, relation: c.relation, unipotent: c.unipotent };
  }
  if (selected !== undefined) {
    return { ...common, relation: 'scalar', unipotentClass: selected };
  }
  return { ...common, relation: 'scalar' };
}

/** Compare complete formal terms, exact coefficients, class guards and the retained 4-to-2 norm. */
export function verifyQuarticStratumCase(
  api: PublicAPI,
  c: QuarticStratumCase,
  selected?: ScalarSymbolicCase,
): ConstrainedDeligneLusztigExpression {
  const parameter = quarticStratumParameter(api, c, selected);
  const expression = api.deligneLusztigExpression(api.rootdatum(c.form, 4), c.word, parameter);
  const expectedCoefficient = selected?.coefficient ?? c.coefficient;
  const order = (term: { readonly argument: readonly EigenvalueExpression[] }): string =>
    JSON.stringify(term.argument);
  assert.deepEqual(
    expression.terms
      .map((term) => ({
        coefficient: api.CyclotomicHalfPolynomial.of(term.coefficient).toCanonical(1),
        argument: term.theta.argument,
      }))
      .sort((a, b) => order(a).localeCompare(order(b))),
    c.arguments
      .map((argument) => ({ coefficient: expectedCoefficient, argument }))
      .sort((a, b) => order(a).localeCompare(order(b))),
  );
  const conditions = [...c.conditions];
  if (selected !== undefined) {
    if (selected.characteristic === 0) {
      conditions.push({ kind: 'characteristic-not', prime: 2 });
    } else {
      conditions.push({ kind: 'characteristic-is', prime: 2 });
    }
  }
  assert.deepEqual(expression.conditions, conditions);
  assert.equal(expression.elements[0].field.degree, 4);
  assert.deepEqual(expression.elements[0].constraints, parameter.element.constraints);
  assert.deepEqual(expression.elements[0].constraints, [
    {
      kind: 'norm',
      fromDegree: 4,
      toDegree: 2,
      value: parameter.element.expression,
      equals: parameter.multiplier.expression,
    },
  ]);
  assert(Object.isFrozen(expression) && Object.isFrozen(expression.parameter));
  assert.equal('fieldSize' in expression, false);
  return expression;
}

/** Later exact phases check each distinct theta value and every regular rational label. */
export function verifyQuarticStratumSpecialization(
  api: PublicAPI,
  c: QuarticStratumCase,
  q: number,
  selected?: ScalarSymbolicCase,
): number {
  const expression = verifyQuarticStratumCase(api, c, selected);
  let a = new api.Rational(0);
  let mu = new api.Rational(0);
  if (q % 2 !== 0) {
    a = new api.Rational(1, 2);
  }
  if (c.form === 'csp') {
    a = new api.Rational(1, q - 1);
    mu = a.mul(2);
  }
  if (c.relation === 'square-multiplier') {
    a = new api.Rational(1, 2 * (q - 1));
    mu = a.mul(2);
  }
  let coordinates = [a, a.mul(q)];
  if (c.form === 'csp') {
    coordinates = [mu, mu.sub(a), mu.sub(a.mul(q))];
  }
  const splitting = api.rationalSemisimpleClasses(
    expression.group,
    api.ss(expression.group, coordinates),
    q,
  );
  const mixed = api.mixedClasses(splitting);
  let labels = [selected?.label ?? '1111'];
  if (c.relation === 'square-multiplier') {
    labels = ['11,11'];
    if (c.unipotent === 'regular') {
      labels = ['2,2(11)', '2,2(2)'];
    }
  }
  const classes = mixed.classes.filter((cl) => labels.includes(cl.representative.name));
  assert.deepEqual(
    classes.map((cl) => cl.representative.name),
    labels,
  );
  const length = expression.coordinateWeights.length;
  const candidates = [
    Array<bigint>(length).fill(0n),
    ...Array.from({ length }, (_, i) => Array.from({ length }, (_, j) => BigInt(Number(i === j)))),
    Array.from({ length }, (_, i) => BigInt(i + 1)),
    Array.from({ length }, (_, i) => 2n * BigInt(i + 1)),
  ];
  const characters = new Map(candidates.map((character) => [character.join(','), character]));
  let checks = 0;
  for (const character of characters.values()) {
    const ambient = Array<bigint>(expression.group.rank).fill(0n);
    for (const [i, row] of expression.coordinateWeights.entries()) {
      for (const [j, value] of row.entries()) {
        ambient[j] += character[i] * BigInt(value);
      }
    }
    const specialized = expression.specialize({ fieldSize: q, eigenvalues: { a, mu }, character });
    for (const cl of classes) {
      const reference = api.deligneLusztigMixedValue(mixed, expression.torus, cl, {
        character: ambient,
      });
      assert(
        specialized.value.equals(reference.value),
        `${c.name} q=${q} ${cl.representative.name}`,
      );
      const conductor = 2 * (q - 1);
      const actual = specialized.terms
        .map((term) =>
          JSON.stringify({
            coefficient: String(term.coefficient),
            theta: term.theta.toCanonical(conductor),
          }),
        )
        .sort();
      const expected = reference.terms
        .map((term) =>
          JSON.stringify({
            coefficient: String(term.greenValue.toBigInt()),
            theta: term.theta.toCanonical(conductor),
          }),
        )
        .sort();
      assert.deepEqual(actual, expected);
      checks++;
    }
  }
  return checks;
}

/** Full shorter-orbit formulas and every recorded scalar column through an installed public API. */
export function verifyQuarticStratumFixtures(api: PublicAPI): {
  formulas: number;
  specializations: number;
} {
  let formulas = 0;
  let specializations = 0;
  for (const c of quarticStratumCases) {
    verifyQuarticStratumCase(api, c);
    formulas++;
    let fields = [2, 3, 4, 5];
    if (c.relation === 'square-multiplier') {
      fields = [3, 5, 9];
    }
    for (const q of fields) {
      specializations += verifyQuarticStratumSpecialization(api, c, q);
    }
    if (c.relation === 'scalar') {
      for (const selected of scalarSymbolicCases('quartic').filter(
        (item) => item.form === c.form,
      )) {
        verifyQuarticStratumCase(api, c, selected);
        formulas++;
        let fields = [3, 5];
        if (selected.characteristic === 2) {
          fields = [2, 4];
        }
        for (const q of fields) {
          specializations += verifyQuarticStratumSpecialization(api, c, q, selected);
        }
      }
    }
  }
  return { formulas, specializations };
}
