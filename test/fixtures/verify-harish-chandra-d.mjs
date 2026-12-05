import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { forkRevision, forkUrl } from './verify.mjs';
import { verifyClassicalHarishChandraCase } from './verify-classical-harish-chandra.mjs';

export function verifyDHarishChandraInventory(fixture) {
  assert.equal(fixture.schema, 'chevie-harish-chandra-d-v1');
  assert.equal(fixture.source.revision, forkRevision);
  assert.equal(fixture.source.url, forkUrl);
  assert.equal(fixture.source.license, 'MIT');
  assert.equal(fixture.polynomialSchema, 'chevie-exact-laurent-v1');
  assert.equal(fixture.cases.length, 56);
  assert.deepEqual(
    fixture.sourceFiles.map((f) => f.path),
    ['src/Lusztig.jl', 'src/Uch.jl', 'src/Symbols.jl', 'src/tbl/weyld.jl', 'src/Chars.jl'],
  );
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
  assert.equal(fixture.cases.filter((c) => c.permutation !== null).length, 2);
}

export function verifyDHarishChandraCase(api, c) {
  const counts = verifyClassicalHarishChandraCase(api, c);
  const group = new api.RootDatum(c.simpleRoots, c.simpleCoroots, { rank: c.rank });
  const table = api.harishChandraInduction(group, c.leviSimpleRoots);
  assert.equal(table.forkOrientation, c.forkOrientation);
  assert.deepEqual(
    table.targetCharacters.map((x) => [x.a, x.A]),
    c.groupCharacters.map((x) => [x.a, x.A]),
  );
  return counts;
}

export function verifyDHarishChandraFixtures(api) {
  const fixture = JSON.parse(
    readFileSync(new URL('./oracles/harish-chandra-d.json', import.meta.url), 'utf8'),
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
