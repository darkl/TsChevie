import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { forkRevision, forkUrl } from './verify.mjs';
import { verifyLeviData } from './verify-levi-data.mjs';

export function verifyTwistedDLusztigInventory(fixture) {
  assert.equal(fixture.schema, 'chevie-lusztig-twisted-d-v1');
  assert.equal(fixture.source.revision, forkRevision);
  assert.equal(fixture.source.url, forkUrl);
  assert.equal(fixture.source.license, 'MIT');
  assert.equal(fixture.polynomialSchema, 'chevie-exact-laurent-v1');
  assert.equal(fixture.cases.length, 92);
  assert(fixture.cases.some((c) => c.classicalRank === 4 && !c.classicalTwisted));
  assert(fixture.cases.some((c) => c.classicalRank === 5 && c.classicalTwisted === false));
  assert(fixture.cases.some((c) => c.factors.some((f) => f.unitary && f.extensionDegree > 1)));
  assert(fixture.cases.some((c) => c.family === 'halfspin-' && c.orientation === 1));
  assert(fixture.cases.some((c) => c.permutation !== null));
}

export function verifyTwistedDLusztigCase(api, c) {
  const group = new api.RootDatum(c.simpleRoots, c.simpleCoroots, { rank: c.rank });
  const input = new api.RootDatumCoset(group, c.F);
  const table = api.lusztigInduction(input, c.leviSimpleRoots, c.twistWord);
  const restriction = api.lusztigRestriction(input, c.leviSimpleRoots, c.twistWord);
  assert.deepEqual(table.classicalRoots, c.classicalRoots);
  assert.equal(table.classicalRank, c.classicalRank);
  assert.deepEqual(api.unipotentCharacters(input).harishChandraSeries, c.groupHCSeries);
  assert.deepEqual(table.twistWord, c.twistWord);
  return verifyLeviData(api, c, {
    group,
    input,
    table,
    restriction,
    index: table.degreeIndex,
    expectedIndex: c.degreeIndex,
  });
}

export function verifyTwistedDLusztigFixtures(api) {
  const fixture = JSON.parse(
    readFileSync(new URL('./oracles/lusztig-twisted-d.json', import.meta.url), 'utf8'),
  );
  verifyTwistedDLusztigInventory(fixture);
  const counts = { cases: 0, coefficients: 0, polynomials: 0 };

  for (const c of fixture.cases) {
    const result = verifyTwistedDLusztigCase(api, c);
    counts.cases++;
    counts.coefficients += result.coefficients;
    counts.polynomials += result.polynomials;
  }

  return counts;
}
