import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { forkRevision, forkUrl } from './verify.mjs';
import { verifyTrialityLusztigCase } from './verify-lusztig-triality.mjs';

export function verifyTrialityA2LusztigInventory(fixture) {
  assert.equal(fixture.schema, 'chevie-lusztig-triality-a2-v1');
  assert.equal(fixture.source.revision, forkRevision);
  assert.equal(fixture.source.url, forkUrl);
  assert.equal(fixture.source.license, 'MIT');
  assert.equal(fixture.polynomialSchema, 'chevie-exact-laurent-v1');
  assert.equal(fixture.cases.length, 24);

  for (const family of ['3D4', '3D4sc', '3gpin8']) {
    for (const orientation of [0, 1]) {
      assert.equal(
        fixture.cases.filter((c) => c.family === family && c.orientation === orientation).length,
        4,
      );
    }
  }
}

export function verifyTrialityA2LusztigFixtures(api) {
  const fixture = JSON.parse(
    readFileSync(new URL('./oracles/lusztig-triality-a2.json', import.meta.url), 'utf8'),
  );
  verifyTrialityA2LusztigInventory(fixture);
  const counts = { cases: 0, coefficients: 0, polynomials: 0 };

  for (const c of fixture.cases) {
    const result = verifyTrialityLusztigCase(api, c);
    counts.cases++;
    counts.coefficients += result.coefficients;
    counts.polynomials += result.polynomials;
  }

  return counts;
}
