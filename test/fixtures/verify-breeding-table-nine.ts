import assert from 'node:assert/strict';
import type {
  ConstrainedDeligneLusztigExpression,
  DeligneLusztigExpressionTerm,
  EigenvalueExpression,
} from '../../src/index.js';
import type { ExactIntegerPolynomialData } from './canonical.ts';
import {
  breedingGL2CuspidalReference,
  breedingSiegelMonomials,
  breedingSiegelReference,
  type BreedingSiegelCharacterPowers,
  type BreedingSiegelPowers,
  type BreedingSiegelRow,
} from './BreedingTable9.ts';

/** Public operations replayed unchanged against source and freshly installed packages. */
export type BreedingSiegelAPI = Pick<
  typeof import('../../src/index.js'),
  'rootdatum' | 'symbolicElement' | 'symbolicFrobenius' | 'deligneLusztigExpression'
>;

/** Exact coefficient and unevaluated Lambda/sigma monomial in the source alignment. */
export interface BreedingSiegelFormalTerm {
  readonly powers: BreedingSiegelCharacterPowers;
  readonly coefficient: ExactIntegerPolynomialData;
}

// Elementary multiplicative algebra in a and mu, under the declared relation
// a^q=mu/a. This adapter never calls a Green solver or chooses a field size.
function monomial(value: EigenvalueExpression): BreedingSiegelPowers {
  switch (value.kind) {
    case 'constant':
      assert.equal(value.value, 1);
      return [0, 0];
    case 'eigenvalue':
      if (value.name === 'a') {
        assert.equal(value.degree, 2);
        return [1, 0];
      }
      assert.equal(value.name, 'mu');
      assert.equal(value.degree, 1);
      return [0, 1];
    case 'power': {
      const [a, mu] = monomial(value.value);
      return [a * value.exponent, mu * value.exponent];
    }
    case 'product':
      return value.factors.reduce<BreedingSiegelPowers>(
        (powers, factor) => {
          const next = monomial(factor);
          return [powers[0] + next[0], powers[1] + next[1]];
        },
        [0, 0],
      );
    case 'frobenius': {
      const [a, mu] = monomial(value.value);
      if (value.power % 2 !== 0) {
        return [-a, mu + a];
      }
      return [a, mu];
    }
    case 'even-square-root':
    case 'norm':
      throw new RangeError('The aligned Table 9 arguments use a, a^q and mu directly');
  }
}

/** Compare full character arguments using only the stated field and norm relation. */
export function canonicalBreedingSiegelTerms(
  terms: readonly DeligneLusztigExpressionTerm[],
): readonly BreedingSiegelFormalTerm[] {
  return terms
    .map((term) => {
      assert.equal(term.theta.argument.length, 2);
      const powers: BreedingSiegelCharacterPowers = [
        monomial(term.theta.argument[0]),
        monomial(term.theta.argument[1]),
      ];
      return { powers, coefficient: term.coefficient.toJSON() };
    })
    .sort((a, b) => JSON.stringify(a.powers).localeCompare(JSON.stringify(b.powers)));
}

/** Select Breeding D2/D5 on the positive two-cycle torus, before choosing q or theta. */
export function breedingSiegelFormula(
  api: BreedingSiegelAPI,
  row: BreedingSiegelRow,
): ConstrainedDeligneLusztigExpression {
  const multiplier = api.symbolicElement('mu', { fieldDegree: 1 });
  const element = api.symbolicElement('a', { fieldDegree: 2, norm: multiplier });
  return api.deligneLusztigExpression(api.rootdatum('csp', 4), breedingSiegelReference.torusWord, {
    kind: 'symplectic',
    stratum: 'quadratic',
    multiplier,
    element,
    unipotent: row.unipotent,
  });
}

/** Check the exact Green coefficient, distinct a/a^q terms and formal multiplier character. */
export function verifyBreedingSiegelRow(api: BreedingSiegelAPI, row: BreedingSiegelRow): void {
  const formula = breedingSiegelFormula(api, row);
  assert.equal('fieldSize' in formula, false);
  assert.deepEqual(formula.torus.twistWord, [0, 1, 0]);
  assert.deepEqual(formula.torus.F, [
    [1, 0, 0],
    [1, 0, -1],
    [1, -1, 0],
  ]);
  assert.deepEqual(formula.coordinateWeights, [
    [1, -1, 0],
    [1, 0, 0],
  ]);
  assert.deepEqual(
    formula.coordinates.map((coordinate) => coordinate.field.degree),
    [2, 1],
  );

  const a = formula.elements.find((element) => element.variables.some((v) => v.name === 'a'));
  assert(a !== undefined);
  assert.deepEqual(a.constraints, [
    {
      kind: 'norm',
      value: { kind: 'eigenvalue', name: 'a', degree: 2 },
      fromDegree: 2,
      toDegree: 1,
      equals: { kind: 'eigenvalue', name: 'mu', degree: 1 },
    },
  ]);
  assert.deepEqual(monomial(api.symbolicFrobenius(a).expression), [-1, 1]);
  assert.deepEqual(formula.conditions, [
    {
      kind: 'not-equal',
      left: { kind: 'power', value: { kind: 'eigenvalue', name: 'a', degree: 2 }, exponent: 2 },
      right: { kind: 'eigenvalue', name: 'mu', degree: 1 },
    },
  ]);

  const expected = breedingSiegelMonomials
    .map((powers) => ({ powers, coefficient: row.coefficient }))
    .sort((a, b) => JSON.stringify(a.powers).localeCompare(JSON.stringify(b.powers)));
  assert.deepEqual(canonicalBreedingSiegelTerms(formula.terms), expected, row.row);
  const induced = formula.terms.map((term) => ({ ...term, coefficient: term.coefficient.neg() }));
  assert.deepEqual(
    canonicalBreedingSiegelTerms(induced),
    expected.map((term) => ({ ...term, coefficient: row.cuspidalInductionCoefficient })),
    row.row + ' as pi_Lambda ⋊ sigma',
  );
}

/** Independently pin R_S^GL2=-pi_Lambda at elliptic elements and at the identity. */
export function verifyBreedingGL2Sign(api: BreedingSiegelAPI): void {
  const group = api.rootdatum('gl', 2);
  const elliptic = api.deligneLusztigExpression(
    group,
    [0],
    [{ eigenvalue: 'a', degree: 2, partition: [1] }],
  );
  assert.deepEqual(
    elliptic.terms.map((term) => ({
      coefficient: term.coefficient.neg().toJSON(),
      argument: term.theta.argument,
    })),
    breedingGL2CuspidalReference.ellipticArguments.map((argument) => ({
      coefficient: breedingGL2CuspidalReference.ellipticCoefficient,
      argument,
    })),
  );
  const identity = api.deligneLusztigExpression(
    group,
    [0],
    [{ eigenvalue: 'c', degree: 1, partition: [1, 1] }],
  );
  assert.equal(identity.terms.length, 1);
  assert.deepEqual(
    identity.terms[0].coefficient.neg().toJSON(),
    breedingGL2CuspidalReference.degree,
  );
}
