import assert from 'node:assert/strict';
import type { FixtureAPI } from './FixtureAPI.ts';
import type { HeckeCharacterTableOptions } from '../../src/hecke/index.js';
import type { OracleFixtureMap } from './OracleFixtureTypes.ts';
import { readFixture } from './FixtureIO.ts';
import { verifyG2Representations } from './HeckeG2Representations.ts';
import { forkRevision, forkUrl } from './verify.ts';

export type HeckeG2OracleCase = OracleFixtureMap['hecke-g2-characters.json']['cases'][number];

export function verifyHeckeG2Inventory(f: OracleFixtureMap['hecke-g2-characters.json']): void {
  assert.equal(f.source.revision, forkRevision);
  assert.equal(f.source.url, forkUrl);
  assert.equal(f.source.license, 'MIT');
  assert.equal(f.coefficientSchema, 'chevie-exact-multivariate-laurent-v1');
  assert.deepEqual(
    f.sourceFiles.map((p) => p.path),
    ['src/HeckeAlgebras.jl', 'src/tbl/weylg2.jl', 'src/tbl/util.jl'],
  );
  assert(f.sourceFiles.every((p) => /^[0-9a-f]{64}$/.test(p.sha256)));
  assert.deepEqual(
    f.cases.map((c) => c.name),
    [
      'G2-equal',
      'G2-unequal',
      'G2-cubic',
      'G2-reverse-cubic',
      'G2-general-equal',
      'G2-four-roots',
      'G2-normalized',
      'G2-rational',
      'G2-explicit-negative',
      'G2-explicit-polynomial',
      'G2-equal-root-hint',
      'G2-zero',
      'G2-repeated',
      'G2-group',
    ],
  );
  assert.equal(f.cases.length * 36, 504);
  assert.equal(
    f.cases.reduce((n, c) => n + c.values.flat().reduce((s, p) => s + p.length, 0), 0),
    696,
  );
  assert.equal(
    f.cases.reduce((n, c) => n + c.traceValues.flat().reduce((s, p) => s + p.length, 0), 0),
    1566,
  );
  assert.equal(
    f.cases.reduce((n, c) => n + c.traceWords.length, 0),
    168,
  );
  assert.equal(
    f.cases.reduce((n, c) => n + c.traceValues.flat().length, 0),
    1008,
  );
  const hint = f.cases.find((c) => c.name === 'G2-equal-root-hint');
  assert(hint !== undefined);
  assert.notDeepEqual(hint.rootProduct, hint.explicitRootProduct);
}

/** Compare every labeled class-word coefficient, then independently certify all twelve basis traces. */
export function verifyHeckeG2Case(api: FixtureAPI, c: HeckeG2OracleCase): void {
  const polynomial = (terms: HeckeG2OracleCase['rootProduct']) =>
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
  const parameters = c.parameters.map((p) => [polynomial(p[0]), polynomial(p[1])] as const);
  const H = new api.HeckeAlgebra(W, parameters);
  let options: HeckeCharacterTableOptions = {};
  if (c.explicitRootProduct !== undefined) {
    options = { rootProduct: polynomial(c.explicitRootProduct) };
  }
  const table = api.heckeCharacterTable(H, options);
  assert.equal(table.algebra, H);
  assert.equal(table.family, 'G2');
  assert.deepEqual(
    table.rowParameters,
    c.rowParameters.map((p) => {
      const value = { family: 'G2', kind: 'character', degree: p[0], bInvariant: p[1] };
      if (p.length === 3) {
        return { ...value, index: p[2] };
      }
      return value;
    }),
  );
  assert.deepEqual(
    table.columnParameters,
    c.columnLabels.map((name, i) => ({
      family: 'G2',
      kind: 'class',
      name,
      order: c.classOrders[i],
    })),
  );
  assert.deepEqual(table.rowLabels, c.rowLabels);
  assert.deepEqual(table.columnLabels, c.columnLabels);
  assert.deepEqual(table.classWords, c.classWords);
  assert.deepEqual(table.centralizers, c.centralizers.map(BigInt));
  assert.deepEqual(table.classSizes, c.classSizes.map(BigInt));
  assert.equal(table.order, BigInt(c.order));
  assert.deepEqual(
    table.values.map((row) => row.map((p) => p.toCanonical(c.variables))),
    c.values,
  );
  assert.equal(table.values, table.values);
  for (const [i, row] of table.values.entries()) {
    for (const [j, p] of row.entries()) {
      assert.equal(table.value(i, j), p);
    }
  }
  assert(
    Object.isFrozen(table) && Object.isFrozen(table.values) && table.values.every(Object.isFrozen),
  );
  assert(Object.isFrozen(table.rowParameters) && table.rowParameters.every(Object.isFrozen));
  assert(Object.isFrozen(table.columnParameters) && table.columnParameters.every(Object.isFrozen));
  assert(Object.isFrozen(table.classWords) && table.classWords.every(Object.isFrozen));
  assert(Object.isFrozen(table.rowLabels) && Object.isFrozen(table.columnLabels));
  assert(Object.isFrozen(table.centralizers) && Object.isFrozen(table.classSizes));
  const traces = c.traceValues.map((row) => row.map(polynomial));
  verifyG2Representations(api, parameters, polynomial(c.rootProduct), c.traceWords, traces);
  const positions = new Map(
    c.traceWords.map((word, i) => [H.basis(word).terms[0].word.join(','), i]),
  );
  assert.equal(positions.size, W.order);
  for (const [j, word] of table.classWords.entries()) {
    const i = positions.get(H.basis(word).terms[0].word.join(','));
    assert(i !== undefined);
    for (const [row, values] of table.values.entries()) {
      assert(values[j].equals(traces[row][i]));
    }
  }
  const group = api.heckeCharacterTable(new api.HeckeAlgebra(W, 1));
  assert.deepEqual(
    group.values.map((row) => row.map((p) => p.evaluate({}).toString())),
    c.groupValues,
  );
}

export function verifyHeckeG2Fixtures(api: FixtureAPI): void {
  const f = readFixture(
    'hecke-g2-characters.json',
    new URL('./oracles/hecke-g2-characters.json', import.meta.url),
  );
  verifyHeckeG2Inventory(f);
  for (const c of f.cases) {
    verifyHeckeG2Case(api, c);
  }
}
