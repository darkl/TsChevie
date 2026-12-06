import assert from 'node:assert/strict';
import type {
  CyclotomicHalfPolynomial,
  RootDatum,
  RootDatumCoset,
  RootDatumProduct,
} from '../../src/index.js';
import type { FixtureAPI } from './FixtureAPI.ts';
import { readFixture } from './FixtureIO.ts';
import type { CyclotomicTerms, HalfPolynomial } from './FixtureTypes.ts';
import type { OracleFixtureMap } from './OracleFixtureTypes.ts';
import { productTuples } from './verify-products.ts';
import { canonicalUnitaryPolynomial } from './verify-unitary-values.ts';
import { forkRevision, forkUrl } from './verify.ts';

export type TorusTableCase = OracleFixtureMap['torus-tables.json']['cases'][number];
type Factor = RootDatum | RootDatumCoset;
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
    actual.map((row) => row.map((p) => canonical(api, p))),
    expected.map((row) => row.map((p) => canonical(api, p))),
  );
}

/** Construct named boundaries and general torus data, retaining the exact factor Frobenius. */
export function torusTableInput(
  api: FixtureAPI,
  entry: TorusTableCase,
): { input: Factor | RootDatumProduct; factors: readonly Factor[] } {
  const named: ReadonlyMap<string, () => Factor> = new Map<string, () => Factor>([
    ['gl1', () => api.rootdatum('gl', 1)],
    ['u1', () => api.rootdatum('u', 1)],
    ['gl2', () => api.rootdatum('gl', 2)],
    ['u2', () => api.rootdatum('u', 2)],
    ['sl2', () => api.rootdatum('sl', 2)],
  ]);
  const factors = entry.factors.map((record, i) => {
    const create = named.get(entry.labels[i]);
    let input: Factor;

    if (create !== undefined) {
      input = create();
    } else if (record.datum.coset) {
      input = api.torus(record.datum.F);
    } else {
      input = api.torus(record.datum.rank);
    }

    let group: RootDatum;

    if ('W' in input) {
      group = input.W;
    } else {
      group = input;
    }
    let F = Array.from({ length: group.rank }, (_, i) =>
      Array.from({ length: group.rank }, (_, j) => Number(i === j)),
    );

    if ('F' in input) {
      F = input.F.map((row) => [...row]);
    }

    assert.deepEqual(F, record.datum.F);
    assert.equal(group.rank, record.datum.rank);
    assert.deepEqual(group.simpleroots, record.datum.simpleRoots);
    assert.deepEqual(group.simplecoroots, record.datum.simpleCoroots);
    return input;
  });
  let input: Factor | RootDatumProduct = factors[0];

  if (factors.length > 1) {
    input = api.directProduct(...factors);
    assert.deepEqual(input.W.simpleroots, entry.whole.datum.simpleRoots);
    assert.deepEqual(input.W.simplecoroots, entry.whole.datum.simpleCoroots);
    assert.deepEqual(
      input.pullback(3),
      entry.whole.datum.F.map((r) => r.map((v) => 3n * BigInt(v))),
    );
  }

  return { input, factors };
}

/** Pin native labels, full exact coefficient matrices and independent factor/whole agreement. */
export function verifyTorusTableInventory(
  api: FixtureAPI,
  fixture: OracleFixtureMap['torus-tables.json'],
): void {
  assert.equal(fixture.schema, 'chevie-torus-tables-v1');
  assert.equal(fixture.source.revision, forkRevision);
  assert.equal(fixture.source.url, forkUrl);
  assert.equal(fixture.source.license, 'MIT');
  assert.equal(fixture.cases.length, 24);
  assert(fixture.cases.some((c) => c.labels.join(',') === 'gl2,gl1'));
  assert(fixture.cases.some((c) => c.whole.springerSeries.length === 2));

  for (const entry of fixture.cases) {
    const nonTorus = entry.factors.filter((f) => f.datum.simpleRoots.length > 0);
    assert(
      nonTorus.length <= 1,
      'The native/tensor class-index certificate requires at most one non-torus factor',
    );
    const reference = nonTorus[0] ?? entry.factors[0];

    for (const key of [
      'classes',
      'closureCovers',
      'rationalClasses',
      'localSystems',
      'green',
      'unipotent',
      'localGreen',
      'localUnipotent',
      'classSizes',
    ] as const) {
      assert.deepEqual(
        entry.whole[key],
        reference[key],
        'Whole oracle must independently preserve torus inflation: ' + key,
      );
    }

    for (const record of [entry.whole, ...entry.factors]) {
      for (const key of ['green', 'unipotent', 'localGreen', 'localUnipotent'] as const) {
        for (const row of record[key]) {
          for (const p of row) {
            assert.deepEqual(canonical(api, p), p, 'Oracle terms must already be canonical');
          }
        }
      }
    }
  }
}

function geometricTuples(entry: TorusTableCase): number[][] {
  return productTuples(entry.factors.map((f) => f.classes.length));
}

function columnNames(entry: TorusTableCase): string[] {
  return entry.whole.rationalClasses.map(([c, a]) =>
    geometricTuples(entry)
      [c].map((support, i) => {
        const factor = entry.factors[i];
        let component = 0;

        if (factor.classes[support].componentGroupOrder > 1) {
          component = a;
        }

        const column = factor.rationalClasses.findIndex(
          ([x, y]) => x === support && y === component,
        );
        assert(column >= 0);
        return factor.rationalClassNames[column];
      })
      .join(','),
  );
}

/** Check labels and field-aware Springer metadata with no value or ICC construction. */
export function verifyTorusMetadata(api: FixtureAPI, entry: TorusTableCase): void {
  const { input } = torusTableInput(api, entry);
  const uc = api.unipotentClasses(input, entry.characteristic);
  const tuples = geometricTuples(entry);
  assert.deepEqual(
    uc.classes.map((c) => c.name),
    tuples.map((t) => t.map((v, i) => entry.factors[i].classes[v].name).join(',')),
  );
  for (const [i, c] of uc.classes.entries()) {
    const expected = entry.whole.classes[i];

    for (const key of ['dimension', 'dimBu', 'componentGroupOrder'] as const) {
      assert.equal(c[key], expected[key]);
    }

    if (entry.factors.length === 1) {
      assert.deepEqual(c.partition, expected.partition);
      assert.deepEqual(c.componentClassNames, expected.componentClassNames);
      assert.deepEqual(c.componentCharacterNames, expected.componentCharacterNames);
    } else {
      assert.deepEqual(c.factorClassIndices, tuples[i]);
    }
  }

  assert.deepEqual(uc.closureCovers, entry.whole.closureCovers);
  assert.deepEqual(uc.rationalClassesAt(entry.fieldSize), entry.whole.rationalClasses);
  assert.deepEqual(uc.rationalClassNamesAt(entry.fieldSize), columnNames(entry));
  assert.deepEqual(
    uc.rationalClassCounts(entry.fieldSize),
    uc.classes.map((_, i) => entry.whole.rationalClasses.filter(([c]) => c === i).length),
  );
  const series = uc.springerSeriesAt(entry.fieldSize);
  assert.equal(series.length, entry.whole.springerSeries.length);

  for (const [i, s] of series.entries()) {
    const expected = entry.whole.springerSeries[i];

    for (const key of [
      'relativeRank',
      'relativeCartan',
      'levi',
      'centralCharacter',
      'defect',
      'harishChandraSeries',
      'localSystems',
    ] as const) {
      assert.deepEqual(s[key], expected[key], 'Springer ' + key);
    }
  }

  assert(Object.isFrozen(uc.classes) && Object.isFrozen(series));
}

function greenRows(entry: TorusTableCase): number[][] {
  return productTuples(entry.factors.map((f) => f.springerSeries.length)).flatMap((series) =>
    productTuples(
      series.map((s, i) => entry.factors[i].springerSeries[s].greenRowNames.length),
    ).map((row) =>
      row.map(
        (r, i) =>
          r +
          entry.factors[i].springerSeries
            .slice(0, series[i])
            .reduce((n, s) => n + s.greenRowNames.length, 0),
      ),
    ),
  );
}

function localColumns(
  api: FixtureAPI,
  table: readonly (readonly CyclotomicHalfPolynomial[])[],
  entry: TorusTableCase,
): readonly (readonly CyclotomicHalfPolynomial[])[] {
  return table.map((row) =>
    entry.whole.localSystems.map(([c, a]) => {
      let result = new api.CyclotomicHalfPolynomial([]);
      const component = entry.whole.classes[c];

      for (const [j, [support, b]] of entry.whole.rationalClasses.entries()) {
        if (support !== c) {
          continue;
        }

        const values = component.componentCharacters[a][b];
        assert(
          values.slice(1).every((v) => v === '0'),
          'These torus products have real C1/C2 component characters',
        );
        const [n, d = '1'] = values[0].split('/');
        const weight = new api.Rational(
          BigInt(n) * BigInt(component.componentClassSizes[b]),
          BigInt(d) * BigInt(component.componentGroupOrder),
        );
        result = result.add(row[j].mul(new api.CyclotomicHalfPolynomial([weight])));
      }

      return result;
    }),
  );
}

/** Compare every value coefficient in both rational-class and component-character column modes. */
export function verifyTorusValues(
  api: FixtureAPI,
  entry: TorusTableCase,
  kind: 'green' | 'unipotent',
): void {
  const { input } = torusTableInput(api, entry);
  const uc = api.unipotentClasses(input, entry.characteristic);
  let make = api.unipotentValues;

  if (kind === 'green') {
    make = api.greenTable;
  }
  const table = make(uc, { exact: true, fieldSize: entry.fieldSize });
  assert.deepEqual(table.classes, entry.whole.rationalClasses);
  assert.deepEqual(table.columnNames, columnNames(entry));
  let rows = productTuples(entry.factors.map((f) => f.characterNames.length));

  if (kind === 'green') {
    rows = greenRows(entry);
  }

  const names = entry.factors.map((f) => {
    if (kind === 'unipotent') {
      return f.characterNames;
    }

    return f.springerSeries.flatMap((s, i) =>
      s.greenRowNames.map((name) => {
        if (s.relativeRank === 0) {
          if (i === 0) {
            return 'Id';
          }

          return 'cuspidal';
        }

        return name;
      }),
    );
  });
  assert.deepEqual(
    table.rowNames,
    rows.map((row) => row.map((r, i) => names[i][r]).join('\\otimes ')),
  );

  if (entry.factors.length > 1) {
    assert.deepEqual(table.factorRows, rows);
  }

  matrix(api, table.scalar, entry.whole[kind]);
  let localKey: 'localGreen' | 'localUnipotent' = 'localUnipotent';

  if (kind === 'green') {
    localKey = 'localGreen';
  }
  matrix(api, localColumns(api, table.scalar, entry), entry.whole[localKey]);
  assert.deepEqual(
    table.cardClass.map((p) => canonical(api, p)),
    entry.whole.classSizes.map((p) => canonical(api, p)),
  );
  assert(Object.isFrozen(table.scalar) && table.scalar.every(Object.isFrozen));
}

/** Preserve direct torus ICC and compare product P, L and omega with literal whole-group oracles. */
export function verifyTorusICC(api: FixtureAPI, entry: TorusTableCase): void {
  const { input } = torusTableInput(api, entry);
  const uc = api.unipotentClasses(input, entry.characteristic);

  for (const [i, expected] of entry.whole.springerSeries.entries()) {
    const table = api.iccTable(uc, i, { exact: true, fieldSize: entry.fieldSize });
    assert.equal(table.uc, uc);
    assert.equal(table.seriesCount, entry.whole.springerSeries.length);
    assert.equal(table.group, uc.group);
    assert.equal(table.coset, uc.coset);
    assert.equal(table.relativeRank, expected.relativeRank);
    const selection = productTuples(entry.factors.map((f) => f.springerSeries.length))[i];
    const factors = selection.map((s, j) => entry.factors[j].springerSeries[s]);

    for (const key of ['rowNames', 'columnNames'] as const) {
      const names = productTuples(factors.map((f) => f[key].length)).map((row) =>
        row.map((v, j) => factors[j][key][v]).join('\\otimes '),
      );
      assert.deepEqual(table[key], names);
    }

    assert.deepEqual(table.localSystems, expected.localSystems);
    assert.deepEqual(table.dimBu, expected.dimBu);
    assert.deepEqual(table.blocks, expected.blocks);
    assert.deepEqual(table.centralCharacter, expected.centralCharacter);
    assert.deepEqual(table.relativeCartan, expected.relativeCartan);
    assert.deepEqual(table.levi, expected.levi);

    for (const key of ['scalar', 'L', 'omega'] as const) {
      matrix(api, table[key], expected[key]);
    }
  }
}

/** Run the same full exact fixture comparisons against the installed public package. */
export function verifyTorusFixtures(api: FixtureAPI): { cases: number; matrices: number } {
  const fixture = readFixture(
    'torus-tables.json',
    new URL('./oracles/torus-tables.json', import.meta.url),
  );
  verifyTorusTableInventory(api, fixture);

  for (const entry of fixture.cases) {
    verifyTorusMetadata(api, entry);
    verifyTorusValues(api, entry, 'green');
    verifyTorusValues(api, entry, 'unipotent');
    verifyTorusICC(api, entry);
  }

  return {
    cases: fixture.cases.length,
    matrices: fixture.cases.reduce((n, c) => n + 4 + 3 * c.whole.springerSeries.length, 0),
  };
}
