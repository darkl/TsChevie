import assert from 'node:assert/strict';
import type { FixtureAPI } from './FixtureAPI.ts';
import type { OracleFixtureMap } from './OracleFixtureTypes.ts';
import { readFixture } from './FixtureIO.ts';
import { forkRevision, forkUrl } from './verify.ts';

export type HeckeOracleCase = OracleFixtureMap['hecke-standard-basis.json']['cases'][number];
type OraclePolynomial = HeckeOracleCase['parameters'][number][number];

export function verifyHeckeInventory(f: OracleFixtureMap['hecke-standard-basis.json']): void {
  assert.equal(f.source.revision, forkRevision);
  assert.equal(f.source.url, forkUrl);
  assert.equal(f.source.license, 'MIT');
  assert.equal(f.coefficientSchema, 'chevie-exact-multivariate-laurent-v1');
  assert.equal(f.coefficientDependency.version, '0.1.11');
  assert.deepEqual(
    f.cases.map((c) => c.name),
    [
      'A1-general',
      'A2-equal',
      'A2-zero',
      'B2-unequal',
      'G2-unequal',
      'B2-general',
      'B2-laurent',
      'A2-rational',
      'A3-equal',
      'B3-unequal',
    ],
  );
}

export function verifyHeckeCase(api: FixtureAPI, c: HeckeOracleCase): void {
  const polynomial = (
    terms: OraclePolynomial,
  ): InstanceType<FixtureAPI['MultivariateLaurentPolynomial']> =>
    new api.MultivariateLaurentPolynomial(
      terms.map(([exponents, coefficient]) => {
        const parts = coefficient.split('/');
        let denominator = 1n;
        if (parts[1] !== undefined) {
          denominator = BigInt(parts[1]);
        }
        return {
          powers: c.variables.map((v, i) => [v, exponents[i]] as const),
          coefficient: new api.Rational(BigInt(parts[0]), denominator),
        };
      }),
    );
  const W = new api.Coxeter(c.cartan);
  const H = new api.HeckeAlgebra(
    W,
    c.parameters.map((p) => [polynomial(p[0]), polynomial(p[1])] as const),
  );
  assert.equal(H.group, W);
  assert.equal(c.basisWords.length, W.order);
  assert.equal(new Set(c.basisWords.map((w) => W.wordtoperm(w).join(','))).size, W.order);
  const check = (
    actual: InstanceType<FixtureAPI['HeckeElement']>,
    expected: HeckeOracleCase['products'][number]['terms'],
  ): void => {
    assert.equal(actual.terms.length, expected.length);
    const entries = new Map(expected);
    for (const [i, word] of c.basisWords.entries()) {
      assert.deepEqual(
        actual.coefficient(word).toCanonical(c.variables),
        entries.get(i) ?? [],
        c.name + ' basis ' + i,
      );
    }
  };
  for (const p of c.products) {
    check(H.basis(c.basisWords[p.left]).mul(H.basis(c.basisWords[p.right])), p.terms);
  }
  for (const p of c.wordProducts) {
    check(H.T(p.word), p.terms);
  }
}

export function verifyHeckeFixtures(api: FixtureAPI): void {
  const f = readFixture(
    'hecke-standard-basis.json',
    new URL('./oracles/hecke-standard-basis.json', import.meta.url),
  );
  verifyHeckeInventory(f);
  for (const c of f.cases) {
    verifyHeckeCase(api, c);
  }
}
