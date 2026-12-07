import assert from 'node:assert/strict';
import type { FixtureAPI } from './FixtureAPI.ts';
import type { OracleFixtureMap } from './OracleFixtureTypes.ts';
import { readFixture } from './FixtureIO.ts';
import { verifySchurTraceIdentity } from './HeckeSchurTrace.ts';
import { forkRevision, forkUrl } from './verify.ts';

type SchurDCase = OracleFixtureMap['hecke-type-d-schur.json']['cases'][number];
type ExactPolynomial = InstanceType<FixtureAPI['MultivariateLaurentPolynomial']>;

export function verifySchurDInventory(f: OracleFixtureMap['hecke-type-d-schur.json']): void {
  assert.equal(f.source.revision, forkRevision);
  assert.equal(f.source.url, forkUrl);
  assert.equal(f.source.license, 'MIT');
  assert.equal(f.coefficientSchema, 'chevie-exact-multivariate-laurent-v1');
  assert.deepEqual(
    f.sourceFiles.map((p) => p.path),
    [
      'src/HeckeAlgebras.jl',
      'src/Symbols.jl',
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
      'D4-q',
      'D5-q',
      'D6-q',
      'D7-q',
      'D8-q',
      'D4-general',
      'D6-general',
      'D4-normalized',
      'D4-rational',
      'D4-group',
      'D4-minus-one',
    ],
  );
  assert.equal(
    f.cases.reduce((n, c) => n + c.schurElements.length, 0),
    325,
  );
  assert.equal(
    f.cases.reduce((n, c) => n + c.schurElements.reduce((s, p) => s + p.length, 0), 0),
    6195,
  );
  assert.equal(
    f.cases.reduce((n, c) => n + c.traceWords.length, 0),
    576,
  );
  assert.equal(
    f.cases.reduce((n, c) => n + c.traceValues.reduce((s, row) => s + row.length, 0), 0),
    7488,
  );
  for (const c of f.cases) {
    if (c.name === 'D4-minus-one') {
      assert.equal(c.construction, 'generic-laurent-at-minus-one');
      assert.deepEqual(
        c.directSpecializationElements,
        c.rowLabels.map((label) => {
          if (label === '1.21') {
            return [[[], '-8']];
          }
          return null;
        }),
      );
      assert.deepEqual(
        c.schurElements,
        c.rowLabels.map((label) => {
          if (label === '1.21') {
            return [[[], '-8']];
          }
          return [];
        }),
      );
    } else {
      assert.equal(c.construction, 'direct');
    }
  }
}

/** Compare exact D Schur vectors in native split-label order and certify the standard trace. */
export function verifySchurDCase(api: FixtureAPI, c: SchurDCase): void {
  const polynomial = (terms: SchurDCase['schurElements'][number]): ExactPolynomial =>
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
  const first = table.schurElement(0);
  const actual = table.schurElements;
  assert.equal(table.algebra, H);
  assert.equal(table.family, 'D');
  assert.deepEqual(
    table.rowParameters.map((p) => {
      assert(p.family === 'D');
      if (p.degeneracy === undefined) {
        return { bipartition: p.bipartition };
      }
      return { bipartition: p.bipartition, degeneracy: p.degeneracy };
    }),
    c.rowParameters,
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
    group.map((p) => p.evaluate({}).toString()),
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
    const traces = c.traceValues.map((row) => row.map(polynomial));
    verifySchurTraceIdentity(api, actual, traces, c.traceWords);
    verifySchurTraceIdentity(api, actual, table.values, table.classWords);

    // Match actual basis elements, rather than spellings of their reduced words.
    const key = (word: readonly number[]): string => H.basis(word).terms[0].word.join(',');
    const positions = new Map(c.traceWords.map((word, i) => [key(word), i]));
    assert.equal(positions.size, W.order);
    for (const [j, word] of table.classWords.entries()) {
      const index = positions.get(key(word));
      assert(index !== undefined);
      for (let i = 0; i < actual.length; i++) {
        assert.deepEqual(table.value(i, j).toCanonical(c.variables), c.traceValues[i][index]);
      }
    }
  }
}

export function verifySchurDFixtures(api: FixtureAPI): void {
  const f = readFixture(
    'hecke-type-d-schur.json',
    new URL('./oracles/hecke-type-d-schur.json', import.meta.url),
  );
  verifySchurDInventory(f);
  for (const c of f.cases) {
    verifySchurDCase(api, c);
  }
}
