import assert from 'node:assert/strict';
import type { SpringerSeries } from '../../src/index.js';
import type { FixtureAPI } from './FixtureAPI.ts';
import { readFixture } from './FixtureIO.ts';
import type { OracleFixtureMap } from './OracleFixtureTypes.ts';
import { forkRevision, forkUrl } from './verify.ts';

export type ClassicalFieldCase = OracleFixtureMap['classical-field-metadata.json']['cases'][number];

/** Construct the exact paired lattice and ambient Frobenius exported by Julia. */
export function classicalFieldInput(api: FixtureAPI, entry: ClassicalFieldCase) {
  const group = new api.RootDatum(entry.simpleRoots, entry.simpleCoroots, { rank: entry.rootRank });
  let input: import('../../src/index.js').RootDatum | import('../../src/index.js').RootDatumCoset =
    group;

  if (entry.coset) {
    input = api.spets(group, entry.F);
  }

  return { group, input };
}

function seriesData(series: readonly SpringerSeries[]) {
  return series.map((s) => ({
    relativeRank: s.relativeRank,
    relativeCartan: s.relativeCartan,
    levi: [...s.levi].sort((a, b) => a - b),
    defect: s.defect,
    centralCharacter: s.centralCharacter,
    harishChandraSeries: s.harishChandraSeries ?? null,
    localSystems: s.localSystems,
    relativeFrobenius: s.relativeFrobenius ?? null,
  }));
}

/** Pin independent finite-field metadata, excluding characteristic-two order-two D. */
export function verifyClassicalFieldInventory(
  fixture: OracleFixtureMap['classical-field-metadata.json'],
) {
  assert.equal(fixture.schema, 'chevie-classical-fields-v1');
  assert.equal(fixture.source.revision, forkRevision);
  assert.equal(fixture.source.url, forkUrl);
  assert.equal(fixture.source.license, 'MIT');
  assert.equal(fixture.cases.length, 43);
  assert(fixture.cases.some((c) => c.dimension === 16 && c.characteristic === 2));

  for (const c of fixture.cases) {
    assert(c.fields.length >= 2);
    assert(c.characteristic !== 2 || !c.family.endsWith('-'));

    for (const b of [c.formal, ...c.fields]) {
      assert.deepEqual(
        b.classes,
        c.formal.classes,
        'Finite fields must preserve the full geometric record',
      );
      assert.deepEqual(
        b.rationalClassCounts,
        b.classes.map((_, i) => b.rationalClasses.filter(([j]) => i === j).length),
      );
      assert.equal(b.rationalClassNames.length, b.rationalClasses.length);

      for (const s of b.springerSeries) {
        assert.deepEqual(
          [...s.sourceRelativeFrame].sort((a, b) => a - b),
          Array.from({ length: s.relativeRank }, (_, i) => i),
        );
        const mapped = s.sourceRelativeFrame.map((i) =>
          s.sourceRelativeFrame.map((j) => s.sourceRelativeCartan[i][j]),
        );
        const dual = s.relativeCartan.map((_, i) => s.relativeCartan.map((row) => row[i]));
        assert(
          JSON.stringify(mapped) === JSON.stringify(s.relativeCartan) ||
            JSON.stringify(mapped) === JSON.stringify(dual),
        );
      }
    }
  }
}

/** Exact rational representatives, labels and per-geometric-class counts at every recorded field. */
export function verifyClassicalFieldCase(
  api: FixtureAPI,
  entry: ClassicalFieldCase,
  kind: 'rational' | 'springer',
) {
  const { group, input } = classicalFieldInput(api, entry);
  const uc = api.unipotentClasses(input, entry.characteristic);
  assert.equal(uc.group, group);
  assert.deepEqual(uc.coset?.F ?? entry.F, entry.F);
  const geometric = uc.classes.map((c) => ({
    name: c.name,
    partition: c.partition,
    dimension: c.dimension,
    dimBu: c.dimBu,
    componentGroupOrder: c.componentGroupOrder,
    componentClassNames: c.componentClassNames,
    componentCharacterNames: c.componentCharacterNames,
    epsilonZeroParts: c.epsilonZeroParts ?? [],
  }));
  assert.deepEqual(geometric, entry.formal.classes);
  assert.deepEqual(uc.closureCovers, entry.formal.closureCovers);

  for (const branch of entry.fields) {
    const q = branch.fieldSize;

    if (kind === 'rational') {
      assert.deepEqual(uc.rationalClassesAt(q), branch.rationalClasses);
      assert.deepEqual(uc.rationalClassNamesAt(q), branch.rationalClassNames);
      assert.deepEqual(uc.rationalClassCounts(q), branch.rationalClassCounts);
      assert.equal(uc.rationalClassesAt(q), uc.rationalClasses);
      assert.equal(uc.rationalClassNamesAt(q), uc.rationalClassNames);
      assert(Object.isFrozen(uc.rationalClassCounts(q)));
    } else {
      const expected = branch.springerSeries.map(
        ({ sourceRelativeCartan: _source, sourceRelativeFrame: _frame, ...s }) => ({
          ...s,
          levi: [...s.levi].sort((a, b) => a - b),
          relativeFrobenius: s.relativeFrobenius ?? null,
        }),
      );
      const actual = uc.springerSeriesAt(q);
      assert.deepEqual(seriesData(actual), expected);
      assert.equal(actual, uc.springerSeries);
      assert(Object.isFrozen(actual) && actual.every(Object.isFrozen));
    }
  }

  assert.deepEqual(
    uc.classes.map((c) => c.name),
    entry.formal.classes.map((c) => c.name),
  );
  return entry.fields.length;
}

/** Run the identical exact metadata comparisons through a fresh installed public API. */
export function verifyClassicalFieldFixtures(api: FixtureAPI) {
  const fixture = readFixture(
    'classical-field-metadata.json',
    new URL('./oracles/classical-field-metadata.json', import.meta.url),
  );
  verifyClassicalFieldInventory(fixture);
  let fields = 0;

  for (const entry of fixture.cases) {
    fields += verifyClassicalFieldCase(api, entry, 'rational');
    verifyClassicalFieldCase(api, entry, 'springer');
  }

  return { cases: fixture.cases.length, fields };
}
