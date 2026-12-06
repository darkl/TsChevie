import type { OracleFixtureMap } from './OracleFixtureTypes.ts';
import type { FixtureAPI } from './FixtureAPI.ts';
import { readFixture } from './FixtureIO.ts';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { forkRevision, forkUrl } from './verify.ts';
import { verifyClassicalHarishChandraCase as verifyBCHarishChandraCase } from './verify-classical-harish-chandra.ts';
export { verifyBCHarishChandraCase };

export function verifyBCHarishChandraInventory(fixture: OracleFixtureMap['harish-chandra-bc.json']) {
  assert.equal(fixture.schema, 'chevie-harish-chandra-bc-v1');
  assert.equal(fixture.source.revision, forkRevision);
  assert.equal(fixture.source.url, forkUrl);
  assert.equal(fixture.source.license, 'MIT');
  assert.equal(fixture.polynomialSchema, 'chevie-exact-laurent-v1');
  assert.equal(fixture.cases.length, 23);
  assert.deepEqual(
    fixture.sourceFiles.map((f) => f.path),
    ['src/Lusztig.jl', 'src/Uch.jl', 'src/tbl/weylbc.jl', 'src/Symbols.jl', 'src/Chars.jl'],
  );
  assert.equal(
    fixture.sourceFiles[0].sha256,
    '7881269011fa431f921469190d0e8e9e05665c6bbd224c84e1be9e9688ca846e',
  );
  assert.deepEqual([...new Set(fixture.cases.map((c) => c.family))].sort(), [
    'csp',
    'pso',
    'psp',
    'so',
    'sp',
    'spin',
  ]);
  assert(fixture.cases.some((c) => c.classicalRank === 6));
  assert.equal(fixture.cases.filter((c) => c.permutation !== null).length, 2);
  assert.match(fixture.cases[0].restrictionWrapperError, /DimensionMismatch/);
  assert.deepEqual(
    fixture.cases
      .filter((c) => c.nativePrincipalAgrees === 0)
      .map((c) => [c.family, c.parameters[0], c.permutation]),
    [
      ['sp', 8, null],
      ['psp', 8, null],
      ['csp', 8, null],
      ['sp', 8, [2, 0, 3, 1]],
    ],
  );
}

export function verifyBCHarishChandraFixtures(api: FixtureAPI) {
  const fixture = readFixture('harish-chandra-bc.json', new URL('./oracles/harish-chandra-bc.json', import.meta.url));
  verifyBCHarishChandraInventory(fixture);
  const totals = { cases: 0, coefficients: 0, polynomials: 0 };
  for (const c of fixture.cases) {
    const r = verifyBCHarishChandraCase(api, c);
    totals.cases++;
    totals.coefficients += r.coefficients;
    totals.polynomials += r.polynomials;
  }
  return totals;
}
