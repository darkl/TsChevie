import assert from 'node:assert/strict';
import type { EigenvalueExpression } from '../../src/index.js';
import type { FixtureAPI } from './FixtureAPI.ts';

// Fulman and Guralnick, arXiv:1209.3345, §5.1, Theorem 5.6(1).
// Coefficients in ascending q order, from [u^n] (1+2u)(1-qu²)/((1+u)²(1-qu)).
export const oddRegularClassPolynomials = [
  [0, 1],
  [-1, -1, 1],
  [2, -1, -1, 1],
  [-3, 3, -1, -1, 1],
  [4, -5, 3, -1, -1, 1],
  [-5, 7, -5, 3, -1, -1, 1],
  [6, -9, 7, -5, 3, -1, -1, 1],
  [-7, 11, -9, 7, -5, 3, -1, -1, 1],
] as const;

/** Compare every coefficient in the total number of rational regular semisimple classes. */
export function verifyOddRegularPolynomial(api: FixtureAPI, rank: number): void {
  const catalog = api.oddOrthogonalClassTypes(api.rootdatum('so', 2 * rank + 1));
  const total = Array.from({ length: rank + 1 }, () => new api.Rational(0));
  for (const { classMultiplicity: polynomial } of catalog.classTypes) {
    assert(polynomial.valuation >= 0 && polynomial.degree <= rank);
    for (let j = 0; j <= rank; j++) {
      total[j] = total[j].add(polynomial.coefficient(j));
    }
  }
  assert.deepEqual(total.map(String), oddRegularClassPolynomials[rank - 1].map(String));
}

/**
 * In SO5 the split torus has four placements of {-1,x,x^-1} with one
 * -1 plane. In the mixed torus the anisotropic plane occupies the first
 * coordinate. Inversion fixes -1 and supplies two transports per point.
 */
export function verifyOddRegularExpressions(api: FixtureAPI): void {
  const group = api.rootdatum('so', 5);
  const catalog = api.oddOrthogonalClassTypes(group);
  const x = { kind: 'eigenvalue', name: 'x1', degree: 1 } as const;
  const inv = { kind: 'power', value: x, exponent: -1 } as const;
  const minus = { kind: 'constant', value: -1 } as const;
  const splitPoints = [
    [x, minus],
    [inv, minus],
    [minus, x],
    [minus, inv],
  ];
  const nonsplitPoints = [
    [minus, x],
    [minus, inv],
  ];
  const input = api.ss(group, [new api.Rational(1, 2), new api.Rational(1, 4)]);
  const splitting = api.rationalSemisimpleClasses(group, input, 5);
  assert.equal(splitting.classes.length, 2);
  for (const [branch, minusOne] of (['split', 'nonsplit'] as const).entries()) {
    const info = catalog.classInfo({ primary: [{ degree: 1, sign: 1 }], minusOne });
    assert.equal(info.componentGroupOrder, 2n);
    assert.deepEqual(info.classMultiplicity.toJSON(), {
      valuation: 0,
      coefficients: ['-3/2', '1/2'],
    });
    const rational = splitting.classes[branch];
    assert(info.connectedOrderPolynomial.equals(rational.connectedOrderPolynomial));
    assert(info.centralizerOrderPolynomial.equals(rational.centralizerOrderPolynomial));
    const mixed = api.mixedClasses(splitting, branch);
    for (const [torus, word] of [[], [0]].entries()) {
      const formula = api.deligneLusztigExpression(group, word, info.parameter);
      assert.equal(formula.parameter.minusOne, minusOne);
      let expected: readonly (readonly EigenvalueExpression[])[] = [];
      if (branch === torus) {
        if (torus === 0) {
          expected = splitPoints;
        } else {
          expected = nonsplitPoints;
        }
      }
      assert.deepEqual(
        formula.terms.map((t) => t.theta.argument),
        expected,
      );
      assert.deepEqual(
        formula.terms.map((t) => t.coefficient.coefficients),
        expected.map(() => [2n]),
      );
      assert(formula.terms.every((term) => term.coefficient.valuation === 0));
      assert.deepEqual(formula.determinant, { kind: 'constant', value: 1 });
      const specialized = formula.specialize({
        fieldSize: 5,
        eigenvalues: { x1: new api.Rational(1, 4) },
        character: [1, 0],
      });
      const actual = api.deligneLusztigMixedValue(mixed, formula.torus, 0, { character: [1, 0] });
      assert(specialized.value.equals(actual.value));
      let value = 0;
      if (branch === torus) {
        value = -4;
      }
      assert(specialized.value.equals(value));
    }
  }
}
