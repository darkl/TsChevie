import assert from 'node:assert/strict';
import type { FixtureAPI } from './FixtureAPI.ts';
import { readFixture } from './FixtureIO.ts';
import type { OracleFixtureMap } from './OracleFixtureTypes.ts';
import { verifyF4ClassCase } from './verify-f4-class-metadata.ts';
import { forkRevision, forkUrl } from './verify.ts';

export function verifyF4BadClassInventory(fixture: OracleFixtureMap['f4-bad-class-metadata.json']) {
  assert.equal(fixture.schema, 'chevie-f4-bad-class-metadata-v1');
  assert.equal(fixture.source.revision, forkRevision);
  assert.equal(fixture.source.url, forkUrl);
  assert.equal(fixture.source.license, 'MIT');
  const expected = [];

  for (const p of [3, 2]) {
    for (const [frame, permutation] of [
      ['adjoint', [0, 1, 2, 3]],
      ['adjoint', [3, 1, 0, 2]],
      ['adjoint', [3, 2, 1, 0]],
      ['simply-connected', [0, 1, 2, 3]],
      ['central-torus', [1, 0, 3, 2]],
      ['shear', [2, 0, 3, 1]],
    ] as const) {
      expected.push(`${frame}:${permutation}:${p}`);
    }
  }

  assert.deepEqual(
    fixture.cases.map((c) => `${c.frame}:${c.permutation}:${c.characteristic}`),
    expected,
  );

  for (const entry of fixture.cases) {
    let count = 16;
    let columns = 28;
    let blocks = [25, 1, 1, 1];
    let order = 3;
    let modulus: string[] = ['1', '1', '1'];

    if (entry.characteristic === 2) {
      count = 20;
      columns = 35; // Geck section 4.1, independently citing Shinoda Theorem 2.1.
      blocks = [25, 1, 5, 1, 1, 1, 1];
      order = 4;
      modulus = ['1', '0', '1'];
    }

    assert.equal(entry.classes.length, count);
    assert.equal(entry.components.length, count);
    assert.equal(entry.weightedDynkin.length, count);
    assert.equal(entry.metadata.rationalClasses.length, columns);
    assert.equal(entry.metadata.rationalClassNames.length, columns);
    assert.equal(entry.coefficientOrder, order);
    assert.deepEqual(entry.coefficientModulus, modulus);
    assert.deepEqual(
      entry.metadata.springerSeries.map((s) => s.localSystems.length),
      blocks,
    );
    const all = entry.classes.flatMap((c, i) =>
      c.componentCharacterNames.map((_, a) => `${i}:${a}`),
    );
    assert.deepEqual(
      entry.metadata.springerSeries
        .flatMap((s) => s.localSystems.map((pair) => pair.join(':')))
        .sort(),
      all.sort(),
    );
    assert.deepEqual(
      entry.metadata.springerSeries[0].characterNames,
      entry.weylCharacters.map((c) => c.kondo),
    );
    assert.deepEqual(
      entry.fields.map((f) => f.fieldSize),
      [entry.characteristic, entry.characteristic ** 2, entry.characteristic ** 3],
    );

    for (const field of entry.fields) {
      assert.deepEqual(field.metadata, entry.metadata);
    }
  }
}

function rational(api: FixtureAPI, value: string) {
  const [n, d = '1'] = value.split('/');
  return new api.Rational(BigInt(n), BigInt(d));
}

export function f4ComponentCoefficient(
  api: FixtureAPI,
  coordinates: readonly string[],
  entry: Pick<OracleFixtureMap['f4-bad-class-metadata.json']['cases'][number], 'coefficientOrder'>,
) {
  assert.equal(coordinates.length, 2);
  const value = new api.CyclotomicNumber(
    entry.coefficientOrder,
    coordinates.map((x) => rational(api, x)),
  );
  assert.deepEqual(value.toCanonical(entry.coefficientOrder), coordinates);
  return value;
}

export function verifyF4BadComponents(
  api: FixtureAPI,
  entry: OracleFixtureMap['f4-bad-class-metadata.json']['cases'][number],
) {
  let coefficients = 0;

  for (const [i, component] of entry.components.entries()) {
    const order = entry.classes[i].componentGroupOrder;
    const rows = component.characters.map((row) =>
      row.map((c) => f4ComponentCoefficient(api, c, entry)),
    );
    assert.equal(
      component.classSizes.reduce((n, size) => n + size, 0),
      order,
    );
    assert.equal(
      component.elementOrderCounts.reduce((n, [, count]) => n + count, 0),
      order,
    );
    coefficients += rows.reduce((n, row) => n + row.length, 0);

    for (const [a, row] of rows.entries()) {
      for (const [b, other] of rows.entries()) {
        const inner = row.reduce(
          (sum, x, j) => sum.add(x.mul(other[j].conjugate()).mul(component.classSizes[j])),
          api.CyclotomicNumber.of(0),
        );
        let expected = 0;

        if (a === b) {
          expected = order;
        }

        assert(inner.equals(expected));
      }
    }
  }

  const regular = entry.classes.findIndex((c) => c.name === 'F4');
  const component = entry.components[regular];
  const n = entry.classes[regular].componentGroupOrder;
  assert.deepEqual(
    component.generatorPowers,
    Array.from({ length: n }, (_, i) => i),
  );

  for (let a = 0; a < n; a++) {
    for (let b = 0; b < n; b++) {
      assert.deepEqual(
        component.characters[a][b],
        api.CyclotomicNumber.rootOfUnity(n, a * b).toCanonical(entry.coefficientOrder),
      );
    }
  }

  return coefficients;
}

export function verifyF4BadClassCase(
  api: FixtureAPI,
  entry: OracleFixtureMap['f4-bad-class-metadata.json']['cases'][number],
) {
  const result = verifyF4ClassCase(api, entry);
  return { ...result, coefficients: verifyF4BadComponents(api, entry) };
}

export function verifyF4BadClassFixtures(api: FixtureAPI) {
  const fixture = readFixture(
    'f4-bad-class-metadata.json',
    new URL('./oracles/f4-bad-class-metadata.json', import.meta.url),
  );
  verifyF4BadClassInventory(fixture);
  const results = fixture.cases.map((entry) => verifyF4BadClassCase(api, entry));
  return {
    cases: results.length,
    classes: results.reduce((n, x) => n + x.classes, 0),
    rationalColumns: results.reduce((n, x) => n + x.rationalColumns, 0),
    localSystems: results.reduce((n, x) => n + x.localSystems, 0),
    fields: results.reduce((n, x) => n + x.fields, 0),
    coefficients: results.reduce((n, x) => n + x.coefficients, 0),
  };
}
