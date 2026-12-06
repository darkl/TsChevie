import assert from 'node:assert/strict';
import type { FixtureAPI } from './FixtureAPI.ts';
import { requiredFixture } from './FixtureIO.ts';
import type {
  ComponentCharacterControl,
  CyclotomicTerms,
  HalfPolynomial,
  RegularSpinColumns,
  SpinColumns,
  ValueKind,
} from './FixtureTypes.ts';
import { datumOf, localValueKey, radicalJSON } from './FixtureTypes.ts';
import type { OracleFixtureMap } from './OracleFixtureTypes.ts';
import { canonicalUnitaryPolynomial } from './verify-unitary-values.ts';
import { forkRevision, forkUrl } from './verify.ts';
interface SpinPolynomialTable {
  readonly scalar: readonly (readonly HalfPolynomial[])[];
}

export const spinValueCases = [
  ['spin-', 10, 3],
  ['spin-', 10, 9],
  ['spin', 14, 3],
  ['spin', 14, 9],
  ['spin', 8, 3],
  ['spin-', 8, 3],
  ['spin', 12, 3],
  ['spin-', 12, 3],
  ['spin', 10, 3],
  ['spin', 10, 9],
  ['spin-', 14, 3],
  ['spin-', 14, 9],
  ['spin', 16, 3],
] as const;

function fraction(api: FixtureAPI, value: string) {
  const [n, d = '1'] = value.split('/');
  return new api.Rational(BigInt(n), BigInt(d));
}

function coefficient(api: FixtureAPI, coordinates: readonly string[]) {
  return new api.CyclotomicNumber(
    4,
    coordinates.map((c) => fraction(api, c)),
  );
}

export function polynomial(api: FixtureAPI, terms: CyclotomicTerms) {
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

export function verifySpinValueInventory(fixture: OracleFixtureMap['spin-values.json']) {
  assert.equal(fixture.schema, 'chevie-spin-values-v1');
  assert.equal(fixture.status, 'center-corrected-reconstruction');
  assert.equal(fixture.source.revision, forkRevision);
  assert.equal(fixture.source.url, forkUrl);
  assert.equal(fixture.source.license, 'MIT');
  assert.equal(fixture.polynomialSchema, 'chevie-cyclotomic-half-laurent-v1');
  assert.equal(fixture.fieldSizeRelation, 'q=v^2');
  assert.deepEqual(
    fixture.cases.map((c) => [c.family, c.dimension, c.fieldBranch]),
    spinValueCases,
  );
  assert.equal(fixture.componentCases.length, 4);
  for (const entry of fixture.cases) {
    assert.equal(entry.cyclotomicOrder, 4);
    assert.deepEqual(entry.cyclotomicModulus, ['1', '0', '1']);
    assert.equal(entry.green.length, entry.greenRowNames.length);
    assert.equal(entry.unipotent.length, entry.unipotentRowNames.length);
    for (const [i, rows] of entry.unipotentSymbols.entries()) {
      const periodic = JSON.stringify(rows[0]) === JSON.stringify(rows[1]);
      assert.equal(entry.symbolDegeneracies[i] !== null, periodic);
    }
    for (const key of ['green', 'unipotent', 'localGreen', 'localUnipotent'] as const) {
      for (const row of entry[key]) {
        let columns = entry.columnNames.length;
        if (key.startsWith('local')) {
          columns = entry.localSystems.length;
        }
        assert.equal(row.length, columns);
        for (const terms of row) {
          let previous = -Infinity;
          for (const [e, coordinates] of terms) {
            assert(Number.isSafeInteger(e) && e > previous);
            previous = e;
            assert.equal(coordinates.length, 2);
            assert(coordinates.some((c) => c !== '0'));
          }
        }
      }
    }
    const regular = entry.geometricClasses[entry.regularClass];
    assert.equal(regular.componentOrder, 4);
    let count = 2;
    if (entry.faithfulRetained) {
      count = 4;
    }
    assert.equal(entry.rationalClasses.filter(([c]) => c === entry.regularClass).length, count);
    if (entry.rank % 2 !== 0) {
      assert(entry.rawSourceRegular.elementOrders.every(([order]) => order <= 2));
    }
  }
}

export function verifySpinComponent(api: FixtureAPI, entry: ComponentCharacterControl) {
  const full = entry.characters.map((row) => row.map((c) => coefficient(api, c)));
  const active = entry.active ?? entry.activeCharacters;
  const retained = entry.retained ?? entry.retainedClasses;
  assert(active !== undefined && retained !== undefined);
  assert.equal(
    entry.classSizes.reduce((a, b) => a + b, 0),
    entry.order,
  );
  for (const [i, chi] of active.entries()) {
    for (const [j, psi] of active.entries()) {
      let value = api.CyclotomicNumber.of(0);
      for (const [k, a] of retained.entries()) {
        const [real, imaginary] = entry.characters[psi][a];
        const conjugate = coefficient(api, [real, fraction(api, imaginary).neg().toString()]);
        value = value.add(full[chi][a].mul(conjugate).mul(fraction(api, entry.weights[k])));
      }
      assert.equal(value.toBigInt(), BigInt(i === j), 'Exact component-coset orthogonality');
    }
  }
}

export function localColumns(
  api: FixtureAPI,
  table: SpinPolynomialTable,
  entry: SpinColumns,
): [number, string[]][][][] {
  return table.scalar.map((row) =>
    entry.localSystems.map(([c, chi]) => {
      let value = new api.CyclotomicHalfPolynomial([]);
      const component = entry.geometricClasses[c];
      for (const [j, [support, a]] of entry.rationalClasses.entries()) {
        if (support !== c) {
          continue;
        }
        const [real, imaginary] = component.componentCharacters[chi][a];
        const conjugate = coefficient(api, [real, fraction(api, imaginary).neg().toString()]);
        const k = component.retainedClasses.indexOf(a);
        const weight = conjugate.mul(fraction(api, component.weights[k]));
        value = value.add(api.CyclotomicHalfPolynomial.of(row[j]).scale(weight));
      }
      return canonicalUnitaryPolynomial(api, value, entry);
    }),
  );
}

function regularCenterSize(
  api: FixtureAPI,
  group: import('../../src/index.js').RootDatum,
  F: number[][],
  q: bigint,
) {
  const differences = F.map((row, i) => row.map((x, j) => BigInt(x) * q - BigInt(i === j)));
  const lattice = new api.IntegerLattice([...group.simpleroots, ...differences], group.rank);
  assert.equal(lattice.quotient.freeRank, 0);
  return Number(lattice.quotient.torsion.reduce((a, b) => a * b, 1n));
}

export function verifyRegular(
  api: FixtureAPI,
  table: SpinPolynomialTable,
  entry: RegularSpinColumns,
  kind: ValueKind,
) {
  const columns = entry.rationalClasses.flatMap(([c], j) => {
    if (c === entry.regularClass) {
      return [j];
    }
    return [];
  });
  if (kind === 'unipotent') {
    const values = columns.map((j) =>
      table.scalar.map((row) => canonicalUnitaryPolynomial(api, row[j], entry)),
    );
    assert(
      values[0].every((terms) => terms.length === 0 || JSON.stringify(terms) === '[[0,["1","0"]]]'),
    );
    assert.equal(values[0].filter((terms) => terms.length !== 0).length, 1);
    for (const column of values) {
      assert.deepEqual(column, values[0]);
    }
    return;
  }
  const component = entry.geometricClasses[entry.regularClass];
  let first = 0;
  for (const series of entry.springerSeries) {
    const pair = series.localSystems.find(([c]) => c === entry.regularClass);
    for (let i = first; i < first + series.rowNames.length; i++) {
      for (const j of columns) {
        let expected: [number, readonly string[]][] = [];
        if (pair !== undefined) {
          const coordinates = component.componentCharacters[pair[1]][entry.rationalClasses[j][1]];
          expected = [[series.levi.length, coordinates]];
        }
        assert.deepEqual(
          canonicalUnitaryPolynomial(api, table.scalar[i][j], entry),
          expected,
          'Regular Green center character and Levi half-power',
        );
      }
    }
    first += series.rowNames.length;
  }
}

/** Full exact Spin tables, with local-system inversion and independent center descent. */
export function verifySpinValueCase(
  api: FixtureAPI,
  entry: OracleFixtureMap['spin-values.json']['cases'][number],
  kind: ValueKind,
) {
  const input = api.rootdatum(entry.family, entry.dimension);
  const group = datumOf(input);
  const uc = api.unipotentClasses(input, entry.characteristic);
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
  assert.deepEqual(
    uc.classes[entry.regularClass].componentGroupInvariantFactors,
    group.rootLattice.quotient.torsion.map(Number),
    'The regular component is the actual integral center',
  );
  const regularComponent = entry.geometricClasses[entry.regularClass];
  const omega = regularComponent.componentClassNames.indexOf('omega');
  const z = regularComponent.componentClassNames.indexOf('z');
  for (const row of regularComponent.componentCharacters) {
    let square = api.CyclotomicNumber.of(1);
    if (entry.rank % 2 !== 0) {
      square = coefficient(api, row[z]);
    }
    assert(
      coefficient(api, row[omega]).pow(2).equals(square),
      'C4 versus V4 volume-square relation',
    );
  }
  const center = regularCenterSize(api, group, entry.frobenius, BigInt(entry.fieldBranch));
  assert.equal(center, uc.rationalClassCounts(entry.fieldBranch)[entry.regularClass]);
  const options = { exact: true as const, fieldSize: entry.fieldBranch };
  let table;
  if (kind === 'green') {
    table = api.greenTable(uc, options);
    assert.deepEqual(table.rowBipartitions, entry.rowBipartitions);
    assert.deepEqual(
      table.rowDegeneracies ?? Array<null>(table.rowNames.length).fill(null),
      entry.rowDegeneracies,
    );
  } else {
    table = api.unipotentValues(uc, { fieldSize: entry.fieldBranch });
    assert.deepEqual(
      requiredFixture(table.rowSymbols).map((s) => s.toJSON()),
      entry.unipotentSymbols,
    );
    assert.deepEqual(
      requiredFixture(table.rowSymbols).map((s) => s.degeneracy ?? null),
      entry.symbolDegeneracies,
    );
  }
  assert.equal(table.uc, uc);
  assert.deepEqual(table.rowNames, entry[`${kind}RowNames` as const]);
  assert.deepEqual(table.classes, entry.rationalClasses);
  assert.deepEqual(table.columnNames, entry.columnNames);
  assert.equal(table.classes.filter(([c]) => c === entry.regularClass).length, center);
  assert.deepEqual(
    table.columnPartitions,
    entry.rationalClasses.map(([c]) => entry.geometricClasses[c].partition),
  );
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
  const adjointName = entry.family.replace('spin', 'pso');
  let adjoint;
  if (kind === 'unipotent') {
    adjoint = api.unipotentValues(api.rootdatum(adjointName, entry.dimension));
    assert.deepEqual(adjoint.columnNames, entry.adjointColumnNames);
    assert.deepEqual(
      actual,
      adjoint.scalar.map((row) =>
        entry.adjointFusion.map((j) => canonicalUnitaryPolynomial(api, row[j], entry)),
      ),
    );
  } else {
    adjoint = api.greenTable(api.rootdatum(adjointName, entry.dimension));
    const ordinary = entry.ordinaryDecomposition.length;
    assert.deepEqual(
      actual.slice(0, ordinary),
      adjoint.scalar
        .slice(0, ordinary)
        .map((row) =>
          entry.adjointFusion.map((j) => canonicalUnitaryPolynomial(api, row[j], entry)),
        ),
    );
  }
  const local = entry[localValueKey(kind)];
  let numericEntries = 0;
  const expectedPolynomials = entry[kind].map((row) => row.map((p) => polynomial(api, p)));
  let fields = [9, 25, 81];
  if (entry.rank % 2 !== 0 && entry.fieldBranch % 4 === 3) {
    fields = [3, 7, 27];
  }
  for (const q of fields) {
    let numeric;
    if (kind === 'green') {
      numeric = api.greenTable(input, q, { exact: true });
    } else {
      numeric = api.unipotentValues(input, q);
    }
    const specialized:
      | import('../../src/index.js').ExactNumericValueTable
      | import('../../src/index.js').NumericValueTable = table.specialize(q);
    assert.deepEqual(numeric.columnNames, entry.columnNames);
    const field = BigInt(q);
    const positiveRoots = entry.rank * (entry.rank - 1);
    assert.equal(
      numeric.cardClass.reduce((sum, size) => sum + size, 0n),
      field ** BigInt(2 * positiveRoots),
    );
    let order = field ** BigInt(positiveRoots);
    let lastFactor = field ** BigInt(entry.rank) - 1n;
    if (entry.family.endsWith('-')) {
      lastFactor = field ** BigInt(entry.rank) + 1n;
    }
    order *= lastFactor;
    for (let i = 1; i < entry.rank; i++) {
      order *= field ** BigInt(2 * i) - 1n;
    }
    const regularSize = order / (BigInt(center) * field ** BigInt(entry.rank));
    for (const [j, [c]] of numeric.classes.entries()) {
      if (c === entry.regularClass) {
        assert.equal(numeric.cardClass[j], regularSize);
      }
    }
    for (const [i, row] of expectedPolynomials.entries()) {
      for (const [j, p] of row.entries()) {
        const expected = p.evaluate(q);
        if (kind === 'green') {
          assert.deepEqual(radicalJSON(api, numeric.scalar[i][j]), expected.toJSON());
          assert.deepEqual(radicalJSON(api, specialized.scalar[i][j]), expected.toJSON());
        } else {
          assert.equal(numeric.scalar[i][j], expected.toBigInt());
          assert.equal(specialized.scalar[i][j], expected.toBigInt());
        }
        numericEntries += 2;
      }
    }
  }
  return {
    polynomials: entry[kind].flat().length + local.flat().length,
    coefficients: [...entry[kind], ...local].flat().reduce((sum, p) => sum + p.length, 0),
    numericEntries,
  };
}
