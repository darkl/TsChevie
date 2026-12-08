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

let cases: readonly ScalarSymbolicCase[] | undefined;

/**
 * Read the complete positive-two-cycle row in both recorded characteristic branches.
 * Its native word is [0,1,0]; scalar multiplication changes theta, not the Green factor.
 * Existing source revision, integral frames and row/column conventions stay on the oracles.
 */
export function scalarSymbolicCases(): readonly ScalarSymbolicCase[] {
  if (cases !== undefined) {
    return cases;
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
  for (const c of [...odd.cases, ...even.cases]) {
    if (
      c.dimension !== 4 ||
      (c.family !== 'sp' && c.family !== 'csp') ||
      (c.characteristic !== 0 && c.characteristic !== 2)
    ) {
      continue;
    }
    let rows: readonly (readonly (readonly number[])[])[];
    if ('rowBipartitions' in c) {
      rows = c.rowBipartitions;
    } else {
      rows = c.rowParameters;
    }
    const row = rows.findIndex((pair) => JSON.stringify(pair) === '[[2],[]]');
    assert(row >= 0);
    for (const [column, label] of c.columnNames.entries()) {
      const coefficient = canonicalPolynomial(c.green[row][column]).map(([exponent, a, b]) => {
        assert.equal(b, '0');
        return [exponent, [a]] as const;
      });
      result.push({ form: c.family, characteristic: c.characteristic, label, coefficient });
    }
  }
  cases = Object.freeze(result);
  return cases;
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

/** Complete exact scalar expectations against a supplied public package entry point. */
export function verifyScalarSymbolicFixtures(api: PublicAPI): number {
  verifyScalarIdentity(api, 'sp');
  verifyScalarIdentity(api, 'csp');
  for (const c of scalarSymbolicCases()) {
    verifyScalarSymbolicCase(api, c);
  }
  return scalarSymbolicCases().length + 2;
}
