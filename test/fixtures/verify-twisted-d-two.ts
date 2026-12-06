import assert from 'node:assert/strict';
import type {
  CyclotomicHalfPolynomial,
  RootDatum,
  RootDatumCoset,
  UnipotentHarishChandraSeries,
} from '../../src/index.js';
import type { FixtureAPI } from './FixtureAPI.ts';
import { readFixture } from './FixtureIO.ts';
import type { OracleFixtureMap } from './OracleFixtureTypes.ts';
import type { CyclotomicTerms, HalfPolynomial } from './FixtureTypes.ts';
import { canonicalUnitaryPolynomial } from './verify-unitary-values.ts';
import { forkRevision, forkUrl } from './verify.ts';

export type TwistedD2Case = OracleFixtureMap['twisted-d-two.json']['cases'][number];
type Data = TwistedD2Case['data'];
const basis = {
  cyclotomicOrder: 24,
  cyclotomicModulus: ['1', '0', '0', '0', '-1', '0', '0', '0', '1'],
};

function matrix(
  api: FixtureAPI,
  actual: readonly (readonly HalfPolynomial[])[],
  expected: readonly (readonly CyclotomicTerms[])[],
): void {
  assert.deepEqual(
    actual.map((r) => r.map((p) => canonicalUnitaryPolynomial(api, p, basis))),
    expected.map((r) => r.map((p) => canonicalUnitaryPolynomial(api, p, basis))),
  );
}

/** Reconstruct native constructors or literal paired lattices and full factor-permuting F. */
export function twistedD2Input(api: FixtureAPI, entry: TwistedD2Case): RootDatumCoset {
  const d = entry.data;
  const constructors = new Map<string, () => RootDatumCoset>([
    ['so-', () => api.rootdatum('so-', 4)],
    ['pso-', () => api.rootdatum('pso-', 4)],
    ['spin-', () => api.rootdatum('spin-', 4)],
    ['gpin-', () => api.rootdatum('gpin-', 4)],
    ['gspin-', () => api.rootdatum('gspin-', 4)],
    ['cso-', () => api.spets(api.rootdatum('cso', 4), [1, 0])],
  ]);
  let input: RootDatumCoset;
  const make = constructors.get(entry.family);

  if (entry.variant === 'standard' && make !== undefined) {
    input = make();
  } else {
    input = api.spets(new api.RootDatum(d.simpleRoots, d.simpleCoroots, { rank: d.rank }), d.F);
  }

  assert.equal(input.W.rank, d.rank);
  assert.deepEqual(input.W.simpleroots, d.simpleRoots);
  assert.deepEqual(input.W.simplecoroots, d.simpleCoroots);
  assert.deepEqual(input.F, d.F);
  assert.deepEqual(input.phi.slice(0, 2), [1, 0]);
  return input;
}

function context(
  input: RootDatumCoset,
  actual: {
    readonly group: RootDatum;
    readonly coset?: RootDatumCoset;
  },
): void {
  assert.equal(actual.group, input.W);
  assert.equal(actual.coset, input);
}

function lift(d: Data, pairs: readonly (readonly [number, number])[]) {
  return pairs.map(([c, a]) => [c, d.componentDescent[c].stableCharacterIndices[a]]);
}

function seriesData(api: FixtureAPI, series: readonly UnipotentHarishChandraSeries[]) {
  return series.map((s) => ({
    ...s,
    relativeCartan: s.relativeCartan.map((r) =>
      r.map((x) => api.CyclotomicNumber.of(x).toCanonical(24)),
    ),
  }));
}

/** Pin all native inputs, exact coefficient conventions, isogenies and reference omissions. */
export function verifyTwistedD2Inventory(
  api: FixtureAPI,
  fixture: OracleFixtureMap['twisted-d-two.json'],
): void {
  assert.equal(fixture.schema, 'chevie-twisted-d-two-v1');
  assert.equal(fixture.source.revision, forkRevision);
  assert.equal(fixture.source.url, forkUrl);
  assert.equal(fixture.source.license, 'MIT');
  assert.equal(fixture.cases.length, 54);
  assert.equal(fixture.cases.filter((c) => c.data.nativeValuesError !== '').length, 27);

  for (const entry of fixture.cases) {
    const input = twistedD2Input(api, entry);
    const d = entry.data;
    assert.deepEqual(
      d.classes.map((c) => c.name),
      ['11,11', '2,2'],
    );
    assert.deepEqual(
      d.geometricClasses.map((c) => c.partition),
      [
        [1, 1, 1, 1],
        [3, 1],
      ],
    );
    assert.deepEqual(
      d.classes.map((c) => c.dimBu),
      [2, 0],
    );
    assert.deepEqual(
      d.catalog.characters.map((c) => c.name),
      ['11', '2'],
    );
    assert.deepEqual(d.catalog.harishChandraSeries[0].parameterExponents, [2]);
    assert.deepEqual(d.catalog.almostHarishChandraSeries[0].relativeFrobenius, [1, 0]);
    assert.equal(d.catalog.almostHarishChandraSeries[0].relativeRank, 2);

    if (entry.variant === 'central-four') {
      assert.equal(input.order, 4);
    }

    for (const key of ['green', 'localGreen', 'unipotent', 'localUnipotent'] as const) {
      for (const row of d[key]) {
        for (const p of row) {
          assert.deepEqual(canonicalUnitaryPolynomial(api, p, basis), p);
        }
      }
    }
  }
}

/** Full geometric components and field-stable Springer indices, without value construction. */
export function verifyTwistedD2Classes(api: FixtureAPI, entry: TwistedD2Case): void {
  const input = twistedD2Input(api, entry);
  const uc = api.unipotentClasses(input, entry.characteristic);
  const d = entry.data;
  context(input, uc);
  assert.equal(uc.productFrobenius, undefined);
  assert.deepEqual(uc.closureCovers, d.closure);
  assert.deepEqual(uc.rationalClassesAt(entry.fieldSize), d.rationalClasses);
  assert.deepEqual(uc.rationalClassNamesAt(entry.fieldSize), d.columnNames);
  assert.deepEqual(uc.rationalClassNames, d.columnNames);
  assert.deepEqual(
    uc.rationalClassCounts(entry.fieldSize),
    d.geometricClasses.map((_, i) => d.rationalClasses.filter(([c]) => c === i).length),
  );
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
    d.geometricClasses.map(
      ({
        name,
        partition,
        dimension,
        dimBu,
        componentGroupOrder,
        componentClassNames,
        componentCharacterNames,
      }) => ({
        name,
        partition,
        dimension,
        dimBu,
        componentGroupOrder,
        componentClassNames,
        componentCharacterNames,
      }),
    ),
  );

  for (const [i, c] of uc.classes.entries()) {
    const f = d.componentDescent[i];

    if (f.classPermutation.some((p, j) => p !== j)) {
      const { representatives: _reps, ...expected } = f;
      assert.deepEqual(c.componentFrobenius, expected);
    }
  }

  const actual = uc.springerSeriesAt(entry.fieldSize);
  assert.deepEqual(actual, uc.springerSeries);
  assert.deepEqual(
    actual.map((s) => ({
      relativeRank: s.relativeRank,
      relativeCartan: s.relativeCartan,
      relativeFrobenius: s.relativeFrobenius ?? [],
      levi: s.levi,
      centralCharacter: s.centralCharacter,
      localSystems: s.localSystems,
      harishChandraSeries: s.harishChandraSeries,
      defect: s.defect,
      characterNames: s.characterNames,
    })),
    d.series.map((s) => ({
      relativeRank: s.relativeRank,
      relativeCartan: s.relativeCartan,
      relativeFrobenius: s.relativeFrobenius,
      levi: s.levi,
      centralCharacter: s.centralCharacter,
      localSystems: lift(d, s.localSystems),
      harishChandraSeries: s.hc < 0 ? null : s.hc,
      defect: 0,
      characterNames: s.characterNames,
    })),
  );
  assert(Object.isFrozen(uc.classes) && uc.classes.every(Object.isFrozen));
}

/** Native orbit partition parameters, exact degrees, actual/almost series and Fourier families. */
export function verifyTwistedD2Characters(api: FixtureAPI, entry: TwistedD2Case): void {
  const input = twistedD2Input(api, entry);
  const catalog = api.unipotentCharacters(input);
  const source = entry.data.catalog;
  context(input, catalog);
  assert.deepEqual(
    catalog.characters.map((c) => ({
      name: c.name,
      parameter: c.parameter,
      aTwice: 2 * c.a,
      ATwice: 2 * c.A,
      frobeniusEigenvalue: c.frobeniusEigenvalue,
    })),
    source.characters.map(({ degree: _d, fakeDegree: _f, ...metadata }) => metadata),
  );
  matrix(api, [catalog.characters.map((c) => c.degree)], [source.characters.map((c) => c.degree)]);
  matrix(
    api,
    [catalog.characters.map((c) => c.fakeDegree)],
    [source.characters.map((c) => c.fakeDegree)],
  );
  assert.deepEqual(seriesData(api, catalog.harishChandraSeries), source.harishChandraSeries);
  assert.deepEqual(
    seriesData(api, catalog.almostHarishChandraSeries),
    source.almostHarishChandraSeries,
  );
  assert.deepEqual(
    catalog.families.map((f) => ({
      ...f,
      fourier: f.fourier.map((r) => r.map((x) => api.CyclotomicNumber.of(x).toCanonical(24))),
    })),
    source.families,
  );
}

function localColumns(
  api: FixtureAPI,
  values: readonly (readonly CyclotomicHalfPolynomial[])[],
  d: Data,
) {
  return values.map((row) =>
    d.localSystems.map(([c, a]) => {
      let sum = new api.CyclotomicHalfPolynomial([]);
      const full = d.geometricClasses[c];
      const descent = d.componentDescent[c];
      const chi = descent.stableCharacterIndices[a];

      for (const [j, [support, b]] of d.rationalClasses.entries()) {
        if (support !== c) {
          continue;
        }

        const value = full.characters[chi][descent.representatives[b]];
        assert(value.slice(1).every((x) => x === '0'));
        const [n, denominator = '1'] = value[0].split('/');
        const weight = new api.Rational(
          BigInt(n) * BigInt(descent.twistedClassSizes[b]),
          BigInt(denominator) * BigInt(full.componentGroupOrder),
        );
        sum = sum.add(row[j].mul(new api.CyclotomicHalfPolynomial([weight])));
      }

      return sum;
    }),
  );
}

/** Every exact Green/value coefficient in native rational and Frobenius-local-system columns. */
export function verifyTwistedD2Values(
  api: FixtureAPI,
  entry: TwistedD2Case,
  kind: 'green' | 'unipotent',
): void {
  const input = twistedD2Input(api, entry);
  const uc = api.unipotentClasses(input, entry.characteristic);
  context(input, uc);
  let make: typeof api.unipotentValues = api.greenTable;
  let local: 'localGreen' | 'localUnipotent' = 'localGreen';
  let names = entry.data.series.flatMap((s) =>
    s.greenClassNames.map((name) => {
      if (s.relativeRank === 0) {
        return 'cuspidal';
      }

      return name;
    }),
  );

  if (kind === 'unipotent') {
    make = api.unipotentValues;
    local = 'localUnipotent';
    names = entry.data.catalog.characters.map((c) => c.name);
  }

  const table = make(uc, { exact: true, fieldSize: entry.fieldSize });
  assert.equal(table.uc, uc);
  assert.deepEqual(table.classes, entry.data.rationalClasses);
  assert.deepEqual(table.columnNames, entry.data.columnNames);
  assert.deepEqual(table.rowNames, names);
  matrix(api, table.scalar, entry.data[kind]);
  matrix(api, localColumns(api, table.scalar, entry.data), entry.data[local]);
  matrix(api, [table.cardClass], [entry.data.classSizes]);
  matrix(api, make(uc, { fieldSize: entry.fieldSize }).scalar, entry.data[kind]);

  if (kind === 'green') {
    assert.deepEqual(
      table.rowSeries,
      entry.data.series.flatMap((s, i) => s.greenWords.map(() => i)),
    );
    assert.deepEqual(
      table.rowWords,
      entry.data.series.flatMap((s) => s.greenWords),
    );
  }
}

/** Full P, L and omega with native relative axes and lifted geometric component indices. */
export function verifyTwistedD2ICC(api: FixtureAPI, entry: TwistedD2Case): void {
  const input = twistedD2Input(api, entry);
  const uc = api.unipotentClasses(input, entry.characteristic);

  for (const [i, source] of entry.data.series.entries()) {
    const t = api.iccTable(uc, i, { exact: true, fieldSize: entry.fieldSize });
    context(input, t);
    assert.equal(t.seriesCount, entry.data.series.length);
    assert.equal(t.relativeRank, source.relativeRank);
    assert.deepEqual(t.relativeCartan, source.relativeCartan);
    assert.deepEqual(t.relativeFrobenius ?? [], source.relativeFrobenius);
    assert.deepEqual(t.levi, source.levi);
    assert.deepEqual(t.centralCharacter, source.centralCharacter);
    assert.deepEqual(t.localSystems, lift(entry.data, source.localSystems));
    assert.deepEqual(t.columnNames, source.characterNames);
    assert.deepEqual(t.dimBu, source.icc.dimBu);
    assert.deepEqual(t.blocks, source.icc.blocks);
    assert.deepEqual(
      t.rowNames,
      t.localSystems.map(([c, chi]) => {
        const full = entry.data.geometricClasses[c];

        if (
          full.characters[chi].every(
            (value) => value[0] === '1' && value.slice(1).every((x) => x === '0'),
          )
        ) {
          return full.name;
        }

        return full.name + '^(' + full.componentCharacterNames[chi] + ')';
      }),
    );

    for (const key of ['scalar', 'L', 'omega'] as const) {
      matrix(api, t[key], source.icc[key]);
    }
  }
}

/** Run identical complete comparisons through a packed and freshly installed public API. */
export function verifyTwistedD2Fixtures(api: FixtureAPI): { cases: number } {
  const fixture = readFixture(
    'twisted-d-two.json',
    new URL('./oracles/twisted-d-two.json', import.meta.url),
  );
  verifyTwistedD2Inventory(api, fixture);

  for (const entry of fixture.cases) {
    verifyTwistedD2Classes(api, entry);
    verifyTwistedD2Characters(api, entry);
    verifyTwistedD2Values(api, entry, 'green');
    verifyTwistedD2Values(api, entry, 'unipotent');
    verifyTwistedD2ICC(api, entry);
  }

  return { cases: fixture.cases.length };
}
