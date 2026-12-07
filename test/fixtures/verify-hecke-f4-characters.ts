import assert from 'node:assert/strict';
import type { FixtureAPI } from './FixtureAPI.ts';
import type { OracleFixtureMap } from './OracleFixtureTypes.ts';
import { readFixture } from './FixtureIO.ts';
import { verifyF4Representations } from './HeckeF4Representations.ts';
import { forkRevision, forkUrl } from './verify.ts';

export type HeckeF4Fixture = OracleFixtureMap['hecke-f4-characters.json'];
export type HeckeF4Case = HeckeF4Fixture['cases'][number];

/** Pin the full native inventory, root homogeneity and exact coefficient provenance. */
export function verifyHeckeF4Inventory(f: HeckeF4Fixture): void {
  assert.equal(f.source.revision, forkRevision);
  assert.equal(f.source.url, forkUrl);
  assert.equal(f.source.license, 'MIT');
  assert.equal(f.family, 'F4');
  assert.equal(f.order, '1152');
  assert.equal(f.coefficientSchema, 'chevie-exact-multivariate-laurent-v1');
  assert.deepEqual(
    f.sourceFiles.map((p) => p.path),
    ['src/HeckeAlgebras.jl', 'src/tbl/weylf4.jl', 'src/tbl/util.jl'],
  );
  assert(f.sourceFiles.every((p) => /^[0-9a-f]{64}$/.test(p.sha256)));
  assert.equal(f.rowLabels.length, 25);
  assert.equal(f.classWords.length, 25);
  assert.equal(f.columnLabels.length, 25);
  assert.deepEqual(
    f.cases.map((c) => c.name),
    [
      'F4-equal',
      'F4-unequal',
      'F4-swapped',
      'F4-four-roots',
      'F4-normalized',
      'F4-rational',
      'F4-polynomial',
      'F4-zero-long-first',
      'F4-zero-long-second',
      'F4-zero-short-first',
      'F4-zero-short-second',
      'F4-nilpotent',
      'F4-repeated',
      'F4-group',
    ],
  );
  assert.equal(
    f.cases.reduce((sum, c) => sum + c.values.flat().length, 0),
    8750,
  );
  assert.equal(
    f.cases.reduce((sum, c) => sum + c.values.flat().reduce((s, p) => s + p.length, 0), 0),
    13539,
  );
  assert.equal(f.cases.filter((c) => c.construction === 'native-table').length, 8);
  assert.equal(
    f.cases.filter((c) => c.construction === 'generic-polynomial-specialization').length,
    6,
  );
  const generic = f.cases.find((c) => c.name === 'F4-four-roots');
  assert(generic !== undefined);
  assert.deepEqual(generic.variables, ['a', 'b', 'c', 'd']);
  for (const row of generic.values) {
    for (const [j, value] of row.entries()) {
      const long = f.classWords[j].filter((s) => s < 2).length;
      for (const [powers] of value) {
        assert(powers.every((e) => Number.isSafeInteger(e) && e >= 0));
        assert.equal(powers[0] + powers[1], long);
        assert.equal(powers[2] + powers[3], f.classWords[j].length - long);
      }
    }
  }
}

/** Compare every labeled coefficient and certify nine rows with separate matrix models. */
export function verifyHeckeF4Case(api: FixtureAPI, f: HeckeF4Fixture, c: HeckeF4Case): void {
  const polynomial = (terms: HeckeF4Case['values'][number][number]) =>
    new api.MultivariateLaurentPolynomial(
      terms.map(([powers, coefficient]) => {
        const [n, d = '1'] = coefficient.split('/');
        return {
          powers: c.variables.map((name, i) => [name, powers[i]] as const),
          coefficient: new api.Rational(BigInt(n), BigInt(d)),
        };
      }),
    );
  const W = new api.Coxeter(f.cartan);
  const H = new api.HeckeAlgebra(
    W,
    c.parameters.map((p) => [polynomial(p[0]), polynomial(p[1])] as const),
  );
  const table = api.heckeCharacterTable(H);
  assert.equal(table.algebra, H);
  assert.equal(table.family, 'F4');
  assert.deepEqual(
    table.rowParameters,
    f.rowParameters.map((p) => {
      const label = { family: 'F4', kind: 'character', degree: p[0], bInvariant: p[1] };
      if (p.length === 3) {
        return { ...label, index: p[2] };
      }

      return label;
    }),
  );
  assert.deepEqual(
    table.columnParameters,
    f.columnLabels.map((name, i) => ({
      family: 'F4',
      kind: 'class',
      name,
      order: f.classOrders[i],
    })),
  );
  assert.deepEqual(table.rowLabels, f.rowLabels);
  assert.deepEqual(table.columnLabels, f.columnLabels);
  assert.deepEqual(table.classWords, f.classWords);
  assert.deepEqual(table.centralizers, f.centralizers.map(BigInt));
  assert.deepEqual(table.classSizes, f.classSizes.map(BigInt));
  assert.equal(table.order, BigInt(f.order));
  assert.deepEqual(
    table.values.map((row) => row.map((p) => p.toCanonical(c.variables))),
    c.values,
  );
  assert.equal(table.values, table.values);
  assert(
    Object.isFrozen(table) && Object.isFrozen(table.values) && table.values.every(Object.isFrozen),
  );
  assert(Object.isFrozen(table.rowParameters) && table.rowParameters.every(Object.isFrozen));
  assert(Object.isFrozen(table.columnParameters) && table.columnParameters.every(Object.isFrozen));
  assert(Object.isFrozen(table.classWords) && table.classWords.every(Object.isFrozen));
  assert(Object.isFrozen(table.rowLabels) && Object.isFrozen(table.columnLabels));
  assert(Object.isFrozen(table.centralizers) && Object.isFrozen(table.classSizes));

  for (const [i, row] of table.values.entries()) {
    for (const [j, value] of row.entries()) {
      assert.equal(table.value(i, j), value);
    }
  }

  verifyF4Representations(api, H.parameters, table.classWords, table.values);
  const group = api.heckeCharacterTable(new api.HeckeAlgebra(W, 1));
  assert.deepEqual(
    group.values.map((row) => row.map((p) => p.evaluate({}).toString())),
    f.groupValues,
  );
}

/** Complete source or installed-package parity using committed coefficients without Julia. */
export function verifyHeckeF4Fixtures(api: FixtureAPI): void {
  const f = readFixture(
    'hecke-f4-characters.json',
    new URL('./oracles/hecke-f4-characters.json', import.meta.url),
  );
  verifyHeckeF4Inventory(f);
  for (const c of f.cases) {
    verifyHeckeF4Case(api, f, c);
  }
}
