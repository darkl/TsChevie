import assert from 'node:assert/strict';
import type { FixtureAPI } from './FixtureAPI.ts';
import type { OracleFixtureMap } from './OracleFixtureTypes.ts';
import { readFixture } from './FixtureIO.ts';
import { verifySchurTraceIdentity } from './HeckeSchurTrace.ts';
import { forkRevision, forkUrl } from './verify.ts';

type SchurBCase = OracleFixtureMap['hecke-type-b-schur.json']['cases'][number];
type ExactPolynomial = InstanceType<FixtureAPI['MultivariateLaurentPolynomial']>;

export function verifySchurBInventory(f: OracleFixtureMap['hecke-type-b-schur.json']): void {
  assert.equal(f.source.revision, forkRevision);
  assert.equal(f.source.url, forkUrl);
  assert.equal(f.source.license, 'MIT');
  assert.equal(f.coefficientSchema, 'chevie-exact-multivariate-laurent-v1');
  assert.deepEqual(
    f.sourceFiles.map((p) => p.path),
    ['src/HeckeAlgebras.jl', 'src/tbl/weylbc.jl', 'src/tbl/cmplximp.jl'],
  );
  assert(f.sourceFiles.every((p) => /^[0-9a-f]{64}$/.test(p.sha256)));
  assert.deepEqual(
    f.cases.map((c) => c.name),
    [
      'B2-unequal',
      'B3-unequal',
      'B4-unequal',
      'B5-unequal',
      'B6-unequal',
      'B2-general',
      'B3-general',
      'B3-normalized',
      'B3-rational',
      'B3-equal',
      'B3-chain-one',
      'B4-group',
      'B2-chain-minus-one',
      'C3-unequal',
    ],
  );
  assert.equal(
    f.cases.reduce((n, c) => n + c.schurElements.length, 0),
    226,
  );
  assert.equal(
    f.cases.reduce((n, c) => n + c.schurElements.reduce((sum, p) => sum + p.length, 0), 0),
    10080,
  );
  assert.equal(
    f.cases.reduce((n, c) => n + c.traceWords.length, 0),
    112,
  );
  assert.equal(
    f.cases.reduce((n, c) => n + c.traceValues.reduce((sum, row) => sum + row.length, 0), 0),
    1040,
  );
  for (const c of f.cases) {
    if (c.name === 'B2-chain-minus-one') {
      const middle = [
        [[-1], '1'],
        [[0], '-2'],
        [[1], '1'],
      ];
      assert.equal(c.construction, 'generic-laurent-at-chain-minus-one');
      assert.deepEqual(c.directSpecializationElements, [null, middle, null, null, null]);
      assert.deepEqual(c.schurElements, [[], middle, [], [], []]);
    } else {
      assert.equal(c.construction, 'direct');
    }
  }
}

/** Compare every exact Schur coefficient and the complete selected native basis traces. */
export function verifySchurBCase(api: FixtureAPI, c: SchurBCase): void {
  const polynomial = (terms: SchurBCase['schurElements'][number]): ExactPolynomial =>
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
  const table = api.heckeCharacterTable(H);
  const first = table.schurElement(0),
    actual = table.schurElements;
  assert.equal(table.algebra, H);
  assert.equal(table.family, 'B');
  assert.deepEqual(
    table.rowParameters.map((p) => {
      assert(p.family === 'B');
      return p.bipartition;
    }),
    c.rowBipartitions,
  );
  assert.deepEqual(table.rowLabels, c.rowLabels);
  assert.equal(first, actual[0]);
  assert.equal(actual, table.schurElements);
  assert(Object.isFrozen(actual));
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
    verifySchurTraceIdentity(
      api,
      actual,
      c.traceValues.map((row) => row.map(polynomial)),
      c.traceWords,
    );
    verifySchurTraceIdentity(api, actual, table.values, table.classWords);
  }
}

export function verifySchurBFixtures(api: FixtureAPI): void {
  const f = readFixture(
    'hecke-type-b-schur.json',
    new URL('./oracles/hecke-type-b-schur.json', import.meta.url),
  );
  verifySchurBInventory(f);
  for (const c of f.cases) {
    verifySchurBCase(api, c);
  }
}
