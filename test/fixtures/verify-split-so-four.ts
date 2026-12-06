import assert from 'node:assert/strict';
import type {
  CyclotomicHalfPolynomial,
  RootDatum,
  RootDatumCoset,
  UnipotentHarishChandraSeries,
} from '../../src/index.js';
import type { FixtureAPI } from './FixtureAPI.ts';
import { readFixture } from './FixtureIO.ts';
import type { CyclotomicTerms, HalfPolynomial } from './FixtureTypes.ts';
import type { OracleFixtureMap } from './OracleFixtureTypes.ts';
import { canonicalUnitaryPolynomial } from './verify-unitary-values.ts';
import { forkRevision, forkUrl } from './verify.ts';

export type SO4Case = OracleFixtureMap['split-so-four.json']['cases'][number];
type SO4Control = OracleFixtureMap['split-so-four.json']['controls'][number];
type Source = SO4Case['data'];
type ExactMatrix = readonly (readonly CyclotomicTerms[])[];
const basis = {
  cyclotomicOrder: 24,
  cyclotomicModulus: ['1', '0', '0', '0', '-1', '0', '0', '0', '1'],
};

function canonical(api: FixtureAPI, value: HalfPolynomial | CyclotomicTerms) {
  return canonicalUnitaryPolynomial(api, value, basis);
}

function matrix(
  api: FixtureAPI,
  actual: readonly (readonly HalfPolynomial[])[],
  expected: ExactMatrix,
): void {
  assert.deepEqual(
    actual.map((r) => r.map((x) => canonical(api, x))),
    expected.map((r) => r.map((x) => canonical(api, x))),
  );
}

/** Reconstruct the literal paired lattice and full ambient Frobenius exported by Julia. */
export function splitSO4Input(api: FixtureAPI, entry: SO4Case): RootDatum | RootDatumCoset {
  const d = entry.data;
  let group: RootDatum;

  if (entry.variant === 'so' || entry.variant === 'identity') {
    group = api.rootdatum('so', 4);
  } else {
    group = new api.RootDatum(d.simpleRoots, d.simpleCoroots, { rank: d.rank });
  }

  assert.equal(group.rank, d.rank);
  assert.deepEqual(group.simpleroots, d.simpleRoots);
  assert.deepEqual(group.simplecoroots, d.simpleCoroots);

  if (d.coset) {
    const input = api.spets(group, d.F);
    assert.deepEqual(input.F, d.F);
    return input;
  }

  return group;
}

/** Pin complete native-label oracles and the quotient-sensitive rational-class profiles. */
export function verifySO4Inventory(
  api: FixtureAPI,
  fixture: OracleFixtureMap['split-so-four.json'],
): void {
  assert.equal(fixture.schema, 'chevie-split-so-four-v1');
  assert.equal(fixture.source.revision, forkRevision);
  assert.equal(fixture.source.url, forkUrl);
  assert.equal(fixture.source.license, 'MIT');
  assert.equal(
    fixture.sourceOverlay.sha256,
    'c8c1a3fe1406bf73c625729df5473f3493b2b228b24f9b7d4e010aeed256e678',
  );
  assert.equal(fixture.cases.length, 24);
  assert.equal(fixture.controls.length, 4);

  for (const c of fixture.cases) {
    const d = c.data;
    assert.deepEqual(
      d.classes.map((x) => x.name),
      ['11,11', '11,2', '2,11', '2,2'],
    );
    assert.deepEqual(
      d.classes.map((x) => x.dimBu),
      [2, 1, 1, 0],
    );
    const counts = d.classes.map((_, i) => d.rationalClasses.filter(([j]) => i === j).length);

    if (c.characteristic === 2) {
      assert.deepEqual(counts, [1, 1, 1, 1]);
      assert.equal(d.series.length, 1);
      assert.deepEqual(d.classes[3].partition, [2, 2]);
    } else {
      assert.deepEqual(counts, [1, 1, 1, 2]);
      assert.deepEqual(
        d.series.map((s) => s.localSystems.length),
        [4, 1],
      );
      assert.deepEqual(d.classes[3].partition, [3, 1]);
      assert.deepEqual(d.series[1].localSystems, [[3, 0]]);
    }

    for (const key of ['green', 'unipotent', 'localGreen', 'localUnipotent'] as const) {
      for (const row of d[key]) {
        for (const p of row) {
          assert.deepEqual(canonical(api, p), p, 'Source terms must be canonical');
        }
      }
    }
  }
}

/** Geometric data, native rational labels and field-aware Springer indices on the actual quotient. */
export function verifySO4Classes(api: FixtureAPI, entry: SO4Case): void {
  const input = splitSO4Input(api, entry);
  const uc = api.unipotentClasses(input, entry.characteristic);
  const d = entry.data;
  assert.equal(uc.productFrobenius, undefined, 'SO4 is not an integral direct product');
  assert.deepEqual(
    uc.classes.map((c) => ({
      name: c.name,
      partition: c.partition,
      dimension: c.dimension,
      dimBu: c.dimBu,
      componentGroupOrder: c.componentGroupOrder,
      componentClassNames: c.componentClassNames,
      componentCharacterNames: c.componentCharacterNames,
    })),
    d.classes.map((c) => ({
      name: c.name,
      partition: c.partition,
      dimension: c.dimension,
      dimBu: c.dimBu,
      componentGroupOrder: c.componentGroupOrder,
      componentClassNames: c.componentClassNames,
      componentCharacterNames: c.componentCharacterNames,
    })),
  );
  assert.deepEqual(uc.closureCovers, d.closure);
  assert.deepEqual(uc.rationalClassesAt(entry.fieldSize), d.rationalClasses);
  assert.deepEqual(uc.rationalClassNamesAt(entry.fieldSize), d.columnNames);
  assert.deepEqual(
    uc.rationalClassCounts(entry.fieldSize),
    d.classes.map((_, i) => d.rationalClasses.filter(([j]) => i === j).length),
  );
  const series = uc.springerSeriesAt(entry.fieldSize);
  assert.deepEqual(
    series.map((s) => ({
      relativeRank: s.relativeRank,
      relativeCartan: s.relativeCartan,
      levi: s.levi,
      centralCharacter: s.centralCharacter,
      defect: s.defect,
      harishChandraSeries: s.harishChandraSeries,
      localSystems: s.localSystems,
      characterNames: s.characterNames,
    })),
    d.series.map((s) => ({
      relativeRank: s.relativeRank,
      relativeCartan: s.relativeCartan,
      levi: s.levi,
      centralCharacter: s.centralCharacter,
      defect: s.defect,
      harishChandraSeries: s.hc < 0 ? null : s.hc,
      localSystems: s.localSystems,
      characterNames: s.characterNames,
    })),
  );
  assert(Object.isFrozen(uc.classes) && uc.classes.every(Object.isFrozen));
  assert(Object.isFrozen(series) && series.every(Object.isFrozen));
}

function seriesData(api: FixtureAPI, series: readonly UnipotentHarishChandraSeries[]) {
  return series.map((s) => ({
    relativeRank: s.relativeRank,
    relativeCartan: s.relativeCartan.map((r) =>
      r.map((v) => api.CyclotomicNumber.of(v).toCanonical(24)),
    ),
    levi: s.levi,
    characterIndices: s.characterIndices,
    parameterExponents: s.parameterExponents,
    cuspidalName: s.cuspidalName,
    frobeniusEigenvalue: s.frobeniusEigenvalue,
  }));
}

/** Standalone labels, root-component parameters, exact degrees, Fourier families and HC series. */
export function verifySO4Characters(api: FixtureAPI, entry: SO4Case): void {
  const input = splitSO4Input(api, entry);
  const actual = api.unipotentCharacters(input);
  const expected = entry.data.catalog;
  assert.deepEqual(
    actual.characters.map((c) => ({
      name: c.name,
      parameter: c.parameter,
      aTwice: 2 * c.a,
      ATwice: 2 * c.A,
      frobeniusEigenvalue: c.frobeniusEigenvalue,
    })),
    expected.characters.map(({ degree: _degree, fakeDegree: _fake, ...c }) => c),
  );
  matrix(api, [actual.characters.map((c) => c.degree)], [expected.characters.map((c) => c.degree)]);
  matrix(
    api,
    [actual.characters.map((c) => c.fakeDegree)],
    [expected.characters.map((c) => c.fakeDegree)],
  );
  assert.deepEqual(
    actual.families.map((f) => ({
      ...f,
      fourier: f.fourier.map((r) => r.map((c) => api.CyclotomicNumber.of(c).toCanonical(24))),
    })),
    expected.families,
  );
  assert.deepEqual(seriesData(api, actual.harishChandraSeries), expected.harishChandraSeries);
  const almost = seriesData(api, actual.almostHarishChandraSeries);
  // The pinned reducible almost-series constructor reuses root indices and
  // reports A1 instead of A1 x A1. Keep its literal frame, compare unaffected
  // fields, and check the rank-two frame from the two commuting reflections.
  assert.deepEqual(
    almost.map(({ relativeRank: _rank, relativeCartan: _cartan, ...rest }) => rest),
    expected.almostHarishChandraSeries.map(
      ({ relativeRank: _rank, relativeCartan: _cartan, ...rest }) => rest,
    ),
  );
  assert.equal(expected.almostHarishChandraSeries[0].relativeRank, 1);
  assert.equal(almost[0].relativeRank, 2);
  assert.deepEqual(actual.almostHarishChandraSeries[0].relativeCartan, [
    [2, 0],
    [0, 2],
  ]);
}

function localColumns(
  api: FixtureAPI,
  scalar: readonly (readonly CyclotomicHalfPolynomial[])[],
  d: Source,
): readonly (readonly CyclotomicHalfPolynomial[])[] {
  return scalar.map((row) =>
    d.localSystems.map(([c, a]) => {
      let p = new api.CyclotomicHalfPolynomial([]);
      const group = d.classes[c];

      for (const [j, [support, b]] of d.rationalClasses.entries()) {
        if (support !== c) {
          continue;
        }

        const character = group.characters[a][b];
        assert(character.slice(1).every((x) => x === '0'));
        const [n, denominator = '1'] = character[0].split('/');
        const weight = new api.Rational(
          BigInt(n) * BigInt(group.componentClassSizes[b]),
          BigInt(denominator) * BigInt(group.componentGroupOrder),
        );
        p = p.add(row[j].mul(new api.CyclotomicHalfPolynomial([weight])));
      }

      return p;
    }),
  );
}

/** Complete symbolic coefficients and native labels in rational-class and local-system columns. */
export function verifySO4Values(
  api: FixtureAPI,
  entry: SO4Case,
  kind: 'green' | 'unipotent',
): void {
  const input = splitSO4Input(api, entry);
  const uc = api.unipotentClasses(input, entry.characteristic);
  let make = api.unipotentValues;
  let local: 'localGreen' | 'localUnipotent' = 'localUnipotent';

  if (kind === 'green') {
    make = api.greenTable;
    local = 'localGreen';
  }

  const table = make(uc, { exact: true, fieldSize: entry.fieldSize });
  assert.equal(table.uc, uc);
  assert.deepEqual(table.classes, entry.data.rationalClasses);
  assert.deepEqual(table.columnNames, entry.data.columnNames);
  let rows = entry.data.catalog.characters.map((c) => c.name);

  if (kind === 'green') {
    rows = entry.data.series.flatMap((s) =>
      s.greenClassNames.map((name) => {
        if (s.relativeRank === 0) {
          return 'cuspidal';
        }

        return name;
      }),
    );
  }

  assert.deepEqual(table.rowNames, rows);

  if (kind === 'green') {
    assert.deepEqual(
      table.rowWords,
      entry.data.series.flatMap((s) => s.greenWords),
    );
    assert.deepEqual(
      table.rowSeries,
      entry.data.series.flatMap((s, i) => s.greenWords.map(() => i)),
    );
  }
  matrix(api, table.scalar, entry.data[kind]);
  matrix(api, localColumns(api, table.scalar, entry.data), entry.data[local]);
  matrix(api, [table.cardClass], [entry.data.classSizes]);
  const rational = make(uc, { fieldSize: entry.fieldSize });
  matrix(api, rational.scalar, entry.data[kind]);
  assert(Object.isFrozen(table.scalar) && table.scalar.every(Object.isFrozen));
}

/** Exact P, L and omega in every native Springer series, with original lattice/Frobenius context. */
export function verifySO4ICC(api: FixtureAPI, entry: SO4Case): void {
  const input = splitSO4Input(api, entry);
  const uc = api.unipotentClasses(input, entry.characteristic);

  for (const [i, expected] of entry.data.series.entries()) {
    const table = api.iccTable(uc, i, { exact: true, fieldSize: entry.fieldSize });
    assert.equal(table.uc, uc);
    assert.equal(table.group, uc.group);
    assert.equal(table.coset, uc.coset);
    assert.equal(table.seriesCount, entry.data.series.length);
    assert.equal(table.relativeRank, expected.relativeRank);
    assert.deepEqual(table.relativeCartan, expected.relativeCartan);
    assert.deepEqual(table.localSystems, expected.localSystems);
    assert.deepEqual(table.centralCharacter, expected.centralCharacter);
    assert.deepEqual(table.levi, expected.levi);

    for (const key of ['dimBu', 'blocks', 'rowNames', 'columnNames'] as const) {
      assert.deepEqual(table[key], expected.icc[key]);
    }

    for (const key of ['scalar', 'L', 'omega'] as const) {
      matrix(api, table[key], expected.icc[key]);
    }
  }
}

/** Existing Spin4/PSO4 tensor paths retain their own integral lattices and component profiles. */
export function verifySO4Control(api: FixtureAPI, entry: SO4Control): void {
  const uc = api.unipotentClasses(api.rootdatum(entry.family, 4), entry.characteristic);
  assert.deepEqual(
    uc.rationalClassCounts(entry.fieldSize),
    entry.data.classes.map((_, i) => entry.data.rationalClasses.filter(([j]) => i === j).length),
  );
  matrix(
    api,
    api.greenTable(uc, { exact: true, fieldSize: entry.fieldSize }).scalar,
    entry.data.green,
  );
  matrix(
    api,
    api.unipotentValues(uc, { exact: true, fieldSize: entry.fieldSize }).scalar,
    entry.data.unipotent,
  );
}

/** Identical full comparisons for the packed and freshly installed public API. */
export function verifySplitSO4Fixtures(api: FixtureAPI): { cases: number; controls: number } {
  const fixture = readFixture(
    'split-so-four.json',
    new URL('./oracles/split-so-four.json', import.meta.url),
  );
  verifySO4Inventory(api, fixture);

  for (const c of fixture.cases) {
    verifySO4Classes(api, c);
    verifySO4Characters(api, c);
    verifySO4Values(api, c, 'green');
    verifySO4Values(api, c, 'unipotent');
    verifySO4ICC(api, c);
  }

  for (const c of fixture.controls) {
    verifySO4Control(api, c);
  }

  return { cases: fixture.cases.length, controls: fixture.controls.length };
}
