import type {ValueKind} from './FixtureTypes.ts';
import type { OracleFixtureMap } from './OracleFixtureTypes.ts';
import type { FixtureAPI } from './FixtureAPI.ts';
import { readFixture } from './FixtureIO.ts';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { forkRevision, forkUrl } from './verify.ts';
import { verifyCyclicTypeACase } from './verify-unitary-values.ts';

/** Expected literal oracle cases, including residual p-prime centers and intermediate forms. */
export function splitTypeACases() {
  const cases = [];

  for (const [n, fields] of [
    [3, [2, 3, 4, 7]],
    [4, [2, 3, 5]],
    [6, [2, 3, 4, 5, 7]],
    [8, [2, 3, 9]],
    [10, [5, 11]],
  ] as const) {
    for (const field of fields) {
      cases.push(['sl', n, 1, field]);
    }
  }

  for (const field of [2, 3, 5]) {
    cases.push(['slmod', 4, 2, field]);
  }

  for (const quotient of [2, 3]) {
    for (const field of [2, 3, 4, 7]) {
      cases.push(['slmod', 6, quotient, field]);
    }
  }

  for (const family of ['gl', 'pgl'] as const) {
    for (const n of [3, 4]) {
      for (const field of [3, 5, 7]) {
        cases.push([family, n, 1, field]);
      }
    }
  }

  return cases;
}

/** Full pinned matrix inventory; Laurent exponents and rational cyclotomic coordinates stay exact. */
export function verifySplitTypeAInventory(fixture: OracleFixtureMap['split-a-center-values.json']) {
  assert.equal(fixture.schema, 'chevie-split-a-center-values-v1');
  assert.equal(fixture.source.revision, forkRevision);
  assert.equal(fixture.source.url, forkUrl);
  assert.equal(fixture.source.license, 'MIT');
  assert.equal(fixture.polynomialSchema, 'chevie-cyclotomic-half-laurent-v1');
  assert.equal(fixture.fieldSizeRelation, 'q=v^2');
  assert.deepEqual(
    fixture.cases.map((entry) => [
      entry.family,
      entry.dimension,
      entry.quotient,
      entry.fieldBranch,
    ]),
    splitTypeACases(),
  );

  for (const entry of fixture.cases) {
    const rank = entry.simpleRoots[0].length;
    assert.deepEqual(
      entry.F,
      Array.from({ length: rank }, (_, i) =>
        Array.from({ length: rank }, (_, j) => Number(i === j)),
      ),
      'A split root datum has identity ambient Frobenius',
    );
    assert.equal(entry.green.length, entry.greenRowNames.length);
    assert.equal(entry.unipotent.length, entry.unipotentRowNames.length);
    assert.equal(entry.green.length, entry.columnNames.length);
    assert(entry.springerSeries.every((series) => series.relativeTwisted === 0));
    assert.equal(entry.springerSeries[0].hc, 1);
    assert(entry.springerSeries.slice(1).every((series) => series.hc === 0));
  }
}

/** Construct the actual integral quotient rather than substituting its adjoint root datum. */
export function splitTypeAInput(api: FixtureAPI, entry: OracleFixtureMap['split-a-center-values.json']['cases'][number]) {
  if (entry.family === 'slmod') {
    return api.rootdatum('slmod', entry.dimension, entry.quotient);
  }

  return api.rootdatum(entry.family, entry.dimension);
}

/** Exercise the public API against complete rational and local-system oracle columns. */
export function verifySplitTypeACase(api: FixtureAPI, entry: OracleFixtureMap['split-a-center-values.json']['cases'][number], kind: ValueKind) {
  return verifyCyclicTypeACase(api, entry, kind, splitTypeAInput(api, entry));
}

/** Complete installed sweep; ordinary execution reads fixtures and never starts Julia. */
export function verifySplitTypeAFixtures(api: FixtureAPI) {
  const fixture = readFixture('split-a-center-values.json', new URL('./oracles/split-a-center-values.json', import.meta.url));
  verifySplitTypeAInventory(fixture);
  const counts = { cases: 0, polynomials: 0, coefficients: 0, numericEntries: 0 };

  for (const entry of fixture.cases) {
    for (const kind of ['green', 'unipotent'] as const) {
      const result = verifySplitTypeACase(api, entry, kind);
      counts.cases++;
      counts.polynomials += result.polynomials;
      counts.coefficients += result.coefficients;
      counts.numericEntries += result.numericEntries;
    }
  }

  return counts;
}
