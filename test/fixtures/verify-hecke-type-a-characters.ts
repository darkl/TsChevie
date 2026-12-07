import assert from 'node:assert/strict';
import type { FixtureAPI } from './FixtureAPI.ts';
import type { OracleFixtureMap } from './OracleFixtureTypes.ts';
import { readFixture } from './FixtureIO.ts';
import { forkRevision, forkUrl } from './verify.ts';

export type HeckeAOracleCase = OracleFixtureMap['hecke-type-a-characters.json']['cases'][number];

export function verifyHeckeAInventory(f: OracleFixtureMap['hecke-type-a-characters.json']): void {
  assert.equal(f.source.revision, forkRevision);
  assert.equal(f.source.url, forkUrl);
  assert.equal(f.source.license, 'MIT');
  assert.equal(f.coefficientSchema, 'chevie-exact-multivariate-laurent-v1');
  for (const c of f.cases) {
    if (c.name === 'A3-zero') {
      assert.equal(c.construction, 'generic-polynomial-at-q-zero');
      assert(c.directSpecializationValues !== undefined);
      assert.notDeepEqual(c.directSpecializationValues, c.values);
      assert.deepEqual(c.directSpecializationValues[0], [[[[], '1']], [], [], [], []]);
      assert.deepEqual(c.values[0], [
        [[[], '1']],
        [[[], '-1']],
        [[[], '1']],
        [[[], '1']],
        [[[], '-1']],
      ]);
    } else {
      assert.equal(c.construction, 'direct');
    }
  }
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
      'A3-zero',
      'A3-group',
    ],
  );
  assert.equal(
    f.cases.reduce((n, c) => n + c.values.length ** 2, 0),
    2355,
  );
  assert.equal(
    f.cases.reduce((n, c) => n + c.values.flat().reduce((s, p) => s + p.length, 0), 0),
    6730,
  );
}

/** Every stored entry is compared in the same canonical exact Laurent coefficient schema. */
export function verifyHeckeACase(api: FixtureAPI, c: HeckeAOracleCase): void {
  const polynomial = (terms: HeckeAOracleCase['parameters'][number][number]) =>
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
  assert.equal(table.algebra, H);
  assert.equal(table.family, 'A');
  assert.deepEqual(
    table.rowParameters.map((p) => {
      assert(p.family === 'A');
      return p.partition;
    }),
    c.rowPartitions,
  );
  assert.deepEqual(
    table.columnParameters.map((p) => {
      assert(p.family === 'A');
      return p.partition;
    }),
    c.columnPartitions,
  );
  assert(table.rowParameters.every((p) => p.family === 'A'));
  assert(table.columnParameters.every((p) => p.family === 'A'));
  const label = (p: readonly number[]): string => {
    if (p.some((n) => n >= 10)) {
      return '(' + p.join(',') + ')';
    }
    return p.join('');
  };
  assert.deepEqual(table.rowLabels, c.rowPartitions.map(label));
  assert.deepEqual(table.columnLabels, c.columnPartitions.map(label));
  assert.deepEqual(table.classWords, c.classWords);
  assert.deepEqual(table.centralizers, c.centralizers.map(BigInt));
  assert.deepEqual(table.classSizes, c.classSizes.map(BigInt));
  assert.equal(table.order, BigInt(c.order));
  assert.equal(
    table.classSizes.reduce((sum, n) => sum + n, 0n),
    table.order,
  );
  assert.deepEqual(
    table.values.map((row) => row.map((p) => p.toCanonical(c.variables))),
    c.values,
  );
  assert(
    Object.isFrozen(table) && Object.isFrozen(table.values) && table.values.every(Object.isFrozen),
  );
  assert(
    Object.isFrozen(table.rowParameters) &&
      table.rowParameters.every(
        (p) => p.family === 'A' && Object.isFrozen(p) && Object.isFrozen(p.partition),
      ),
  );
  assert(
    Object.isFrozen(table.columnParameters) &&
      table.columnParameters.every(
        (p) => p.family === 'A' && Object.isFrozen(p) && Object.isFrozen(p.partition),
      ),
  );
  assert(Object.isFrozen(table.classWords) && table.classWords.every(Object.isFrozen));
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

export function verifyHeckeAFixtures(api: FixtureAPI): void {
  const f = readFixture(
    'hecke-type-a-characters.json',
    new URL('./oracles/hecke-type-a-characters.json', import.meta.url),
  );
  verifyHeckeAInventory(f);
  for (const c of f.cases) {
    verifyHeckeACase(api, c);
  }
}
