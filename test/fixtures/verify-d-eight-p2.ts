import type {OracleFixtureMap} from './OracleFixtureTypes.ts';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { forkRevision, forkUrl } from './verify.ts';
import { canonicalHalfPolynomial } from './verify-symplectic-values.ts';

/** Stable exact oracle-record digest; arrays retain their mathematical order. */
export function exactRecordDigest(record: ({ characteristic: number; classSizes: Array<Array<[number, string, string]>>; columnNames: Array<string>; dimension: number; family: "sp" | "psp" | "csp" | "sl" | "pgl" | "gl" | "pso" | "so" | "spin" | "gpin" | "cso" | "halfspin"; geometricClasses: Array<{ "componentCharacterNames": Array<string>; "componentCharacters": Array<Array<number>>; "componentClassNames": Array<string>; "dimBu": number; "epsilonZeroParts": Array<number>; "name": string; "partition": Array<number>; }>; green: Array<Array<Array<[number, string, string]>>>; greenRowNames: Array<string>; localGreen: Array<Array<Array<[number, string, string]>>>; localSystemNames: Array<string>; localSystems: Array<[number, number]>; localUnipotent: Array<Array<Array<[number, string, string]>>>; rank: number; rationalClasses: Array<[number, number]>; rootRank: number; rowDegeneracies: Array<null | number>; rowParameters: Array<Array<number | Array<number>>>; simpleCoroots: Array<Array<number>>; simpleRoots: Array<Array<number>>; sourceGreenClassNames: Array<Array<string>>; sourceUnipotentNames: Array<string>; specializations: Array<{ "characteristic": number; "classSizes": Array<string>; "fieldSize": string; "frobeniusPower": number; "green": Array<Array<string>>; "unipotent": Array<Array<string>>; }>; springerSeries: Array<{ "almostCharacterRows": Array<number>; "defect": null | number; "hc": number; "levi": Array<number>; "localSystems": Array<[number, number]>; "relativeRank": number; "scalars": Array<number>; }>; symbolDegeneracies: Array<null | number>; type: string; unipotent: Array<Array<Array<[number, string, string]>>>; unipotentPartitions: Array<Array<number>>; unipotentRowNames: Array<string>; unipotentSymbols: Array<Array<Array<number>>>; })) {
  function normalize(value: ({ characteristic: number; classSizes: Array<Array<[number, string, string]>>; columnNames: Array<string>; dimension: number; family: "sp" | "psp" | "csp" | "sl" | "pgl" | "gl" | "pso" | "so" | "spin" | "gpin" | "cso" | "halfspin"; geometricClasses: Array<{ "componentCharacterNames": Array<string>; "componentCharacters": Array<Array<number>>; "componentClassNames": Array<string>; "dimBu": number; "epsilonZeroParts": Array<number>; "name": string; "partition": Array<number>; }>; green: Array<Array<Array<[number, string, string]>>>; greenRowNames: Array<string>; localGreen: Array<Array<Array<[number, string, string]>>>; localSystemNames: Array<string>; localSystems: Array<[number, number]>; localUnipotent: Array<Array<Array<[number, string, string]>>>; rank: number; rationalClasses: Array<[number, number]>; rootRank: number; rowDegeneracies: Array<null | number>; rowParameters: Array<Array<number | Array<number>>>; simpleCoroots: Array<Array<number>>; simpleRoots: Array<Array<number>>; sourceGreenClassNames: Array<Array<string>>; sourceUnipotentNames: Array<string>; specializations: Array<{ "characteristic": number; "classSizes": Array<string>; "fieldSize": string; "frobeniusPower": number; "green": Array<Array<string>>; "unipotent": Array<Array<string>>; }>; springerSeries: Array<{ "almostCharacterRows": Array<number>; "defect": null | number; "hc": number; "levi": Array<number>; "localSystems": Array<[number, number]>; "relativeRank": number; "scalars": Array<number>; }>; symbolDegeneracies: Array<null | number>; type: string; unipotent: Array<Array<Array<[number, string, string]>>>; unipotentPartitions: Array<Array<number>>; unipotentRowNames: Array<string>; unipotentSymbols: Array<Array<Array<number>>>; })) {
    if (Array.isArray(value)) {
      return value.map(normalize);
    }

    if (value !== null && typeof value === 'object') {
      return Object.fromEntries(
        Object.keys(value)
          .sort()
          .map((key) => [key, normalize(value[key])]),
      );
    }

    return value;
  }

  return createHash('sha256')
    .update(JSON.stringify(normalize(record)))
    .digest('hex');
}

/** Check patched-source provenance, the complete D6 control and canonical D8 data. */
export function verifyDEightP2Inventory(fixture: OracleFixtureMap['classical-d-eight-p2.json'], original: (import("./OracleFixtureTypes.js").ClassicalCharacteristicTwoFixture)) {
  assert.equal(fixture.schema, 'chevie-split-d-eight-p2-v1');
  assert.equal(fixture.source.revision, forkRevision);
  assert.equal(fixture.source.url, forkUrl);
  assert.equal(fixture.source.license, 'MIT');
  assert.equal(fixture.source.patch.file, 'scripts/oracles/patches/chevie-jl-exact-x-table.patch');
  assert.match(fixture.source.patch.sha256, /^[a-f0-9]{64}$/);
  assert.match(fixture.source.patch.patchedSourceSha256, /^[a-f0-9]{64}$/);
  assert.equal(fixture.polynomialSchema, 'chevie-exact-half-laurent-v1');
  assert.equal(fixture.fieldSizeRelation, 'q=v^2');
  assert.deepEqual(fixture.coefficientBasis, ['1', 'zeta3']);
  const control = original.cases.find((entry) => entry.family === 'pso' && entry.dimension === 12);
  assert(control, 'Missing original D6 oracle control');
  assert.deepEqual(fixture.controls, [
    { family: 'pso', dimension: 12, sha256: exactRecordDigest(control) },
  ]);
  assert(fixture.cases.length >= 1);
  assert.equal(new Set(fixture.cases.map((entry) => entry.family)).size, fixture.cases.length);
  assert.equal(fixture.regressions.length, fixture.cases.length);

  for (const entry of fixture.cases) {
    assert.equal(entry.dimension, 16);
    assert.equal(entry.rank, 8);
    assert.equal(entry.characteristic, 2);
    assert.equal(entry.type, 'D');
    assert.equal(entry.green.length, 120);
    assert.equal(entry.unipotent.length, 120);
    assert.equal(entry.columnNames.length, 120);
    assert.equal(entry.localSystems.length, 120);
    assert.deepEqual(
      entry.specializations.map((sample) => sample.fieldSize),
      ['2', '4', '8'],
    );
    assert(entry.springerSeries.every((series, i) => series.hc === i + 1));
    assert(entry.springerSeries.every((series) => series.scalars.every((scalar) => scalar === 1)));

    for (const key of ['green', 'unipotent', 'localGreen', 'localUnipotent'] as const) {
      assert.equal(entry[key].length, 120);
      for (const row of entry[key]) {
        assert.equal(row.length, 120);
        for (const polynomial of row) {
          assert.deepEqual(polynomial, canonicalHalfPolynomial(polynomial));
          assert(polynomial.every(([e, , b]) => e % 2 === 0 && b === '0'));
        }
      }
    }

    const regression = fixture.regressions.find((row) => row.family === entry.family);
    assert(regression, 'Missing independent flag regression');
    assert.equal(regression.legacyScalarType, 'Int64');
    assert.equal(regression.legacy, '-5794825296738953491');
    assert.equal(regression.patched, '12651918776970598125');
    assert.equal(regression.expected, regression.patched);
    assert.equal(BigInt(regression.patched) - BigInt(regression.legacy), 2n ** 64n);
    assert.equal(regression.difference, (2n ** 64n).toString());
    assert.equal(regression.iccBlocks, 2);
    assert.equal(regression.legacyReproduction, 'narrowed-X row transform');
    const flags = regression.reflectionDegrees.reduce((n, d) => n * (2n ** BigInt(d) - 1n), 1n);
    assert.equal(flags.toString(), regression.expected);
    assert.equal(
      entry.specializations[0].green[regression.row][regression.column],
      regression.patched,
    );
  }
}
