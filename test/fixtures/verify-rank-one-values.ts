import assert from 'node:assert/strict';
import type { FixtureAPI } from './FixtureAPI.ts';
import type { ValueKind } from './FixtureTypes.ts';
import type { OracleFixtureMap } from './OracleFixtureTypes.ts';
import { verifySymplecticCase } from './verify-symplectic-values.ts';
import { forkRevision, forkUrl } from './verify.ts';

export function verifyRankOneInventory(fixture: OracleFixtureMap['rank-one-values.json']) {
  assert.equal(fixture.schema, 'chevie-rank-one-values-v1');
  assert.equal(fixture.status, 'parity');
  assert.equal(fixture.source.revision, forkRevision);
  assert.equal(fixture.source.url, forkUrl);
  assert.equal(fixture.source.license, 'MIT');
  assert.equal(fixture.polynomialSchema, 'chevie-exact-half-laurent-v1');
  assert.equal(fixture.polynomialVariable, 'v');
  assert.equal(fixture.fieldSizeRelation, 'q=v^2');
  assert.deepEqual(fixture.coefficientBasis, ['1', 'zeta3']);
  const expected = [];
  for (const family of ['sp', 'sl', 'psp', 'pgl', 'csp', 'gl'] as const) {
    for (const characteristic of [0, 3, 5]) {
      expected.push(`${family}:2:${characteristic}`);
    }
  }
  assert.deepEqual(
    fixture.cases.map((e) => `${e.family}:${e.dimension}:${e.characteristic}`),
    expected,
  );
  const fields = [
    [3, 1],
    [5, 1],
    [3, 2],
    [5, 2],
    [3, 3],
    [5, 3],
  ] as const;
  for (const entry of fixture.cases) {
    const selected = fields.filter(
      ([prime]) => entry.characteristic === 0 || entry.characteristic === prime,
    );
    assert.deepEqual(
      entry.specializations.map((s) => [s.characteristic, s.frobeniusPower]),
      selected,
    );
    assert.deepEqual(
      entry.specializations.map((s) => s.fieldSize),
      selected.map(([prime, power]) => String(BigInt(prime) ** BigInt(power))),
    );
  }
}

export function verifyRankOneCase(
  api: FixtureAPI,
  entry: OracleFixtureMap['rank-one-values.json']['cases'][number],
  kind: ValueKind,
) {
  const uc = api.unipotentClasses(
    api.rootdatum(entry.family, entry.dimension),
    entry.characteristic,
  );
  const fields = (
    c: Pick<
      import('../../src/index.js').UnipotentClass,
      'partition' | 'name' | 'dimension' | 'dimBu' | 'componentGroupOrder'
    >,
  ) => ({
    partition: c.partition,
    name: c.name,
    dimension: c.dimension,
    dimBu: c.dimBu,
    componentGroupOrder: c.componentGroupOrder,
  });
  assert.deepEqual(uc.classes.map(fields), entry.geometricClasses.map(fields));
  return verifySymplecticCase(api, entry, kind);
}
