import assert from 'node:assert/strict';
import type { FixtureAPI } from './FixtureAPI.ts';
import { readFixture } from './FixtureIO.ts';
import type { OracleFixtureMap } from './OracleFixtureTypes.ts';
import { verifyClassicalHarishChandraCase } from './verify-classical-harish-chandra.ts';
import { productTuples } from './verify-products.ts';
import { forkRevision, forkUrl } from './verify.ts';

export function verifyDHarishChandraInventory(fixture: OracleFixtureMap['harish-chandra-d.json']) {
  assert.equal(fixture.schema, 'chevie-harish-chandra-d-v1');
  assert.equal(fixture.source.revision, forkRevision);
  assert.equal(fixture.source.url, forkUrl);
  assert.equal(fixture.source.license, 'MIT');
  assert.equal(fixture.polynomialSchema, 'chevie-exact-laurent-v1');
  assert.equal(fixture.cases.length, 62);
  assert.deepEqual(
    fixture.sourceFiles.map((f) => f.path),
    [
      'src/Lusztig.jl',
      'src/Uch.jl',
      'src/Symbols.jl',
      'src/tbl/weyld.jl',
      'src/Chars.jl',
      'src/Cosets.jl',
    ],
  );
  const identity = (c: OracleFixtureMap['harish-chandra-d.json']['cases'][number]) =>
    JSON.stringify([c.family, c.parameters, c.orientation, c.permutation, c.leviSimpleRoots]);
  assert.equal(new Set(fixture.cases.map(identity)).size, fixture.cases.length);
  assert(fixture.cases.every((c) => c.nativePrincipalAgrees === 1));
  assert.deepEqual([...new Set(fixture.cases.map((c) => c.classicalRank))].sort(), [0, 2, 3, 4, 6]);
  assert.deepEqual([...new Set(fixture.cases.map((c) => c.family))].sort(), [
    'cso',
    'gpin',
    'halfspin',
    'pso',
    'so',
    'spin',
  ]);
  assert(fixture.cases.some((c) => c.forkOrientation === 1));
  assert.equal(fixture.cases.filter((c) => c.permutation !== null).length, 8);
}

export function verifyDHarishChandraCase(
  api: FixtureAPI,
  c: OracleFixtureMap['harish-chandra-d.json']['cases'][number],
) {
  assert.deepEqual(
    c.induction,
    c.nativeInduction.map((row) => c.nativeTargetCharacterOrder.map((j) => row[j])),
  );
  const sourceInverse = c.nativeSourceCharacterAction.map((_, i) =>
    c.nativeSourceCharacterAction.indexOf(i),
  );
  assert.deepEqual(
    c.leviParameters,
    sourceInverse.map((i) => c.nativeLeviParameters[i]),
  );
  const counts = verifyClassicalHarishChandraCase(api, c, (table) => {
    assert.equal(table.forkOrientation, c.forkOrientation);
    const tuples = productTuples(c.factorCharacters.map((factor) => factor.length));
    assert.deepEqual(
      table.sourceCharacters.map((x) => [x.a, x.A]),
      tuples.map((tuple) =>
        (['a', 'A'] as const).map((field) =>
          tuple.reduce((sum, j, i) => sum + c.factorCharacters[i][j][field], 0),
        ),
      ),
    );
    assert.deepEqual(
      table.targetCharacters.map((x) => [x.a, x.A]),
      c.groupCharacters.map((x) => [x.a, x.A]),
    );
  });
  return counts;
}

export function verifyDHarishChandraFixtures(api: FixtureAPI) {
  const fixture = readFixture(
    'harish-chandra-d.json',
    new URL('./oracles/harish-chandra-d.json', import.meta.url),
  );
  verifyDHarishChandraInventory(fixture);
  const totals = { cases: 0, coefficients: 0, polynomials: 0 };
  for (const c of fixture.cases) {
    const result = verifyDHarishChandraCase(api, c);
    totals.cases++;
    totals.coefficients += result.coefficients;
    totals.polynomials += result.polynomials;
  }
  return totals;
}
