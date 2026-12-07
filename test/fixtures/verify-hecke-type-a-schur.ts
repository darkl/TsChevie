import assert from 'node:assert/strict';
import type { FixtureAPI } from './FixtureAPI.ts';
import type { OracleFixtureMap } from './OracleFixtureTypes.ts';
import { readFixture } from './FixtureIO.ts';
import { forkRevision, forkUrl } from './verify.ts';

type SchurOracleCase = OracleFixtureMap['hecke-type-a-schur.json']['cases'][number];
type ExactPolynomial = InstanceType<FixtureAPI['MultivariateLaurentPolynomial']>;

export function verifySchurInventory(f: OracleFixtureMap['hecke-type-a-schur.json']): void {
  assert.equal(f.source.revision, forkRevision);
  assert.equal(f.source.url, forkUrl);
  assert.equal(f.source.license, 'MIT');
  assert.equal(f.coefficientSchema, 'chevie-exact-multivariate-laurent-v1');
  assert.deepEqual(
    f.sourceFiles.map((p) => p.path),
    ['src/HeckeAlgebras.jl', 'src/tbl/weyla.jl', 'src/tbl/cmplximp.jl'],
  );
  assert(f.sourceFiles.every((p) => /^[0-9a-f]{64}$/.test(p.sha256)));
  assert.deepEqual(
    f.cases.map((c) => c.name),
    [
      'A1-q',
      'A2-q',
      'A3-q',
      'A4-q',
      'A5-q',
      'A6-q',
      'A9-q',
      'A2-general',
      'A4-general',
      'A3-normalized',
      'A3-rational',
      'A3-group',
      'A2-minus-one',
    ],
  );
  assert.equal(
    f.cases.reduce((n, c) => n + c.schurElements.length, 0),
    113,
  );
  assert.equal(
    f.cases.reduce((n, c) => n + c.schurElements.reduce((s, p) => s + p.length, 0), 0),
    1699,
  );
  assert.equal(
    f.cases.reduce((n, c) => n + c.traceWords.length, 0),
    110,
  );
  assert.equal(
    f.cases.reduce((n, c) => n + c.traceValues.reduce((s, row) => s + row.length, 0), 0),
    520,
  );
  for (const c of f.cases) {
    if (c.name === 'A2-minus-one') {
      assert.equal(c.construction, 'generic-laurent-at-minus-one');
      assert.deepEqual(c.directSpecializationElements, [null, [[[], '-1']], null]);
      assert.deepEqual(c.schurElements, [[], [[[], '-1']], []]);
    } else {
      assert.equal(c.construction, 'direct');
    }
  }
}

/** Clear a common exact denominator; no numeric evaluation or Laurent fraction approximation. */
function verifyTraceIdentity(
  api: FixtureAPI,
  schurs: readonly ExactPolynomial[],
  characters: readonly (readonly ExactPolynomial[])[],
  words: readonly (readonly number[])[],
): void {
  assert(schurs.every((s) => !s.isZero));
  assert.equal(characters.length, schurs.length);
  assert(characters.every((row) => row.length === words.length));
  const cofactors = schurs.map((_, omitted) => {
    let result = api.MultivariateLaurentPolynomial.of(1);
    for (const [i, s] of schurs.entries()) {
      if (i !== omitted) {
        result = result.mul(s);
      }
    }
    return result;
  });
  const denominator = cofactors[0].mul(schurs[0]);
  for (const [j, word] of words.entries()) {
    const sum = schurs.reduce(
      (value, _, i) => value.add(characters[i][j].mul(cofactors[i])),
      api.MultivariateLaurentPolynomial.of(0),
    );
    let target = api.MultivariateLaurentPolynomial.of(0);
    if (word.length === 0) {
      target = denominator;
    }
    assert(sum.equals(target), 'Exact standard trace identity for word ' + word.join(','));
  }
}

/** Full symbolic Schur vector and exact small-rank trace decomposition in native row order. */
export function verifySchurCase(api: FixtureAPI, c: SchurOracleCase): void {
  const polynomial = (terms: SchurOracleCase['schurElements'][number]): ExactPolynomial =>
    new api.MultivariateLaurentPolynomial(
      terms.map(([powers, coefficient]) => {
        const [n, d = '1'] = coefficient.split('/');
        return {
          powers: c.variables.map((name, i) => [name, powers[i]] as const),
          coefficient: new api.Rational(BigInt(n), BigInt(d)),
        };
      }),
    );
  const W = new api.Coxeter(c.cartan);
  const H = new api.HeckeAlgebra(
    W,
    c.parameters.map((p) => [polynomial(p[0]), polynomial(p[1])] as const),
  );
  const table = new api.HeckeCharacterTable(H);
  const first = table.schurElement(0);
  const actual = table.schurElements;
  assert.equal(table.algebra, H);
  assert.equal(first, actual[0]);
  assert(Object.isFrozen(actual));
  assert.equal(actual, table.schurElements);
  assert.deepEqual(
    table.rowParameters.map((p) => {
      assert(p.family === 'A');
      return p.partition;
    }),
    c.rowPartitions,
  );
  assert.deepEqual(
    actual.map((p) => p.toCanonical(c.variables)),
    c.schurElements,
  );
  assert.deepEqual(
    api.schurElements(H).map((p) => p.toCanonical(c.variables)),
    c.schurElements,
  );
  for (const [i, value] of actual.entries()) {
    assert.equal(table.schurElement(i), value);
  }
  const group = api.schurElements(new api.HeckeAlgebra(W, 1));
  assert.deepEqual(
    group.map((s) => s.evaluate({}).toString()),
    c.groupSchurElements,
  );
  for (let i = 0; i < group.length; i++) {
    assert.equal(
      new api.Rational(BigInt(c.order), BigInt(c.groupDimensions[i])).toString(),
      c.groupSchurElements[i],
    );
  }
  if (c.traceWords.length !== 0) {
    assert.equal(c.traceWords.length, W.order);
    verifyTraceIdentity(
      api,
      actual,
      c.traceValues.map((row) => row.map(polynomial)),
      c.traceWords,
    );
    verifyTraceIdentity(api, actual, table.values, table.classWords);
  }
}

export function verifySchurFixtures(api: FixtureAPI): void {
  const f = readFixture(
    'hecke-type-a-schur.json',
    new URL('./oracles/hecke-type-a-schur.json', import.meta.url),
  );
  verifySchurInventory(f);
  for (const c of f.cases) {
    verifySchurCase(api, c);
  }
}
