import assert from 'node:assert/strict';
import type {
  CanonicalCyclotomicTerm,
  ConstrainedDeligneLusztigExpression,
  SymbolicElement,
} from '../../src/index.js';
import { readFixture } from './FixtureIO.ts';
import { canonicalPolynomial } from './canonical.ts';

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

/** Rational labels and coefficients selected from the existing checked Julia Green fixtures. */
export interface ScalarSymbolicCase {
  readonly form: 'sp' | 'csp';
  readonly characteristic: 0 | 2;
  readonly label: string;
  readonly coefficient: readonly CanonicalCyclotomicTerm[];
}

interface ScalarParameter {
  readonly kind: 'symplectic';
  readonly stratum: 'quadratic';
  readonly relation: 'scalar';
  readonly element: SymbolicElement;
  readonly multiplier: SymbolicElement;
  readonly unipotentClass?: { readonly label: string; readonly characteristic: 0 | 2 };
}

type ScalarTorusChart = 'quadratic' | 'quartic';
const cases = new Map<ScalarTorusChart, readonly ScalarSymbolicCase[]>();

/**
 * Read a complete two-cycle row in both recorded characteristic branches.
 * The positive cycle has word [0,1,0], and the negative cycle has word [0,1].
 * Scalar multiplication changes theta, not the Green factor.
 * Existing source revision, integral frames and row/column conventions stay on the oracles.
 */
export function scalarSymbolicCases(
  chart: ScalarTorusChart = 'quadratic',
): readonly ScalarSymbolicCase[] {
  const previous = cases.get(chart);
  if (previous !== undefined) {
    return previous;
  }
  const odd = readFixture(
    'classical-sp.json',
    new URL('./oracles/classical-sp.json', import.meta.url),
  );
  const even = readFixture(
    'classical-characteristic-two.json',
    new URL('./oracles/classical-characteristic-two.json', import.meta.url),
  );
  const result: ScalarSymbolicCase[] = [];
  let rowParameter = '[[2],[]]';
  if (chart === 'quartic') {
    rowParameter = '[[],[2]]';
  }
  for (const c of [...odd.cases, ...even.cases]) {
    if (
      c.dimension !== 4 ||
      (c.family !== 'sp' && c.family !== 'csp') ||
      (c.characteristic !== 0 && c.characteristic !== 2)
    ) {
      continue;
    }
    let row: number;
    if ('rowBipartitions' in c) {
      row = c.rowBipartitions.findIndex((pair) => JSON.stringify(pair) === rowParameter);
    } else {
      row = c.rowParameters.findIndex((pair) => JSON.stringify(pair) === rowParameter);
    }
    assert(row >= 0);
    for (const [column, label] of c.columnNames.entries()) {
      const coefficient = canonicalPolynomial(c.green[row][column]).map(([exponent, a, b]) => {
        assert.equal(b, '0');
        return [exponent, [a]] as const;
      });
      result.push({ form: c.family, characteristic: c.characteristic, label, coefficient });
    }
  }
  const frozen = Object.freeze(result);
  cases.set(chart, frozen);
  return frozen;
}

/** Declare the scalar relation a^2=mu before any field size, eigenvalue or theta is selected. */
export function scalarSymbolicParameter(
  api: PublicAPI,
  form: 'sp' | 'csp',
  selected?: Pick<ScalarSymbolicCase, 'label' | 'characteristic'>,
): ScalarParameter {
  let multiplier = api.symbolicConstant(1);
  if (form === 'csp') {
    multiplier = api.symbolicElement('mu', { fieldDegree: 1 });
  }
  const common = {
    kind: 'symplectic' as const,
    stratum: 'quadratic' as const,
    relation: 'scalar' as const,
    element: api.symbolicElement('a', { fieldDegree: 1 }),
    multiplier,
  };
  if (selected !== undefined) {
    return { ...common, unipotentClass: selected };
  }
  return common;
}

/** Independent scalar-semisimple control: one theta term of signed degree 1-q^4. */
export function verifyScalarIdentity(
  api: PublicAPI,
  form: 'sp' | 'csp',
): ConstrainedDeligneLusztigExpression {
  const parameter = scalarSymbolicParameter(api, form);
  const expression = api.deligneLusztigExpression(api.rootdatum(form, 4), [0, 1, 0], parameter);
  assert.equal(expression.terms.length, 1);
  assert.deepEqual(
    api.CyclotomicHalfPolynomial.of(expression.terms[0].coefficient).toCanonical(1),
    [
      [0, ['1']],
      [8, ['-1']],
    ],
  );
  let argument = [parameter.element.expression];
  if (form === 'csp') {
    argument = [...argument, parameter.multiplier.expression];
  }
  assert.deepEqual(expression.terms[0].theta.argument, argument);
  assert.deepEqual(expression.conditions, [
    {
      kind: 'equal',
      left: { kind: 'power', value: parameter.element.expression, exponent: 2 },
      right: parameter.multiplier.expression,
    },
  ]);
  return expression;
}

/** Compare each exact scalar-times-unipotent coefficient and rational label to its stored Julia row. */
export function verifyScalarSymbolicCase(
  api: PublicAPI,
  c: ScalarSymbolicCase,
): ConstrainedDeligneLusztigExpression {
  const parameter = scalarSymbolicParameter(api, c.form, c);
  const expression = api.deligneLusztigExpression(api.rootdatum(c.form, 4), [0, 1, 0], parameter);
  assert.equal(expression.terms.length, 1);
  assert.deepEqual(
    api.CyclotomicHalfPolynomial.of(expression.terms[0].coefficient).toCanonical(1),
    c.coefficient,
    `${c.form} p=${c.characteristic} ${c.label}`,
  );
  let argument = [parameter.element.expression];
  if (c.form === 'csp') {
    argument = [...argument, parameter.multiplier.expression];
  }
  assert.deepEqual(expression.terms[0].theta.argument, argument);
  const conditions = expression.conditions;
  assert.deepEqual(conditions[0], {
    kind: 'equal',
    left: { kind: 'power', value: parameter.element.expression, exponent: 2 },
    right: parameter.multiplier.expression,
  });
  let characteristic = { kind: 'characteristic-not', prime: 2 };
  if (c.characteristic === 2) {
    characteristic = { kind: 'characteristic-is', prime: 2 };
  }
  assert.deepEqual(conditions.slice(1), [characteristic]);
  assert.equal('fieldSize' in expression, false);
  return expression;
}

/** Compare later exact scalar phases to every selected rational mixed-class label. */
export function verifyScalarSpecialization(
  api: PublicAPI,
  form: 'sp' | 'csp',
  q: number,
  selected?: ScalarSymbolicCase,
): number {
  const expression = api.deligneLusztigExpression(
    api.rootdatum(form, 4),
    [0, 1, 0],
    scalarSymbolicParameter(api, form, selected),
  );
  let a = new api.Rational(0);
  if (q % 2 !== 0) {
    a = new api.Rational(1, 2);
  }
  let mu = new api.Rational(0);
  let coordinates = [a, a];
  if (form === 'csp') {
    a = new api.Rational(1, q - 1);
    mu = a.mul(2);
    coordinates = [mu, a, a];
  }
  const splitting = api.rationalSemisimpleClasses(
    expression.group,
    api.ss(expression.group, coordinates),
    q,
  );
  const mixed = api.mixedClasses(splitting);
  const label = selected?.label ?? '1111';
  const rational = mixed.classes.filter((cl) => cl.representative.name === label);
  assert.equal(rational.length, 1, `${form} q=${q} ${label}`);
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
    const reference = api.deligneLusztigMixedValue(mixed, expression.torus, rational[0], {
      character: ambient,
    });
    assert(specialized.value.equals(reference.value), `${form} q=${q} ${label} theta=${character}`);
    assert.equal(reference.terms.length, 1);
    assert.deepEqual(specialized.terms[0].coefficient, reference.terms[0].greenValue.toBigInt());
  }
  return characters.size;
}

/** Complete exact scalar expectations and later phase comparisons through a public package import. */
export function verifyScalarSymbolicFixtures(api: PublicAPI): {
  formulas: number;
  specializations: number;
} {
  verifyScalarIdentity(api, 'sp');
  verifyScalarIdentity(api, 'csp');
  let specializations = 0;
  for (const form of ['sp', 'csp'] as const) {
    for (const q of [2, 3, 4, 5]) {
      specializations += verifyScalarSpecialization(api, form, q);
    }
  }
  for (const c of scalarSymbolicCases()) {
    verifyScalarSymbolicCase(api, c);
    let fields = [3, 5];
    if (c.characteristic === 2) {
      fields = [2, 4];
    }
    for (const q of fields) {
      specializations += verifyScalarSpecialization(api, c.form, q, c);
    }
  }
  return { formulas: scalarSymbolicCases().length + 2, specializations };
}
