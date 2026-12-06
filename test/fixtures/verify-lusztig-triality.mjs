import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { forkRevision, forkUrl } from './verify.mjs';
import { verifyTrialityLeviData } from './verify-triality-levi.mjs';

export function verifyTrialityLusztigInventory(fixture) {
  assert.equal(fixture.schema, 'chevie-lusztig-triality-v1');
  assert.equal(fixture.source.revision, forkRevision);
  assert.equal(fixture.source.url, forkUrl);
  assert.equal(fixture.source.license, 'MIT');
  assert.equal(fixture.polynomialSchema, 'chevie-exact-laurent-v1');
  assert.equal(fixture.cases.length, 146);
  assert.equal(fixture.cases.filter((c) => c.within).length, 2);

  for (const family of ['3D4', '3D4sc', '3gpin8']) {
    for (const orientation of [0, 1]) {
      for (const reordered of [false, true]) {
        const cases = fixture.cases.filter(
          (c) =>
            c.family === family &&
            c.orientation === orientation &&
            (c.permutation !== null) === reordered &&
            !c.within,
        );
        assert.equal(cases.length, 12);
        assert.deepEqual(
          cases.filter((c) => c.kind === 'torus').map((c) => c.torusIndex),
          [0, 1, 2, 3, 4, 5, 6],
        );
      }
    }
  }
}

export function verifyTrialityLusztigCase(api, c) {
  const group = new api.RootDatum(c.simpleRoots, c.simpleCoroots, { rank: c.rank });
  const input = new api.RootDatumCoset(group, c.F);
  const table = api.lusztigInduction(input, c.leviSimpleRoots, c.twistWord);
  const restriction = api.lusztigRestriction(input, c.leviSimpleRoots, c.twistWord);
  assert.deepEqual(table.twistWord, c.twistWord);
  let rank = 0;
  let roots = [];

  if (c.kind === 'full') {
    rank = 4;
    roots = c.leviSimpleRoots;
  }

  assert.equal(table.classicalRank, rank);
  assert.deepEqual(table.classicalRoots, roots);
  return verifyTrialityLeviData(api, c, {
    group,
    input,
    table,
    restriction,
    index: table.degreeIndex,
    expectedIndex: c.degreeIndex,
  });
}

export function verifyTrialityLusztigFixtures(api) {
  const fixture = JSON.parse(
    readFileSync(new URL('./oracles/lusztig-triality.json', import.meta.url), 'utf8'),
  );
  verifyTrialityLusztigInventory(fixture);
  const counts = { cases: 0, coefficients: 0, polynomials: 0 };

  for (const c of fixture.cases) {
    const result = verifyTrialityLusztigCase(api, c);
    counts.cases++;
    counts.coefficients += result.coefficients;
    counts.polynomials += result.polynomials;
  }

  return counts;
}
