import assert from 'node:assert/strict';
import type { CanonicalPolynomialInput } from './canonical.ts';
import { canonicalPolynomial } from './canonical.ts';
import type { FixtureAPI } from './FixtureAPI.ts';
import { readFixture } from './FixtureIO.ts';
import type { OracleFixtureMap } from './OracleFixtureTypes.ts';
import { forkRevision, forkUrl } from './verify.ts';

export function verifyF4GreenInventory(fixture: OracleFixtureMap['f4-green-icc.json']) {
  assert.equal(fixture.schema, 'chevie-f4-green-icc-v1');
  assert.equal(fixture.source.revision, forkRevision);
  assert.equal(fixture.source.url, forkUrl);
  assert.equal(fixture.source.license, 'MIT');
  assert.equal(fixture.polynomialSchema, 'chevie-exact-laurent-v1');
  assert.deepEqual(fixture.sourceOverlay, {
    path: 'scripts/oracles/patches/chevie-jl-exact-x-table.patch',
    sha256: 'c8c1a3fe1406bf73c625729df5473f3493b2b228b24f9b7d4e010aeed256e678',
    uclSha256: '618b8fe2489509541b5476664c4d406044bfc7d95ab584fa0dc87a99e155c2bf',
  });
  assert.deepEqual(fixture.coefficientBasis, ['1', 'zeta3']);
  const cases = [0, 5, 7, 11].map((p) => `adjoint:0,1,2,3:${p}`);
  cases.push(
    'adjoint:3,1,0,2:5',
    'adjoint:3,2,1,0:5',
    'simply-connected:0,1,2,3:5',
    'central-torus:1,0,3,2:7',
    'shear:2,0,3,1:11',
  );
  assert.deepEqual(
    fixture.cases.map((c) => `${c.frame}:${c.permutation.join(',')}:${c.characteristic}`),
    cases,
  );
  const weyl = fixture.weyl;
  assert.equal(weyl.order, '1152');
  assert.equal(weyl.characters.length, 25);
  assert.equal(weyl.classNames.length, 25);
  assert.equal(weyl.fakeDegrees.length, 25);
  assert.equal(
    weyl.classSizes.reduce((sum, n) => sum + BigInt(n), 0n),
    1152n,
  );
  for (const [i, row] of weyl.characters.entries()) {
    assert.equal(row.length, 25);
    for (const [j, other] of weyl.characters.entries()) {
      const inner = row.reduce(
        (sum, x, c) => sum + BigInt(x) * BigInt(other[c]) * BigInt(weyl.classSizes[c]),
        0n,
      );
      let expected = 0n;
      if (i === j) {
        expected = 1152n;
      }
      assert.equal(inner, expected);
    }
  }
  for (const c of fixture.cases) {
    assert.equal(c.classes.length, 16);
    assert.equal(c.rationalClasses.length, 26);
    assert.equal(c.localSystems.length, 26);
    assert.equal(c.green.length, 26);
    assert.equal(c.localGreen.length, 26);
    assert.equal(c.classSizes.length, 26);
    assert.deepEqual(
      c.springerSeries.map((s) => s.localSystems.length),
      [25, 1],
    );
    assert.deepEqual(
      c.icc.map((s) => s.localSystems.length),
      [25, 1],
    );
    assert.deepEqual(c.icc[1].localSystems, [[10, 0]]);
    assert.deepEqual(c.icc[1].scalar, [[[[0, '1', '0']]]]);
    assert.deepEqual(c.icc[1].L, [[[[12, '1', '0']]]]);
    assert.deepEqual(c.icc[1].omega, c.icc[1].L);
    for (const matrix of [
      c.green,
      c.localGreen,
      ...c.icc.flatMap((s) => [s.scalar, s.L, s.omega]),
    ]) {
      assert(matrix.every((row) => row.length === matrix.length));
      for (const p of matrix.flat()) {
        assert.deepEqual(canonicalPolynomial(p), p);
        assert(p.every(([, , b]) => b === '0'));
      }
    }
  }
}

export function f4GreenInput(
  api: FixtureAPI,
  entry: Pick<
    OracleFixtureMap['f4-green-icc.json']['cases'][number],
    'simpleRoots' | 'simpleCoroots' | 'characteristic'
  >,
) {
  return api.unipotentClasses(
    new api.RootDatum(entry.simpleRoots, entry.simpleCoroots),
    entry.characteristic,
  );
}

function exactMatrix(
  actual: readonly (readonly CanonicalPolynomialInput[])[],
  expected: [number, string, string][][][],
) {
  assert.equal(actual.length, expected.length);
  for (const [i, row] of actual.entries()) {
    assert.equal(row.length, expected[i].length);
    for (const [j, value] of row.entries()) {
      assert.deepEqual(
        canonicalPolynomial(value),
        canonicalPolynomial(expected[i][j]),
        `entry ${i},${j}`,
      );
    }
  }
}

function fraction(api: FixtureAPI, text: string) {
  const [n, d = '1'] = text.split('/');
  return new api.Rational(BigInt(n), BigInt(d));
}

// Inverse ordinary component-character transform. Class-size weights matter for S4.
export function f4LocalValues(
  api: FixtureAPI,
  entry: Pick<
    OracleFixtureMap['f4-green-icc.json']['cases'][number],
    'localSystems' | 'rationalClasses' | 'components' | 'classes'
  >,
  table: import('../../src/index.js').SymbolicValueTable,
) {
  return table.scalar.map((row) =>
    entry.localSystems.map(([c, a]) => {
      const component = entry.components[c];
      const sums = new Map<number, import('../../src/index.js').Rational>();
      for (const [j, [support, representative]] of entry.rationalClasses.entries()) {
        if (support !== c) {
          continue;
        }
        const weight = new api.Rational(
          BigInt(component.characters[a][representative]) *
            BigInt(component.classSizes[representative]),
          BigInt(entry.classes[c].componentGroupOrder),
        );
        for (const [exponent, coefficient, b] of canonicalPolynomial(row[j])) {
          assert.equal(b, '0');
          const prior = sums.get(exponent) ?? new api.Rational(0);
          sums.set(exponent, prior.add(fraction(api, coefficient).mul(weight)));
        }
      }
      return canonicalPolynomial(
        [...sums].map(([exponent, coefficient]) => [exponent, String(coefficient), '0']),
      );
    }),
  );
}

export function verifyF4GreenCase(
  api: FixtureAPI,
  entry: OracleFixtureMap['f4-green-icc.json']['cases'][number],
) {
  const uc = f4GreenInput(api, entry);
  const table = api.greenTable(uc);
  assert.equal(table.uc, uc);
  assert.deepEqual(table.rowNames, entry.rowNames);
  assert.deepEqual(table.columnNames, entry.columnNames);
  assert.deepEqual(table.classes, entry.rationalClasses);
  assert.deepEqual(uc.classes, entry.classes);
  assert.deepEqual(uc.springerSeries, entry.springerSeries);
  exactMatrix(table.scalar, entry.green);
  exactMatrix(f4LocalValues(api, entry, table), entry.localGreen);
  assert.deepEqual(
    table.cardClass.map(canonicalPolynomial),
    entry.classSizes.map(canonicalPolynomial),
  );
  assert(Object.isFrozen(table));
  assert(Object.isFrozen(table.scalar));
  assert(table.scalar.every(Object.isFrozen));
  for (const expected of entry.specializations) {
    const actual = table.specialize(expected.fieldSize);
    assert.deepEqual(
      actual.scalar.map((row) => row.map(String)),
      expected.green,
    );
    assert.deepEqual(actual.cardClass.map(String), expected.classSizes);
    assert.deepEqual(api.greenTable(uc, expected.fieldSize).scalar, actual.scalar);
  }
  return {
    polynomials:
      entry.green.flat().length + entry.localGreen.flat().length + entry.classSizes.length,
    coefficients: [...entry.green.flat(), ...entry.localGreen.flat(), ...entry.classSizes].reduce(
      (n, p) => n + p.length,
      0,
    ),
  };
}

export function verifyF4ICCSeries(
  api: FixtureAPI,
  entry: Pick<
    OracleFixtureMap['f4-green-icc.json']['cases'][number],
    'simpleRoots' | 'simpleCoroots' | 'characteristic'
  > & { readonly icc: readonly { readonly series: number }[] },
  expected:
    | (
        | {
            L: Array<Array<Array<[number, string, string]>>>;
            blocks: Array<Array<number>>;
            centralCharacter: Array<never>;
            columnNames: Array<string>;
            dimBu: Array<number>;
            levi: Array<number>;
            localSystems: Array<[number, number]>;
            omega: Array<Array<Array<[number, string, string]>>>;
            relativeCartan: Array<Array<number>>;
            relativeRank: number;
            rowNames: Array<string>;
            scalar: Array<Array<Array<[number, string, string]>>>;
            series: number;
            specializations: Array<{
              L: Array<Array<string>>;
              fieldSize: number;
              omega: Array<Array<string>>;
              scalar: Array<Array<string>>;
            }>;
          }
        | {
            L: Array<Array<Array<[number, string, string]>>>;
            blocks: Array<Array<number>>;
            centralCharacter: Array<never>;
            columnNames: Array<string>;
            dimBu: Array<number>;
            levi: Array<number>;
            localSystems: Array<[number, number]>;
            omega: Array<Array<Array<[number, string, string]>>>;
            relativeCartan: Array<number>;
            relativeRank: number;
            rowNames: Array<string>;
            scalar: Array<Array<Array<[number, string, string]>>>;
            series: number;
            specializations: Array<{
              L: Array<Array<string>>;
              fieldSize: number;
              omega: Array<Array<string>>;
              scalar: Array<Array<string>>;
            }>;
          }
      )
    | {
        L: Array<Array<Array<[number, string, string]>>>;
        blocks: Array<Array<number>>;
        centralCharacter: Array<never>;
        columnNames: Array<string>;
        dimBu: Array<number>;
        levi: Array<number>;
        localSystems: Array<[number, number]>;
        omega: Array<Array<Array<[number, string, string]>>>;
        relativeCartan: Array<Array<number>>;
        relativeRank: number;
        rowNames: Array<string>;
        scalar: Array<Array<Array<[number, string, string]>>>;
        series: number;
        specializations: Array<{
          L: Array<Array<string>>;
          fieldSize: number;
          omega: Array<Array<string>>;
          scalar: Array<Array<string>>;
        }>;
      },
) {
  const uc = f4GreenInput(api, entry);
  const table = api.iccTable(uc, expected.series);
  assert.equal(table.uc, uc);
  assert.equal(table.group, uc.group);
  assert.equal(table.seriesCount, entry.icc.length);
  for (const key of [
    'localSystems',
    'dimBu',
    'blocks',
    'rowNames',
    'columnNames',
    'relativeRank',
    'relativeCartan',
    'levi',
    'centralCharacter',
  ] as const) {
    assert.deepEqual(table[key], expected[key], key);
  }
  for (const key of ['scalar', 'L', 'omega'] as const) {
    exactMatrix(table[key], expected[key]);
    assert(Object.isFrozen(table[key]));
    assert(table[key].every(Object.isFrozen));
  }
  for (const numeric of expected.specializations) {
    const actual = table.specialize(numeric.fieldSize);
    const branch = api.iccTable(uc, expected.series, { fieldSize: numeric.fieldSize });
    assert.equal(branch.fieldBranch, BigInt(numeric.fieldSize));
    assert.equal(branch.scalar, table.scalar);
    for (const key of ['scalar', 'L', 'omega'] as const) {
      assert.deepEqual(
        actual[key].map((row) => row.map(String)),
        numeric[key],
      );
    }
  }
  return {
    polynomials: 3 * expected.scalar.length ** 2,
    coefficients: [expected.scalar, expected.L, expected.omega]
      .flat(2)
      .reduce((n, p) => n + p.length, 0),
  };
}

export function verifyF4GreenICCFixtures(api: FixtureAPI) {
  const fixture = readFixture(
    'f4-green-icc.json',
    new URL('./oracles/f4-green-icc.json', import.meta.url),
  );
  verifyF4GreenInventory(fixture);
  const counts = { cases: 0, series: 0, polynomials: 0, coefficients: 0 };
  for (const entry of fixture.cases) {
    counts.cases++;
    const pieces = [verifyF4GreenCase(api, entry)];
    for (const s of entry.icc) {
      pieces.push(verifyF4ICCSeries(api, entry, s));
      counts.series++;
    }
    for (const result of pieces) {
      counts.polynomials += result.polynomials;
      counts.coefficients += result.coefficients;
    }
  }
  return counts;
}
