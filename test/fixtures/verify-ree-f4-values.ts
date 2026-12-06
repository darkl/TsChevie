import type { OracleFixtureMap } from './OracleFixtureTypes.ts';
import type { FixtureAPI } from './FixtureAPI.ts';
import { readFixture } from './FixtureIO.ts';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { forkRevision, forkUrl } from './verify.ts';
import { canonicalPolynomial } from './canonical.ts';
import { canonicalReePolynomial, reeLocalValues } from './verify-ree-f4-green.ts';
import { exactReeICCMatrix, reeNumericCoordinates } from './verify-ree-f4-icc.ts';
import { reeF4Input } from './verify-ree-f4-classes.ts';

export function verifyReeValueInventory(fixture: OracleFixtureMap['ree-f4-values.json']) {
  assert.equal(fixture.schema, 'chevie-ree-f4-values-v1');
  assert.equal(fixture.source.revision, forkRevision);
  assert.equal(fixture.source.url, forkUrl);
  assert.equal(fixture.source.license, 'MIT');
  assert.equal(fixture.polynomialSchema, 'chevie-cyclotomic-half-laurent-v1');
  assert.deepEqual(fixture.sourceFiles, [
    {
      path: 'src/Ucl.jl',
      sha256: '618b8fe2489509541b5476664c4d406044bfc7d95ab584fa0dc87a99e155c2bf',
    },
    {
      path: 'src/Uch.jl',
      sha256: '68e70092f3c80ebbe1f1ce865f017a5a41cef2c21e3b3e455024622fbbc10334',
    },
    {
      path: 'src/Families.jl',
      sha256: 'fb27d98bd75ec026e8500a7c9a733c191af4c4be17fd14f8d6fa26109c56d68b',
    },
    {
      path: 'src/tbl/weyl2f4.jl',
      sha256: 'cf215602577afa04b7b284ff285fe1d78202db235f372324ee57296748294aa0',
    },
  ]);
  assert.equal(fixture.cyclotomicOrder, 8);
  assert.deepEqual(fixture.cyclotomicModulus, ['1', '0', '0', '0', '1']);
  const green = readFixture('ree-f4-icc.json', new URL('./oracles/ree-f4-icc.json', import.meta.url));
  const characters = readFixture('ree-f4-characters.json', new URL('./oracles/ree-f4-characters.json', import.meta.url));
  assert.equal(fixture.cases.length, 5);
  for (const [i, c] of fixture.cases.entries()) {
    const old = green.cases[i];
    for (const key of [
      'frame',
      'permutation',
      'simpleRoots',
      'simpleCoroots',
      'canonicalRoots',
      'components',
      'springerSeries',
      'columnNames',
      'rationalClasses',
      'localSystems',
      'classSizes',
    ] as const) {
      assert.deepEqual(c[key], old[key], key);
    }
    assert.deepEqual(
      c.rowNames,
      characters.cases[i].characters.map((x) => x.name),
    );
    assert.deepEqual(c.springerAlmostCharacterRows, [
      [0, 1, 2, 3, 4, 18, 19, 6, 8, 9, 7],
      [16],
      [11, 12, 14],
      [10],
      [13],
      [20],
      [15],
    ]);
    for (const matrix of [c.unipotent, c.localUnipotent]) {
      assert.equal(matrix.length, 21);
      assert(matrix.every((r) => r.length === 19));
    }
    assert.deepEqual(
      c.specializations.map((s) => s.fieldSize),
      [2, 8, 32, 128],
    );
  }
  const gap = fixture.gapControl;
  assert.equal(gap.table, "2F4(2)'.2");
  assert.equal(gap.sha256, 'c98913edec288dfcc671ea20a1beb48099ed63595fd1cc5e871b447db96fc8c2');
  assert.equal(gap.comparedEntries, 399);
  assert.equal(
    gap.comparedMatrixSha256,
    '7dbf381176eade2ae7050674570d08f488db317d8009f19fcfd69853083e85fd',
  );
  assert.equal(new Set(gap.rowIndices).size, 21);
  assert.equal(new Set(gap.columnIndices).size, 19);
  assert.equal(gap.rowIndices[0], 0);
  assert.equal(gap.rowIndices[10], 1);
  assert.deepEqual(gap.elementOrders.slice(17), [4, 4]);
  assert.deepEqual(gap.centralizers.slice(17), [1280, 1280]);
  assert.deepEqual(gap.squareColumns.slice(17), [1, 1]);
}

export function verifyReeValueCase(api: FixtureAPI, entry: OracleFixtureMap['ree-f4-values.json']['cases'][number]) {
  const input = reeF4Input(api, entry);
  const uc = api.unipotentClasses(input);
  const table = api.unipotentValues(uc, { exact: true });
  assert.equal(table.uc, uc);
  assert.equal(table.uc.frobeniusIsogeny, input);
  assert.deepEqual(table.rowNames, entry.rowNames);
  assert.deepEqual(table.columnNames, entry.columnNames);
  assert.deepEqual(table.classes, entry.rationalClasses);
  assert.deepEqual(
    table.rowPartitions,
    Array.from({ length: 21 }, () => []),
  );
  exactReeICCMatrix(api, table.scalar, entry.unipotent);
  const local = reeLocalValues(api, entry, table);
  exactReeICCMatrix(api, local, entry.localUnipotent);
  assert.deepEqual(table.cardClass.map(canonicalPolynomial), entry.classSizes);
  assert(Object.isFrozen(table) && Object.isFrozen(table.scalar));
  assert(table.scalar.every(Object.isFrozen));
  const catalog = api.unipotentCharacters(input);
  for (const [i, record] of catalog.characters.entries()) {
    assert.deepEqual(table.scalar[i][0].toCanonical(16), record.degree.toCanonical(16));
  }
  for (const sample of entry.specializations) {
    const numeric = table.specialize(sample.fieldSize);
    const values = numeric.scalar.map((row) => row.map((x) => reeNumericCoordinates(api, x)));
    assert.deepEqual(values, sample.unipotent);
    assert.deepEqual(numeric.cardClass.map(String), sample.classSizes);
    assert.deepEqual(
      local.map((row) => row.map((p) => reeNumericCoordinates(api, p.evaluate(sample.fieldSize)))),
      sample.localUnipotent,
    );
    const direct = api.unipotentValues(input, sample.fieldSize, { exact: true });
    assert.deepEqual(
      direct.scalar.map((row) => row.map((x) => reeNumericCoordinates(api, x))),
      sample.unipotent,
    );
  }
  return {
    polynomials: 21 * 19 * 2 + 19,
    coefficients: [
      ...entry.unipotent.flat(),
      ...entry.localUnipotent.flat(),
      ...entry.classSizes,
    ].reduce((n, p) => n + p.length, 0),
  };
}

// Himstedt arXiv:0910.1991v1, Table A.1: q there is v=sqrt(Q).
// Set epsilon4=-i on the preferred c1,11 and c1,3 representatives;
// inverse representatives give the conjugate choice. The two series must
// use the same epsilon4 in both formulas, including the degree 1728 pair.
export function verifyReeHimstedt(api: FixtureAPI) {
  const input = api.rootdatum('2F4');
  const table = api.unipotentValues(input, { exact: true });
  const C = api.CyclotomicNumber;
  const root2 = C.rootOfUnity(8).add(C.rootOfUnity(8, -1));
  const phase = C.rootOfUnity(4, 3);
  const half = new api.Rational(1, 2);
  const negativeReal = new api.CyclotomicHalfPolynomial([root2.mul(half).neg()], 0.5);
  const short = table.columnNames.indexOf('F4(a2)_(1)');
  const long = table.columnNames.indexOf('(B2)2');
  assert(short >= 0 && long >= 0);
  for (const [name, sign] of [
    ['^2B2[1,3]:2', 1],
    ['^2B2[1,5]:2', -1],
  ] as const) {
    const row = table.rowNames.indexOf(name);
    const expected = negativeReal.add(new api.CyclotomicHalfPolynomial([phase.mul(sign)], 1));
    assert.deepEqual(table.scalar[row][short].toCanonical(8), expected.toCanonical(8));
    assert.deepEqual(
      table.scalar[row][short + 1].toCanonical(8),
      negativeReal.add(new api.CyclotomicHalfPolynomial([phase.mul(-sign)], 1)).toCanonical(8),
    );
  }
  for (const [name, sign] of [
    ['^2B2[1,3]:11', 1],
    ['^2B2[1,5]:11', -1],
  ] as const) {
    const row = table.rowNames.indexOf(name);
    const expected = new api.CyclotomicHalfPolynomial([phase.mul(root2).mul(half).mul(sign)], 4.5);
    assert.deepEqual(table.scalar[row][long].toCanonical(8), expected.toCanonical(8));
    assert.deepEqual(table.scalar[row][long + 1].toCanonical(8), expected.scale(-1).toCanonical(8));
  }
}

export function verifyReeGAPBoundary(api: FixtureAPI, fixture: OracleFixtureMap['ree-f4-values.json']) {
  const table = api.unipotentValues(api.rootdatum('2F4'), 2, { exact: true });
  const matrix = table.scalar.map((row) => row.map((x) => reeNumericCoordinates(api, x)));
  assert.equal(
    createHash('sha256').update(JSON.stringify(matrix)).digest('hex'),
    fixture.gapControl.comparedMatrixSha256,
  );
  const sign = table.rowNames.indexOf('^2F4^3[-1]');
  assert.deepEqual(
    matrix[sign].map((x) => x[0]),
    [
      '1',
      '1',
      '1',
      '1',
      '-1',
      '1',
      '1',
      '-1',
      '-1',
      '1',
      '1',
      '1',
      '-1',
      '-1',
      '-1',
      '1',
      '1',
      '-1',
      '-1',
    ],
  );
  for (const j of [17, 18]) {
    assert.equal(35942400n / table.cardClass[j], 1280n);
  }
  const i = table.rowNames.indexOf('^2B2[1,3]:11');
  const j = table.rowNames.indexOf('^2B2[1,5]:11');
  assert.deepEqual(
    [matrix[i][17], matrix[i][18], matrix[j][17], matrix[j][18]],
    [
      ['0', '0', '-16', '0'],
      ['0', '0', '16', '0'],
      ['0', '0', '16', '0'],
      ['0', '0', '-16', '0'],
    ],
  );
}

export function verifyReeValueFixtures(api: FixtureAPI) {
  const fixture = readFixture('ree-f4-values.json', new URL('./oracles/ree-f4-values.json', import.meta.url));
  verifyReeValueInventory(fixture);
  const count = { cases: 0, polynomials: 0, coefficients: 0 };
  for (const entry of fixture.cases) {
    const result = verifyReeValueCase(api, entry);
    count.cases++;
    count.polynomials += result.polynomials;
    count.coefficients += result.coefficients;
  }
  verifyReeHimstedt(api);
  verifyReeGAPBoundary(api, fixture);
  return count;
}
