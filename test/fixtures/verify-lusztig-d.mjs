import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { forkRevision, forkUrl } from './verify.mjs';
import { verifyRationalLeviCase } from './verify-lusztig-bc.mjs';

export function verifyDLusztigInventory(fixture) {
  assert.equal(fixture.schema, 'chevie-lusztig-d-v1');
  assert.equal(fixture.source.revision, forkRevision);
  assert.equal(fixture.source.url, forkUrl);
  assert.equal(fixture.source.license, 'MIT');
  assert.equal(fixture.polynomialSchema, 'chevie-exact-laurent-v1');
  assert.equal(fixture.cases.length, 53);
  assert.deepEqual([...new Set(fixture.cases.map((c) => c.family))].sort(), [
    'cso',
    'gpin',
    'halfspin',
    'pso',
    'so',
    'spin',
  ]);
  assert(fixture.cases.some((c) => c.classicalRank === 5 && c.classicalTwisted));
  assert(fixture.cases.some((c) => c.permutation !== null));
  assert(fixture.cases.some((c) => c.factors.some((f) => f.unitary && f.extensionDegree > 1)));
  assert.deepEqual(
    [
      ...new Set(fixture.cases.filter((c) => c.family === 'halfspin').map((c) => c.orientation)),
    ].sort(),
    [0, 1],
  );
  assert.deepEqual(
    fixture.sourceFiles.map((f) => f.path),
    [
      'src/Lusztig.jl',
      'src/Uch.jl',
      'src/Cosets.jl',
      'src/Chars.jl',
      'src/tbl/weyld.jl',
      'src/tbl/weyl2d.jl',
      'src/tbl/weyl2a.jl',
      'src/Symbols.jl',
    ],
  );
}

export function verifyDLusztigCase(api, c) {
  assert.deepEqual(
    c.induction,
    c.nativeInduction.map((row) => c.nativeTargetCharacterOrder.map((j) => row[j])),
  );
  return verifyRationalLeviCase(api, c);
}

export function verifyDLusztigFixtures(api) {
  const fixture = JSON.parse(
    readFileSync(new URL('./oracles/lusztig-d.json', import.meta.url), 'utf8'),
  );
  verifyDLusztigInventory(fixture);
  const totals = { cases: 0, coefficients: 0, polynomials: 0 };
  for (const c of fixture.cases) {
    const result = verifyDLusztigCase(api, c);
    totals.cases++;
    totals.coefficients += result.coefficients;
    totals.polynomials += result.polynomials;
  }
  return totals;
}
