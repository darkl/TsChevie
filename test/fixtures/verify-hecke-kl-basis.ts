import assert from 'node:assert/strict';
import type { FixtureAPI } from './FixtureAPI.ts';
import type { OracleFixtureMap } from './OracleFixtureTypes.ts';
import { readFixture } from './FixtureIO.ts';
import { forkRevision, forkUrl } from './verify.ts';

export type KLOracleCase = OracleFixtureMap['hecke-kl-basis.json']['cases'][number];
type OraclePolynomial = KLOracleCase['parameters'][number][number];
type OracleVector = KLOracleCase['cprime'][number];

export function verifyKLInventory(f: OracleFixtureMap['hecke-kl-basis.json']): void {
  assert.equal(f.source.revision, forkRevision);
  assert.equal(f.source.url, forkUrl);
  assert.equal(f.source.license, 'MIT');
  assert.equal(f.coefficientSchema, 'chevie-exact-multivariate-laurent-v1');
  assert.deepEqual(
    f.sourceFiles.map((p) => p.path),
    ['src/KL.jl', 'src/HeckeAlgebras.jl'],
  );
  assert(f.sourceFiles.every((p) => /^[0-9a-f]{64}$/.test(p.sha256)));
  const specs = [
    'A1-equal',
    'A2-equal',
    'A3-equal',
    'B2-equal',
    'B2-one-two',
    'B2-two-one',
    'B2-one-three',
    'G2-equal',
    'G2-one-two',
    'G2-two-one',
    'G2-one-three',
    'G2-three-one',
    'B3-equal',
    'B3-one-two',
    'B3-two-one',
  ];
  assert.deepEqual(
    f.cases.map((c) => c.name),
    specs.flatMap((name) => [name + '-standard', name + '-normalized']),
  );
  assert.equal(
    f.cases.reduce((n, c) => n + c.basisWords.length, 0),
    536,
  );
  assert.equal(
    f.cases.reduce((n, c) => n + 2 * c.basisWords.length ** 2, 0),
    34016,
  );
}

/** Compare every coefficient, including the implicit zeros, through the public API. */
export function verifyKLCase(api: FixtureAPI, c: KLOracleCase): void {
  const polynomial = (
    terms: OraclePolynomial,
  ): InstanceType<FixtureAPI['MultivariateLaurentPolynomial']> =>
    new api.MultivariateLaurentPolynomial(
      terms.map(([exponents, coefficient]) => {
        const [numerator, denominator = '1'] = coefficient.split('/');
        return {
          powers: [[c.variable, exponents[0]]],
          coefficient: new api.Rational(BigInt(numerator), BigInt(denominator)),
        };
      }),
    );
  const W = new api.Coxeter(c.cartan);
  const H = new api.HeckeAlgebra(
    W,
    c.parameters.map((p) => [polynomial(p[0]), polynomial(p[1])] as const),
  );
  const C = new api.KazhdanLusztigBasis(H, c.weights, {
    variable: c.variable,
    normalization: c.mode,
  });
  assert.equal(C.algebra, H);
  assert.equal(c.basisWords.length, W.order);
  assert.equal(new Set(c.basisWords.map((word) => W.wordtoperm(word).join(','))).size, W.order);
  assert.equal(c.cprime.length, W.order);
  assert.equal(c.barStandard.length, W.order);
  assert.equal(c.wordWeights.length, W.order);
  const check = (
    actual: InstanceType<FixtureAPI['HeckeElement']>,
    expected: OracleVector,
    label: string,
  ): void => {
    assert.equal(actual.terms.length, expected.length, label);
    const entries = new Map(expected);
    assert.equal(entries.size, expected.length, 'Duplicate oracle basis index');
    for (const [i, word] of c.basisWords.entries()) {
      assert.deepEqual(
        actual.coefficient(word).toCanonical([c.variable]),
        entries.get(i) ?? [],
        label + ' at ' + i,
      );
    }
  };
  const v = api.MultivariateLaurentPolynomial.variable(c.variable);
  for (const [i, word] of c.basisWords.entries()) {
    const label = c.name + ' word ' + word.join(',');
    assert.equal(C.weight(word), c.wordWeights[i], label);
    const basis = C.basis(word);
    check(basis, c.cprime[i], label + ' C-prime');
    const bar = C.bar(H.basis(word));
    check(bar, c.barStandard[i], label + ' bar');
    assert(C.bar(bar).equals(H.basis(word)), label + ' bar squared');
    assert(C.bar(basis).equals(basis), label + ' bar invariant');
    let leading = basis.coefficient(word);
    if (c.mode === 'standard') {
      leading = leading.mul(v.pow(C.weight(word)));
    }
    assert(leading.equals(1), label + ' leading normalized coefficient');
    const target = W.wordtoperm(word).join(',');
    for (const term of basis.terms) {
      let coefficient = term.coefficient;
      if (c.mode === 'standard') {
        coefficient = coefficient.mul(v.pow(C.weight(term.word)));
      }
      if (W.wordtoperm(term.word).join(',') !== target) {
        assert(
          api.bruhat(W, W.wordtocoxelm(term.word), W.wordtocoxelm(word)),
          label + ' Bruhat support',
        );
        assert(
          coefficient
            .toCanonical([c.variable])
            .every(([powers, scalar]) => powers[0] < 0 && !scalar.includes('/')),
          label + ' strictly negative integral lower coefficient',
        );
      }
    }
  }
}

export function verifyKLFixtures(api: FixtureAPI): void {
  const f = readFixture(
    'hecke-kl-basis.json',
    new URL('./oracles/hecke-kl-basis.json', import.meta.url),
  );
  verifyKLInventory(f);
  for (const c of f.cases) {
    verifyKLCase(api, c);
  }
}
