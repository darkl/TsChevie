import assert from 'node:assert/strict';
import type { FixtureAPI } from './FixtureAPI.ts';
import type { OracleFixtureMap } from './OracleFixtureTypes.ts';
import { readFixture } from './FixtureIO.ts';
import { forkRevision, forkUrl } from './verify.ts';

export type HeckeDOracleCase = OracleFixtureMap['hecke-type-d-characters.json']['cases'][number];

export function verifyHeckeDInventory(f: OracleFixtureMap['hecke-type-d-characters.json']): void {
  assert.equal(f.source.revision, forkRevision);
  assert.equal(f.source.url, forkUrl);
  assert.equal(f.source.license, 'MIT');
  assert.equal(f.coefficientSchema, 'chevie-exact-multivariate-laurent-v1');
  assert.deepEqual(
    f.sourceFiles.map((p) => p.path),
    [
      'src/HeckeAlgebras.jl',
      'src/tbl/weyld.jl',
      'src/tbl/weylbc.jl',
      'src/tbl/weyla.jl',
      'src/tbl/cmplximp.jl',
      'src/tbl/util.jl',
    ],
  );
  assert(f.sourceFiles.every((p) => /^[0-9a-f]{64}$/.test(p.sha256)));
  assert.deepEqual(
    f.cases.map((c) => c.name),
    [
      'D4-equal',
      'D5-equal',
      'D6-equal',
      'D7-equal',
      'D8-equal',
      'D4-general',
      'D5-general',
      'D6-general',
      'D4-normalized',
      'D4-rational',
      'D4-polynomial',
      'D4-zero',
      'D4-repeated',
      'D4-group',
    ],
  );
  assert.equal(
    f.cases.reduce((n, c) => n + c.values.length ** 2, 0),
    17763,
  );
  assert.equal(
    f.cases.reduce((n, c) => n + c.values.flat().reduce((s, p) => s + p.length, 0), 0),
    49260,
  );
  const generic = f.cases.find((c) => c.name === 'D4-equal');
  const zero = f.cases.find((c) => c.name === 'D4-zero');
  assert(generic !== undefined && zero !== undefined && zero.nativeDirectValues !== undefined);
  assert.equal(zero.specializationOf, generic.name);
  assert.deepEqual(
    zero.values,
    generic.values.map((row) =>
      row.map((terms) =>
        terms.filter(([powers]) => powers[0] === 0).map(([, coefficient]) => [[], coefficient]),
      ),
    ),
  );
  const differences: string[] = [];
  for (const [i, row] of zero.values.entries()) {
    for (const [j, value] of row.entries()) {
      if (JSON.stringify(value) !== JSON.stringify(zero.nativeDirectValues[i][j])) {
        differences.push(zero.rowLabels[i] + '/' + zero.columnLabels[j]);
        assert.deepEqual(zero.nativeDirectValues[i][j], [[[], '-1/2']]);
      }
    }
  }
  assert.deepEqual(differences, ['11+/4+', '11+/4-', '11-/4+', '11-/4-']);
}

/** Compare full native D tables, retaining both split characters and both split classes. */
export function verifyHeckeDCase(api: FixtureAPI, c: HeckeDOracleCase): void {
  const polynomial = (terms: HeckeDOracleCase['parameters'][number][number]) =>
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
  assert.equal(table.algebra, H);
  assert.equal(table.family, 'D');
  for (const [parameters, expected] of [
    [table.rowParameters, c.rowParameters],
    [table.columnParameters, c.columnParameters],
  ] as const) {
    assert.deepEqual(
      parameters.map((p) => {
        assert(p.family === 'D');
        if (p.degeneracy === undefined) {
          return { bipartition: p.bipartition };
        }

        return { bipartition: p.bipartition, degeneracy: p.degeneracy };
      }),
      expected,
    );
    assert(Object.isFrozen(parameters));
    for (const p of parameters) {
      assert(p.family === 'D');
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
  const group = api.heckeCharacterTable(new api.HeckeAlgebra(W, 1));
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

export function verifyHeckeDFixtures(api: FixtureAPI): void {
  const f = readFixture(
    'hecke-type-d-characters.json',
    new URL('./oracles/hecke-type-d-characters.json', import.meta.url),
  );
  verifyHeckeDInventory(f);
  for (const c of f.cases) {
    verifyHeckeDCase(api, c);
  }
}
