import assert from 'node:assert/strict';
import type { ExactNumericValueTable, NumericValueTable } from '../../src/index.js';
import type { FixtureAPI } from './FixtureAPI.ts';
import { requiredFixture } from './FixtureIO.ts';
import type { ValueKind } from './FixtureTypes.ts';
import { localValueKey, radicalJSON } from './FixtureTypes.ts';
import type { OracleFixtureMap } from './OracleFixtureTypes.ts';
import { verifySpinComponent } from './verify-spin-values.ts';
import { canonicalUnitaryPolynomial } from './verify-unitary-values.ts';
import { forkRevision, forkUrl } from './verify.ts';

export const spinBValueCases = [
  [5, 0, 3],
  [7, 0, 3],
  [9, 0, 3],
  [11, 0, 3],
  [13, 0, 3],
  [15, 0, 3],
  [7, 3, 3],
  [9, 5, 5],
] as const;

function rational(api: FixtureAPI, text: string) {
  const [n, d = '1'] = text.split('/');
  return new api.Rational(BigInt(n), BigInt(d));
}

function coefficient(api: FixtureAPI, coordinates: string[]) {
  return new api.CyclotomicNumber(
    4,
    coordinates.map((c) => rational(api, c)),
  );
}

function polynomial(api: FixtureAPI, terms: [number, string[]][]) {
  if (terms.length === 0) {
    return new api.CyclotomicHalfPolynomial([]);
  }
  const first = terms[0][0];
  const last = requiredFixture(terms.at(-1))[0];
  const values = Array.from({ length: last - first + 1 }, () => api.CyclotomicNumber.of(0));
  for (const [e, c] of terms) {
    values[e - first] = coefficient(api, c);
  }
  return new api.CyclotomicHalfPolynomial(values, first / 2);
}

export function verifySpinBValueInventory(fixture: OracleFixtureMap['spin-b-values.json']) {
  assert.equal(fixture.schema, 'chevie-spin-b-values-v1');
  assert.equal(fixture.source.revision, forkRevision);
  assert.equal(fixture.source.url, forkUrl);
  assert.equal(fixture.source.license, 'MIT');
  assert.equal(fixture.polynomialSchema, 'chevie-cyclotomic-half-laurent-v1');
  assert.equal(fixture.fieldSizeRelation, 'q=v^2');
  assert.deepEqual(
    fixture.cases.map((c) => [c.dimension, c.characteristic, c.fieldBranch]),
    spinBValueCases,
  );
  assert.equal(fixture.oracleGaps.length, 1);
  assert.equal(fixture.oracleGaps[0].rank, 12);
  assert.match(fixture.oracleGaps[0].error, /order 32 not implemented/);
  for (const entry of fixture.cases) {
    assert.equal(entry.cyclotomicOrder, 4);
    assert.deepEqual(entry.cyclotomicModulus, ['1', '0', '1']);
    assert.equal(entry.sourceComparison, 'full-coefficient-parity-after-label-alignment');
    let controls: number[] = [];
    if (entry.characteristic === 0 && [2, 4, 7].includes(entry.rank)) {
      controls = [9];
    }
    assert.deepEqual(entry.fieldControls, controls);
    assert.deepEqual(
      entry.localSystems,
      entry.geometricClasses.flatMap((c, i) => c.activeCharacters.map((chi) => [i, chi])),
    );
    assert.deepEqual(
      entry.localSystemNames,
      entry.localSystems.map(
        ([c, chi]) =>
          entry.geometricClasses[c].name +
          '^(' +
          entry.geometricClasses[c].componentCharacterNames[chi] +
          ')',
      ),
    );
    assert.deepEqual(
      entry.rationalClasses,
      entry.geometricClasses.flatMap((c, i) => c.retainedClasses.map((a) => [i, a])),
    );
    assert.equal(entry.green.length, entry.greenRowNames.length);
    assert.equal(entry.unipotent.length, entry.unipotentRowNames.length);
    assert(entry.symbolDegeneracies.every((d) => d === null));
    const regular = entry.geometricClasses[entry.regularClass];
    assert.equal(regular.componentOrder, 2);
    assert.equal(entry.rationalClasses.filter(([c]) => c === entry.regularClass).length, 2);
    for (const key of ['green', 'unipotent', 'localGreen', 'localUnipotent'] as const) {
      for (const row of entry[key]) {
        let columns = entry.columnNames.length;
        if (key.startsWith('local')) {
          columns = entry.localSystems.length;
        }
        assert.equal(row.length, columns);
        for (const terms of row) {
          let previous = -Infinity;
          for (const [e, c] of terms) {
            assert(Number.isSafeInteger(e) && e > previous);
            previous = e;
            assert.equal(c.length, 2);
            assert.notEqual(c[0], '0');
            assert.equal(c[1], '0');
            if (key.toLowerCase().includes('unipotent')) {
              assert.equal(e % 2, 0);
            }
          }
        }
      }
    }
  }
  const cuspidal = requiredFixture(fixture.cases.find((entry) => entry.rank === 7));
  assert(cuspidal.springerSeries.some((s) => s.faithful && s.relativeRank === 0));
  const quaternion = requiredFixture(
    cuspidal.geometricClasses.find((c) => c.partition.join(',') === '9,5,1'),
  );
  assert.equal(quaternion.componentOrder, 8);
  assert.deepEqual(quaternion.rawSourceElementOrders, [
    [1, 1],
    [2, 5],
    [4, 2],
  ]);
  assert(
    fixture.cases
      .filter((entry) => entry.rank === 5 || entry.rank === 6)
      .every((entry) => entry.green.flat().some((terms) => terms.some(([e]) => e % 2 !== 0))),
  );
}

function localColumns(
  api: FixtureAPI,
  table:
    | import('../../src/index.js').SymbolicValueTable
    | import('../../src/index.js').ExactSymbolicValueTable,
  entry: OracleFixtureMap['spin-b-values.json']['cases'][number],
) {
  return table.scalar.map((row) =>
    entry.localSystems.map(([c, chi]) => {
      let value = new api.CyclotomicHalfPolynomial([]);
      const component = entry.geometricClasses[c];
      for (const [j, [support, a]] of entry.rationalClasses.entries()) {
        if (support !== c) {
          continue;
        }
        const k = component.retainedClasses.indexOf(a);
        const weight = coefficient(api, component.componentCharacters[chi][a]).mul(
          rational(api, component.weights[k]),
        );
        value = value.add(api.CyclotomicHalfPolynomial.of(row[j]).scale(weight));
      }
      return canonicalUnitaryPolynomial(api, value, entry);
    }),
  );
}

function verifyRegular(
  api: FixtureAPI,
  table:
    | import('../../src/index.js').SymbolicValueTable
    | import('../../src/index.js').ExactSymbolicValueTable,
  entry: OracleFixtureMap['spin-b-values.json']['cases'][number],
  kind: ValueKind,
) {
  const columns = entry.rationalClasses.flatMap(([c], i) => (c === entry.regularClass ? [i] : []));
  const component = entry.geometricClasses[entry.regularClass];
  if (kind === 'unipotent') {
    const values = columns.map((j) =>
      table.scalar.map((row) => canonicalUnitaryPolynomial(api, row[j], entry)),
    );
    assert.deepEqual(values[0], values[1]);
    assert.equal(values[0].filter((p) => p.length !== 0).length, 1);
    assert(values[0].every((p) => p.length === 0 || JSON.stringify(p) === '[[0,["1","0"]]]'));
    return;
  }
  let first = 0;
  for (const series of entry.springerSeries) {
    const pair = series.localSystems.find(([c]) => c === entry.regularClass);
    for (let i = first; i < first + series.rowNames.length; i++) {
      for (const j of columns) {
        let expected: import('./FixtureTypes.ts').CyclotomicTerm[] = [];
        if (pair !== undefined) {
          expected = [
            [
              series.levi.length,
              component.componentCharacters[pair[1]][entry.rationalClasses[j][1]],
            ],
          ];
        }
        assert.deepEqual(canonicalUnitaryPolynomial(api, table.scalar[i][j], entry), expected);
      }
    }
    first += series.rowNames.length;
  }
}

/** Full Spin B coefficients, exact component inversion, SO fusion and finite-field controls. */
export function verifySpinBValueCase(
  api: FixtureAPI,
  entry: OracleFixtureMap['spin-b-values.json']['cases'][number],
  kind: ValueKind,
) {
  const group = api.rootdatum(entry.family, entry.dimension);
  const uc = api.unipotentClasses(group, entry.characteristic);
  assert.deepEqual(group.simpleroots, entry.simpleRoots);
  assert.deepEqual(group.simplecoroots, entry.simpleCoroots);
  assert.deepEqual(
    uc.classes.map((c) => c.name),
    entry.geometricClasses.map((c) => c.name),
  );
  assert.deepEqual(
    uc.classes.map((c) => c.componentGroupOrder),
    entry.geometricClasses.map((c) => c.componentOrder),
  );
  assert.deepEqual(uc.classes[entry.regularClass].componentGroupInvariantFactors, [2]);
  let table;
  if (kind === 'green') {
    table = api.greenTable(uc, { exact: true, fieldSize: entry.fieldBranch });
  } else {
    table = api.unipotentValues(uc, { fieldSize: entry.fieldBranch });
  }
  assert.equal(table.uc, uc);
  assert.deepEqual(table.rowNames, entry[`${kind}RowNames` as const]);
  assert.deepEqual(table.columnNames, entry.columnNames);
  assert.deepEqual(table.classes, entry.rationalClasses);
  assert.deepEqual(
    table.columnPartitions,
    entry.rationalClasses.map(([c]) => entry.geometricClasses[c].partition),
  );
  if (kind === 'green') {
    assert.deepEqual(table.rowBipartitions, entry.rowBipartitions);
    assert.deepEqual(
      table.rowDegeneracies ?? table.rowNames.map(() => null),
      entry.rowDegeneracies,
    );
  } else {
    assert.deepEqual(
      requiredFixture(table.rowSymbols).map((s) => s.toJSON()),
      entry.unipotentSymbols,
    );
  }
  const actual = table.scalar.map((row) =>
    row.map((p) => canonicalUnitaryPolynomial(api, p, entry)),
  );
  assert.deepEqual(actual, entry[kind]);
  assert.deepEqual(localColumns(api, table, entry), entry[localValueKey(kind)]);
  assert.deepEqual(
    table.cardClass.map((p) => canonicalUnitaryPolynomial(api, p, entry)),
    entry.classSizes,
  );
  verifyRegular(api, table, entry, kind);
  for (const component of entry.geometricClasses) {
    verifySpinComponent(api, {
      order: component.componentOrder,
      classSizes: component.componentClassSizes,
      characters: component.componentCharacters,
      active: component.activeCharacters,
      retained: component.retainedClasses,
      weights: component.weights,
    });
  }
  const soGroup = api.rootdatum('so', entry.dimension);
  let so;
  if (kind === 'green') {
    so = api.greenTable(soGroup);
  } else {
    so = api.unipotentValues(soGroup);
  }
  assert.deepEqual(so.columnNames, entry.adjointColumnNames);
  const descending = so.scalar.map((row) =>
    entry.adjointFusion.map((j) => canonicalUnitaryPolynomial(api, row[j], entry)),
  );
  assert.deepEqual(actual.slice(0, descending.length), descending);
  const expected = entry[kind].map((row) => row.map((p) => polynomial(api, p)));
  let numericEntries = 0;
  let fields = [9, 25];
  if (entry.characteristic === 3) {
    fields = [9, 81];
  } else if (entry.characteristic === 5) {
    fields = [25, 625];
  }
  for (const q of fields) {
    const numeric: ExactNumericValueTable | NumericValueTable = table.specialize(q);
    let direct;
    if (kind === 'green') {
      direct = api.greenTable(group, q, { exact: true });
    } else {
      direct = api.unipotentValues(group, q);
    }
    assert.deepEqual(direct.columnNames, entry.columnNames);
    assert.deepEqual(
      uc.rationalClassCounts(q),
      entry.geometricClasses.map((c) => c.retainedClasses.length),
    );
    const field = BigInt(q);
    assert.equal(
      numeric.cardClass.reduce((sum, size) => sum + size, 0n),
      field ** BigInt(2 * entry.rank ** 2),
    );
    let order = field ** BigInt(entry.rank ** 2);
    for (let i = 1; i <= entry.rank; i++) {
      order *= field ** BigInt(2 * i) - 1n;
    }
    for (const [j, [c]] of numeric.classes.entries()) {
      if (c === entry.regularClass) {
        assert.equal(numeric.cardClass[j], order / (2n * field ** BigInt(entry.rank)));
      }
    }
    for (const [i, row] of expected.entries()) {
      for (const [j, p] of row.entries()) {
        const value = p.evaluate(q);
        if (kind === 'green') {
          assert.deepEqual(radicalJSON(api, numeric.scalar[i][j]), value.toJSON());
          assert.deepEqual(radicalJSON(api, direct.scalar[i][j]), value.toJSON());
        } else {
          assert.equal(numeric.scalar[i][j], value.toBigInt());
          assert.equal(direct.scalar[i][j], value.toBigInt());
        }
        numericEntries += 2;
      }
    }
  }
  const local = entry[localValueKey(kind)];
  return {
    polynomials: entry[kind].flat().length + local.flat().length,
    coefficients: [...entry[kind], ...local].flat().reduce((sum, p) => sum + p.length, 0),
    numericEntries,
  };
}
