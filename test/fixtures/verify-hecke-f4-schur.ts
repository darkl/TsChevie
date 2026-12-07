import assert from 'node:assert/strict';
import type { FixtureAPI } from './FixtureAPI.ts';
import type { OracleFixtureMap } from './OracleFixtureTypes.ts';
import { readFixture } from './FixtureIO.ts';
import { forkRevision, forkUrl } from './verify.ts';

export type F4SchurFixture = OracleFixtureMap['hecke-f4-schur.json'];
export type F4SchurCase = F4SchurFixture['cases'][number];

const characters = readFixture(
  'hecke-f4-characters.json',
  new URL('./oracles/hecke-f4-characters.json', import.meta.url),
);

/** Pin native labels, balanced root models, exact coefficients and trace certificates. */
export function verifyF4SchurInventory(f: F4SchurFixture): void {
  assert.equal(f.source.revision, forkRevision);
  assert.equal(f.source.url, forkUrl);
  assert.equal(f.source.license, 'MIT');
  assert.equal(f.coefficientSchema, 'chevie-exact-multivariate-laurent-v1');
  assert.equal(f.traceFixture, 'hecke-f4-characters.json');
  assert.deepEqual(f.sourceFiles.slice(0, 3), characters.sourceFiles);
  assert.equal(f.sourceFiles[3].path, 'src/tbl/exceptio.jl');
  assert(f.sourceFiles.every((p) => /^[0-9a-f]{64}$/.test(p.sha256)));
  assert.deepEqual(f.coefficientDependency, characters.coefficientDependency);
  assert.deepEqual(f.rowParameters, characters.rowParameters);
  assert.deepEqual(f.rowLabels, characters.rowLabels);
  assert.deepEqual(f.cartan, characters.cartan);
  assert.equal(f.order, '1152');
  assert.equal(f.models.length, 9);
  assert.equal(f.rows.length, 25);
  assert.equal(
    f.models.reduce((n, m) => n + m.factors.length, 0),
    64,
  );
  for (const model of f.models) {
    assert(Number.isSafeInteger(model.coefficient) && model.coefficient !== 0);
    for (const powers of [model.shift, ...model.factors.map((factor) => factor.powers)]) {
      assert.equal(powers.length, 4);
      assert(powers.every(Number.isSafeInteger));
      assert.equal(powers[0] + powers[1], 0);
      assert.equal(powers[2] + powers[3], 0);
    }
    assert(model.factors.every((factor) => [1, 2, 3, 4, 6].includes(factor.order)));
  }
  for (const row of f.rows) {
    assert(Number.isSafeInteger(row.model) && row.model >= 0 && row.model < f.models.length);
    assert.deepEqual([...row.order].sort(), [0, 1, 2, 3]);
  }
  assert.deepEqual(
    f.cases.map((c) => c.name),
    [
      'F4-equal',
      'F4-unequal',
      'F4-swapped',
      'F4-weighted',
      'F4-reverse-weighted',
      'F4-four-roots',
      'F4-normalized',
      'F4-rational',
      'F4-reverse-long-roots',
      'F4-reverse-both-roots',
      'F4-repeated',
      'F4-minus-one',
      'F4-group',
    ],
  );
  assert.equal(
    f.cases.reduce((n, c) => n + c.schurElements.length, 0),
    325,
  );
  assert.equal(
    f.cases.reduce((n, c) => n + c.schurElements.reduce((s, p) => s + p.length, 0), 0),
    11772,
  );
  assert.deepEqual(
    f.cases.filter((c) => c.trace !== undefined).map((c) => c.name),
    ['F4-equal', 'F4-unequal', 'F4-group'],
  );
  for (const c of f.cases) {
    assert.deepEqual(c.rowLabels, f.rowLabels);
    assert.deepEqual(c.rowParameters, f.rowParameters);
    assert.equal(c.schurElements.length, 25);
    if (c.name === 'F4-minus-one' || c.name === 'F4-repeated') {
      assert(c.nativeDirectElements !== undefined);
      assert.equal(c.nativeDirectElements.filter((p) => p === null).length, 22);
      for (const [row, native] of c.nativeDirectElements.entries()) {
        if (native === null) {
          assert.deepEqual(c.schurElements[row], []);
        } else {
          assert.deepEqual(c.schurElements[row], native);
        }
      }
    } else {
      assert.equal(c.nativeDirectElements, undefined);
    }
  }
}

/** Compare every labeled Laurent coefficient, then check the independent character expansion of tau. */
export function verifyF4SchurCase(api: FixtureAPI, f: F4SchurFixture, c: F4SchurCase): void {
  const polynomial = (terms: F4SchurCase['schurElements'][number]) =>
    new api.MultivariateLaurentPolynomial(
      terms.map(([powers, coefficient]) => {
        assert.equal(powers.length, c.variables.length);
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
  assert.deepEqual(table.rowLabels, c.rowLabels);
  assert.deepEqual(
    table.rowParameters,
    c.rowParameters.map((p) => {
      const label = { family: 'F4', kind: 'character', degree: p[0], bInvariant: p[1] };
      if (p.length === 3) {
        return { ...label, index: p[2] };
      }
      return label;
    }),
  );
  const first = table.schurElement(16);
  const actual = table.schurElements;
  assert.equal(first, actual[16]);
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
  for (const [row, value] of actual.entries()) {
    assert.equal(table.schurElement(row), value);
  }

  if (c.name === 'F4-group') {
    assert.deepEqual(
      actual.map((p) => p.evaluate({}).toString()),
      f.groupSchurElements,
    );
    for (const [row, value] of actual.entries()) {
      assert(
        value
          .evaluate({})
          .equals(new api.Rational(BigInt(f.order), BigInt(f.groupDimensions[row]))),
      );
    }
  }

  if (c.trace !== undefined) {
    const oracle = characters.cases.find((record) => record.name === c.name);
    assert(oracle !== undefined);
    assert.deepEqual(c.parameters, oracle.parameters);
    assert.deepEqual(c.variables, oracle.variables);
    assert.deepEqual(table.classWords, c.trace.classWords);
    assert.deepEqual(
      table.values.map((row) => row.map((p) => p.toCanonical(c.variables))),
      oracle.values,
    );
    const denominator = polynomial(c.trace.denominator);
    const cofactors = c.trace.cofactors.map(polynomial);
    assert(!denominator.isZero);
    assert.equal(cofactors.length, actual.length);
    for (const [i, schur] of actual.entries()) {
      // Validate the certificate against computed Schurs before using it as 1/s_i.
      assert(schur.mul(cofactors[i]).equals(denominator));
    }
    for (const [column, word] of table.classWords.entries()) {
      const sum = actual.reduce(
        (value, _, row) => value.add(table.value(row, column).mul(cofactors[row])),
        api.MultivariateLaurentPolynomial.of(0),
      );
      const canonicalTrace = H.T(word).coefficient([]);
      assert(
        sum.equals(denominator.mul(canonicalTrace)),
        'Canonical trace at class word ' + word.join(','),
      );
    }
  }
}

/** Run all stored F4 parameter cases through the supplied source or installed public API. */
export function verifyF4SchurFixtures(api: FixtureAPI): void {
  const f = readFixture(
    'hecke-f4-schur.json',
    new URL('./oracles/hecke-f4-schur.json', import.meta.url),
  );
  verifyF4SchurInventory(f);
  for (const c of f.cases) {
    verifyF4SchurCase(api, f, c);
  }
}
