import assert from 'node:assert/strict';
import type { FixtureAPI } from './FixtureAPI.ts';
import type { OracleFixtureMap } from './OracleFixtureTypes.ts';
import { readFixture } from './FixtureIO.ts';
import { forkRevision, forkUrl } from './verify.ts';

type HeckeBOracleCase = OracleFixtureMap['hecke-type-b-characters.json']['cases'][number];

export function verifyHeckeBInventory(f: OracleFixtureMap['hecke-type-b-characters.json']): void {
  assert.equal(f.source.revision, forkRevision);
  assert.equal(f.source.url, forkUrl);
  assert.equal(f.source.license, 'MIT');
  assert.equal(f.coefficientSchema, 'chevie-exact-multivariate-laurent-v1');
  assert.deepEqual(
    f.sourceFiles.map((p) => p.path),
    ['src/HeckeAlgebras.jl', 'src/tbl/weylbc.jl', 'src/tbl/cmplximp.jl', 'src/tbl/util.jl'],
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
      'B2-equal',
      'B2-general',
      'B3-general',
      'B3-normalized',
      'B3-rational',
      'B3-polynomial',
      'B2-special-zero',
      'B3-chain-zero',
      'B4-group',
      'C3-unequal',
    ],
  );
  assert.equal(
    f.cases.reduce((n, c) => n + c.values.length ** 2, 0),
    7121,
  );
  assert.equal(
    f.cases.reduce((n, c) => n + c.values.flat().reduce((s, p) => s + p.length, 0), 0),
    15857,
  );
}

/** Recover the exact ordered roots in the ambient oracle frame. */
export function heckeBParent(
  api: FixtureAPI,
  c: HeckeBOracleCase,
): import('../../src/index.js').HeckeAlgebra {
  const polynomial = (terms: HeckeBOracleCase['parameters'][number][number]) =>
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
  return new api.HeckeAlgebra(
    W,
    c.parameters.map((p) => [polynomial(p[0]), polynomial(p[1])] as const),
  );
}

/** Full labeled table comparison in the shared canonical exact coefficient schema. */
export function verifyHeckeBCase(api: FixtureAPI, c: HeckeBOracleCase): void {
  const H = heckeBParent(api, c);
  const table = api.heckeCharacterTable(H);
  assert.equal(table.algebra, H);
  assert.equal(table.family, 'B');
  for (const [parameters, expected] of [
    [table.rowParameters, c.rowBipartitions],
    [table.columnParameters, c.columnBipartitions],
  ] as const) {
    assert.deepEqual(
      parameters.map((p) => {
        assert(p.family === 'B');
        return p.bipartition;
      }),
      expected,
    );
    assert(Object.isFrozen(parameters));
    for (const p of parameters) {
      assert(p.family === 'B');
      assert(
        Object.isFrozen(p) &&
          Object.isFrozen(p.bipartition) &&
          p.bipartition.every(Object.isFrozen),
      );
    }
  }
  assert.deepEqual(table.rowLabels, c.rowLabels);
  assert.deepEqual(table.columnLabels, c.columnLabels);
  assert.deepEqual(table.classWords, c.classWords);
  assert.deepEqual(table.centralizers, c.centralizers.map(BigInt));
  assert.deepEqual(table.classSizes, c.classSizes.map(BigInt));
  assert.equal(table.order, BigInt(c.order));
  assert.equal(
    table.classSizes.reduce((n, size) => n + size, 0n),
    table.order,
  );
  assert.deepEqual(
    table.values.map((row) => row.map((p) => p.toCanonical(c.variables))),
    c.values,
  );
  assert(
    Object.isFrozen(table) && Object.isFrozen(table.values) && table.values.every(Object.isFrozen),
  );
  assert(Object.isFrozen(table.classWords) && table.classWords.every(Object.isFrozen));
  assert.equal(table.values, table.values);
  for (let i = 0; i < c.values.length; i++) {
    for (let j = 0; j < c.values[i].length; j++) {
      assert.equal(table.value(i, j), table.values[i][j]);
    }
  }
  const group = api.heckeCharacterTable(new api.HeckeAlgebra(H.group, 1));
  assert.deepEqual(
    group.values.map((row) => row.map((p) => p.toCanonical([]))),
    c.groupValues.map((row) =>
      row.map((s) => {
        if (s === '0') {
          return [];
        }
        return [[[], s]];
      }),
    ),
  );
}

export function verifyHeckeBFixtures(api: FixtureAPI): void {
  const f = readFixture(
    'hecke-type-b-characters.json',
    new URL('./oracles/hecke-type-b-characters.json', import.meta.url),
  );
  verifyHeckeBInventory(f);
  for (const c of f.cases) {
    verifyHeckeBCase(api, c);
  }
}
