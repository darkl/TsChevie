import assert from 'node:assert/strict';
import type { FixtureAPI } from './FixtureAPI.ts';
import { symplecticCatalogCounts, traceOrbitPolynomials } from './symplectic-class-types.ts';

/** Replay exact conditional class counts and symbolic coefficients through an API namespace. */
export function verifySymplecticCatalogs(api: FixtureAPI): number {
  let checks = 0;
  for (const test of symplecticCatalogCounts) {
    const catalog = api.symplecticClassTypes(api.rootdatum(test.form, 2 * test.rank), {
      multiplierSquareClass: test.branch,
    });
    assert.equal(catalog.classCount(test.q), test.count);
    checks++;
  }
  for (const test of traceOrbitPolynomials) {
    const catalog = api.symplecticClassTypes(api.rootdatum('csp', 8), {
      multiplierSquareClass: test.branch,
    });
    assert.deepEqual(
      api.CyclotomicHalfPolynomial.of(catalog.orbitCount(test.degree, test.sign)).toCanonical(1),
      test.terms,
    );
    checks++;
  }
  const catalog = api.symplecticClassTypes(api.rootdatum('sp', 4));
  const info = catalog.classInfo({
    primary: [{ degree: 1, sign: -1, partition: [1, 1] }],
    selfDual: [],
  });
  assert.equal(info.classMultiplicity.evaluate(3).toBigInt(), 1n);
  const formula = api.deligneLusztigExpression(catalog.group, [1], info.parameter);
  assert.deepEqual(
    formula.terms.map((term) => api.CyclotomicHalfPolynomial.of(term.coefficient).toCanonical(1)),
    [
      [
        [0, ['1']],
        [2, ['1']],
      ],
      [
        [0, ['1']],
        [2, ['1']],
      ],
    ],
  );
  assert.deepEqual(
    formula.terms.map((term) => term.theta.argument),
    [
      [{ kind: 'eigenvalue', name: 'x1', degree: 2 }],
      [{ kind: 'power', value: { kind: 'eigenvalue', name: 'x1', degree: 2 }, exponent: -1 }],
    ],
  );
  return checks + 1;
}
