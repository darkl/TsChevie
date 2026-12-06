import assert from 'node:assert/strict';
import type { FixtureAPI } from './FixtureAPI.ts';
import { readFixture } from './FixtureIO.ts';
import { datumOf } from './FixtureTypes.ts';
import type { OracleFixtureMap } from './OracleFixtureTypes.ts';
import { halfSpinGroup } from './verify-half-spin-values.ts';
import { forkRevision, forkUrl } from './verify.ts';

export function spinDClassCases() {
  const cases = [];
  for (const family of ['spin', 'spin-'] as const) {
    for (let rank = 4; rank <= 9; rank++) {
      cases.push([family, rank, 0, 0]);
    }
  }
  for (const family of ['spin', 'spin-'] as const) {
    cases.push([family, 5, 0, 3]);
  }
  for (const family of ['spin', 'spin-'] as const) {
    cases.push([family, 6, 0, 5]);
  }
  for (const rank of [4, 6, 8]) {
    for (const orientation of [0, 1]) {
      cases.push(['halfspin', rank, orientation, 0]);
    }
  }
  for (const orientation of [0, 1]) {
    cases.push(['halfspin', 4, orientation, 3]);
  }
  for (const orientation of [0, 1]) {
    cases.push(['halfspin', 6, orientation, 5]);
  }
  for (const orientation of [0, 1]) {
    for (const p of [0, 3, 5]) {
      cases.push(['halfspin-twist', 4, orientation, p]);
    }
  }
  return cases;
}

export function spinDClassInput(
  api: FixtureAPI,
  entry: OracleFixtureMap['spin-d-class-metadata.json']['cases'][number],
) {
  if (entry.family === 'spin' || entry.family === 'spin-') {
    const result = api.rootdatum(entry.family, entry.dimension);
    assert(!(result instanceof api.ReeFrobenius));
    return result;
  }
  const group = halfSpinGroup(api, entry);
  if (entry.family === 'halfspin-twist') {
    let permutation = [0, 3, 2, 1];
    if (entry.orientation === 1) {
      permutation = [3, 1, 2, 0];
    }
    return api.spets(group, permutation);
  }
  return group;
}

export function verifySpinDClassInventory(fixture: OracleFixtureMap['spin-d-class-metadata.json']) {
  assert.equal(fixture.schema, 'chevie-spin-d-class-metadata-v1');
  assert.equal(fixture.source.revision, forkRevision);
  assert.equal(fixture.source.url, forkUrl);
  assert.equal(fixture.source.license, 'MIT');
  assert.deepEqual(fixture.coefficientBasis, ['1', 'i']);
  assert.deepEqual(
    fixture.cases.map((c) => [c.family, c.rank, c.orientation, c.characteristic]),
    spinDClassCases(),
  );
  for (const entry of fixture.cases) {
    assert.equal(entry.classes.length, entry.closureCovers.length);
    for (const branch of [entry.formal, ...entry.fields]) {
      const pairs = branch.springerSeries.flatMap((s) => s.localSystems);
      assert.deepEqual(
        [...pairs].sort(([c, a], [d, b]) => (c === d ? a - b : c - d)),
        branch.activeCharacters.flatMap((indices, c) => indices.map((a) => [c, a])),
      );
      assert.deepEqual(
        branch.rationalClasses,
        branch.retainedClasses.flatMap((indices, c) => indices.map((a) => [c, a])),
      );
      assert.equal(branch.rationalClassNames.length, branch.rationalClasses.length);
      assert.deepEqual(
        branch.rationalClassCounts,
        branch.retainedClasses.map((x) => x.length),
      );
      for (const [c, model] of entry.components.entries()) {
        const active = branch.activeCharacters[c];
        const retained = branch.retainedClasses[c];
        assert.equal(model.characters.length, entry.classes[c].componentCharacterNames.length);
        assert.equal(
          model.classSizes.reduce((a, b) => a + b, 0),
          model.order,
        );
        for (const a of active) {
          for (const b of active) {
            let real = 0n;
            let imaginary = 0n;
            for (const j of retained) {
              const [ar, ai] = model.characters[a][j].map(BigInt);
              const [br, bi] = model.characters[b][j].map(BigInt);
              let size = model.classSizes[j];
              if (retained.length !== model.classSizes.length) {
                size = model.order / retained.length;
              }
              real += (ar * br + ai * bi) * BigInt(size);
              imaginary += (ai * br - ar * bi) * BigInt(size);
            }
            let expected = 0n;
            if (a === b) {
              expected = BigInt(model.order);
            }
            assert.equal(real, expected);
            assert.equal(imaginary, 0n);
          }
        }
      }
    }
  }
}

export function verifySpinDClassCase(
  api: FixtureAPI,
  entry: OracleFixtureMap['spin-d-class-metadata.json']['cases'][number],
) {
  const input = spinDClassInput(api, entry);
  const group = datumOf(input);
  const uc = api.unipotentClasses(input, entry.characteristic);
  assert.equal(uc.group, group);
  if ('F' in input) {
    assert.equal(uc.coset, input);
    assert.deepEqual(input.F, entry.F);
  }
  assert.deepEqual(group.simpleroots, entry.simpleRoots);
  assert.deepEqual(group.simplecoroots, entry.simpleCoroots);
  assert.deepEqual(uc.springerSeries, entry.formal.springerSeries);
  assert.deepEqual(uc.closureCovers, entry.closureCovers);
  assert.deepEqual(
    uc.classes.map(
      ({
        partition,
        name,
        dimension,
        dimBu,
        componentGroupOrder,
        componentClassNames,
        componentCharacterNames,
      }) => ({
        partition,
        name,
        dimension,
        dimBu,
        componentGroupOrder,
        componentClassNames,
        componentCharacterNames,
      }),
    ),
    entry.classes,
  );
  assert.deepEqual(uc.rationalClasses, entry.formal.rationalClasses);
  assert.deepEqual(uc.rationalClassNames, entry.formal.rationalClassNames);
  for (const branch of entry.fields) {
    assert.deepEqual(uc.springerSeriesAt(branch.fieldSize), branch.springerSeries);
    assert.deepEqual(uc.rationalClassesAt(branch.fieldSize), branch.rationalClasses);
    assert.deepEqual(uc.rationalClassNamesAt(branch.fieldSize), branch.rationalClassNames);
    assert.deepEqual(uc.rationalClassCounts(branch.fieldSize), branch.rationalClassCounts);
    assert(Object.isFrozen(uc.rationalClassesAt(branch.fieldSize)));
    assert(uc.rationalClassesAt(branch.fieldSize).every(Object.isFrozen));
    assert(Object.isFrozen(uc.springerSeriesAt(branch.fieldSize)));
  }
  for (const s of uc.springerSeries) {
    assert(Object.isFrozen(s) && Object.isFrozen(s.localSystems) && Object.isFrozen(s.levi));
    assert(Object.isFrozen(s.relativeCartan) && s.localSystems.every(Object.isFrozen));
  }
  assert(
    uc.classes.every(
      (c) => Object.isFrozen(c.componentClassNames) && Object.isFrozen(c.componentCharacterNames),
    ),
  );
}

export function verifySpinDClassFixtures(api: FixtureAPI) {
  const fixture = readFixture(
    'spin-d-class-metadata.json',
    new URL('./oracles/spin-d-class-metadata.json', import.meta.url),
  );
  verifySpinDClassInventory(fixture);
  for (const entry of fixture.cases) {
    verifySpinDClassCase(api, entry);
  }
  return {
    cases: fixture.cases.length,
    classes: fixture.cases.reduce((n, c) => n + c.classes.length, 0),
    fields: fixture.cases.reduce((n, c) => n + c.fields.length, 0),
    series: fixture.cases.reduce((n, c) => n + c.formal.springerSeries.length, 0),
  };
}
