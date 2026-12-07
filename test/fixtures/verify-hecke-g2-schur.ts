import assert from 'node:assert/strict';
import type { HeckeCharacterTableOptions } from '../../src/hecke/index.js';
import type { FixtureAPI } from './FixtureAPI.ts';
import type { OracleFixtureMap } from './OracleFixtureTypes.ts';
import { readFixture } from './FixtureIO.ts';
import { verifySchurTraceIdentity } from './HeckeSchurTrace.ts';
import { forkRevision, forkUrl } from './verify.ts';

export type G2SchurCase = OracleFixtureMap['hecke-g2-schur.json']['cases'][number];
const characters = readFixture(
  'hecke-g2-characters.json',
  new URL('./oracles/hecke-g2-characters.json', import.meta.url),
);

export function verifyG2SchurInventory(f: OracleFixtureMap['hecke-g2-schur.json']): void {
  assert.equal(f.source.revision, forkRevision);
  assert.equal(f.source.url, forkUrl);
  assert.equal(f.source.license, 'MIT');
  assert.equal(f.coefficientSchema, 'chevie-exact-multivariate-laurent-v1');
  assert.equal(f.traceFixture, 'hecke-g2-characters.json');
  assert.deepEqual(f.sourceFiles, characters.sourceFiles);
  assert.deepEqual(f.coefficientDependency, characters.coefficientDependency);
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
      'G2-equal-root-hint',
      'G2-group',
      'G2-minus-one',
      'G2-repeated',
    ],
  );
  assert.equal(
    f.cases.reduce((n, c) => n + c.schurElements.length, 0),
    78,
  );
  assert.equal(
    f.cases.reduce((n, c) => n + c.schurElements.reduce((s, p) => s + p.length, 0), 0),
    478,
  );
  assert.deepEqual(
    f.cases.flatMap((c) => {
      if (c.traceCase === undefined) {
        return [];
      }
      return [c.traceCase];
    }),
    ['G2-equal', 'G2-unequal', 'G2-four-roots', 'G2-normalized', 'G2-group'],
  );
  for (const c of f.cases) {
    if (c.name === 'G2-minus-one' || c.name === 'G2-repeated') {
      assert.deepEqual(c.nativeDirectElements, [
        null,
        null,
        null,
        null,
        [[[], '-18']],
        [[[], '-2']],
      ]);
      assert.deepEqual(c.schurElements, [[], [], [], [], [[[], '-18']], [[[], '-2']]]);
    } else {
      assert.equal(c.nativeDirectElements, undefined);
    }
  }
}

/** Compare exact Schur coefficients in native label order and both public access paths. */
export function verifyG2SchurCase(api: FixtureAPI, c: G2SchurCase): void {
  const polynomial = (terms: G2SchurCase['schurElements'][number]) =>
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
    c.parameters.map((pair) => [polynomial(pair[0]), polynomial(pair[1])] as const),
  );
  let options: HeckeCharacterTableOptions = {};
  if (c.explicitRootProduct !== undefined) {
    options = { rootProduct: polynomial(c.explicitRootProduct) };
  }
  const table = new api.HeckeCharacterTable(H, options);
  assert.equal(table.algebra, H);
  assert.equal(table.family, 'G2');
  assert.deepEqual(table.rowLabels, c.rowLabels);
  assert.deepEqual(
    table.rowParameters.map((p) => {
      assert(p.family === 'G2' && p.kind === 'character');
      if (p.index === undefined) {
        return [p.degree, p.bInvariant];
      }
      return [p.degree, p.bInvariant, p.index];
    }),
    c.rowParameters,
  );
  const first = table.schurElement(0);
  const actual = table.schurElements;
  assert.equal(first, actual[0]);
  assert.equal(actual, table.schurElements);
  assert(Object.isFrozen(actual));
  assert.deepEqual(
    actual.map((p) => p.toCanonical(c.variables)),
    c.schurElements,
  );
  assert.deepEqual(
    api.schurElements(H, options).map((p) => p.toCanonical(c.variables)),
    c.schurElements,
  );
  for (const [row, value] of actual.entries()) {
    assert.equal(table.schurElement(row), value);
  }
  const ordinary = api.schurElements(new api.HeckeAlgebra(W, 1));
  assert.deepEqual(
    ordinary.map((p) => p.evaluate({}).toString()),
    c.groupSchurElements,
  );
  for (let row = 0; row < ordinary.length; row++) {
    assert.equal(
      new api.Rational(BigInt(c.order), BigInt(c.groupDimensions[row])).toString(),
      c.groupSchurElements[row],
    );
  }
  if (c.traceCase !== undefined) {
    const oracle = characters.cases.find((record) => record.name === c.traceCase);
    assert(oracle !== undefined);
    // A trace link is valid only at identical labeled parameters and root choice.
    assert.deepEqual(c.variables, oracle.variables);
    assert.deepEqual(c.parameters, oracle.parameters);
    assert.deepEqual(c.rowLabels, oracle.rowLabels);
    assert.deepEqual(c.rowParameters, oracle.rowParameters);
    assert.deepEqual(c.rootProduct, oracle.rootProduct);
    assert.deepEqual(c.explicitRootProduct, oracle.explicitRootProduct);
    const traces = oracle.traceValues.map((row) => row.map(polynomial));
    assert.equal(oracle.traceWords.length, W.order);
    verifySchurTraceIdentity(api, actual, traces, oracle.traceWords);
    verifySchurTraceIdentity(api, actual, table.values, table.classWords);
    assert.deepEqual(
      table.values.map((row) => row.map((p) => p.toCanonical(c.variables))),
      oracle.values,
    );
  }
}

export function verifyG2SchurFixtures(api: FixtureAPI): void {
  const f = readFixture(
    'hecke-g2-schur.json',
    new URL('./oracles/hecke-g2-schur.json', import.meta.url),
  );
  verifyG2SchurInventory(f);
  for (const c of f.cases) {
    verifyG2SchurCase(api, c);
  }
}
