import assert from 'node:assert/strict';
import type { CanonicalTerm } from './canonical.ts';
import type { FixtureAPI } from './FixtureAPI.ts';
import { requiredFixture } from './FixtureIO.ts';
import type { ValueKind } from './FixtureTypes.ts';
import type { OracleFixtureMap } from './OracleFixtureTypes.ts';
import type { HalfPolynomialInput } from './verify-symplectic-values.ts';
import {
  canonicalHalfPolynomial,
  canonicalQuadratic,
  localColumns,
} from './verify-symplectic-values.ts';
import { forkRevision, forkUrl } from './verify.ts';

export function classicalP2Cases() {
  const cases = ['sp', 'psp', 'csp', 'sl', 'pgl', 'gl'].map((f) => [f, 2]);
  cases.push(...['pso', 'so', 'spin', 'gpin'].map((f) => [f, 3]));
  for (const n of [5, 7]) {
    cases.push(...['pso', 'so', 'spin', 'gpin'].map((f) => [f, n]));
  }
  cases.push(['so', 9], ['spin', 13]);
  for (const n of [4, 6]) {
    cases.push(...['sp', 'psp', 'csp'].map((f) => [f, n]));
  }
  cases.push(['sp', 8], ['csp', 8], ['sp', 12], ['psp', 12]);
  cases.push(...['pso', 'so', 'spin', 'cso', 'gpin', 'halfspin'].map((f) => [f, 8]));
  cases.push(['so', 10], ['spin', 10], ['cso', 10], ['pso', 12], ['halfspin', 12]);
  return cases;
}

export function verifyClassicalP2Inventory(
  fixture: OracleFixtureMap['classical-characteristic-two.json'],
) {
  assert.equal(fixture.schema, 'chevie-classical-p2-values-v1');
  assert.equal(fixture.source.revision, forkRevision);
  assert.equal(fixture.source.url, forkUrl);
  assert.equal(fixture.source.license, 'MIT');
  assert.equal(fixture.polynomialSchema, 'chevie-exact-half-laurent-v1');
  assert.equal(fixture.polynomialVariable, 'v');
  assert.equal(fixture.fieldSizeRelation, 'q=v^2');
  assert.deepEqual(fixture.coefficientBasis, ['1', 'zeta3']);
  assert.deepEqual(
    fixture.cases.map((e) => [e.family, e.dimension]),
    classicalP2Cases(),
  );
  assert.equal(fixture.oracleLimitations[0].fieldSize, '2');
  assert.equal(
    BigInt(fixture.oracleLimitations[0].expected) - BigInt(fixture.oracleLimitations[0].actual),
    2n ** 64n,
  );
  for (const entry of fixture.cases) {
    assert.equal(entry.characteristic, 2);
    const fields = ['2', '4', '8'] as const;
    assert.deepEqual(
      entry.specializations.map((s) => s.fieldSize),
      fields,
    );
    assert(entry.springerSeries.every((s, i) => s.hc === i + 1));
    assert(entry.springerSeries.every((s) => s.scalars.every((x) => x === 1)));
    for (const key of ['green', 'unipotent', 'localGreen', 'localUnipotent'] as const) {
      for (const row of entry[key]) {
        for (const p of row) {
          assert.deepEqual(p, canonicalHalfPolynomial(p));
          assert(p.every(([e, , b]) => e % 2 === 0 && b === '0'));
        }
      }
    }
  }
}

export function verifyClassicalP2Case(
  api: FixtureAPI,
  entry: OracleFixtureMap['classical-characteristic-two.json']['cases'][number],
  kind: ValueKind,
) {
  const group = api.rootdatum(entry.family, entry.dimension);
  const uc = api.unipotentClasses(group, 2);
  assert.equal(group.rank, entry.rootRank);
  assert.deepEqual(group.simpleroots, entry.simpleRoots);
  assert.deepEqual(group.simplecoroots, entry.simpleCoroots);
  assert.deepEqual(
    uc.classes.map((c) => c.name),
    entry.geometricClasses.map((c) => c.name),
  );
  assert.deepEqual(
    uc.classes.map((c) => c.dimBu),
    entry.geometricClasses.map((c) => c.dimBu),
  );
  assert.deepEqual(
    uc.classes.map((c) => c.componentGroupOrder),
    entry.geometricClasses.map((c) => c.componentCharacters.length),
  );
  let method: FixtureAPI['greenTable'] | FixtureAPI['unipotentValues'] = api.unipotentValues;

  if (kind === 'green') {
    method = api.greenTable;
  }

  const table = method(uc);
  assert.equal(table.uc, uc);
  assert.deepEqual(table.classes, entry.rationalClasses);
  assert.deepEqual(table.columnNames, entry.columnNames);
  assert.deepEqual(table.rowNames, entry[`${kind}RowNames` as const]);
  assert.deepEqual(
    table.columnPartitions,
    entry.rationalClasses.map(([c]) => entry.geometricClasses[c].partition),
  );
  assert.deepEqual(
    uc.classes.map((c) => c.epsilonZeroParts ?? []),
    entry.geometricClasses.map((c) => c.epsilonZeroParts),
  );
  if (entry.rank === 1) {
    let partitions: readonly (readonly (number | number[])[])[] = entry.unipotentPartitions;

    if (kind === 'green') {
      partitions = entry.rowParameters;
    }

    assert.deepEqual(table.rowPartitions, partitions);
  } else if (kind === 'green') {
    assert.deepEqual(table.rowBipartitions, entry.rowParameters);
    if (entry.type === 'D') {
      assert.deepEqual(table.rowDegeneracies, entry.rowDegeneracies);
    }
  } else {
    assert.deepEqual(
      requiredFixture(table.rowSymbols).map((s) => s.toJSON()),
      entry.unipotentSymbols,
    );
    assert.deepEqual(
      requiredFixture(table.rowSymbols).map((s) => s.degeneracy ?? null),
      entry.symbolDegeneracies,
    );
  }
  if (entry.rank > 1) {
    assert.deepEqual(
      uc.springerSeries.map((s) => s.relativeRank),
      entry.springerSeries.map((s) => s.relativeRank),
    );
    assert.deepEqual(
      uc.springerSeries.map((s) => s.levi),
      entry.springerSeries.map((s) => s.levi),
    );
    assert.deepEqual(
      uc.springerSeries.map((s) => s.localSystems),
      entry.springerSeries.map((s) => s.localSystems),
    );
    assert.deepEqual(
      uc.springerSeries.map((s) => requiredFixture(s.harishChandraSeries) + 1),
      entry.springerSeries.map((s) => s.hc),
    );
  }
  let polynomials = 0,
    coefficients = 0,
    numericEntries = 0;
  const compare = (actual: HalfPolynomialInput, expected: CanonicalTerm[]) => {
    const canonical = canonicalHalfPolynomial(expected);
    assert.deepEqual(expected, canonical, 'Noncanonical oracle terms');
    assert.deepEqual(canonicalHalfPolynomial(actual), canonical);
    polynomials++;
    coefficients += expected.length;
  };
  assert.equal(table.scalar.length, entry[kind].length);
  for (let i = 0; i < table.scalar.length; i++) {
    assert(Object.isFrozen(table.scalar[i]));
    assert.equal(table.scalar[i].length, entry[kind][i].length);
    for (let j = 0; j < table.scalar[i].length; j++) {
      compare(table.scalar[i][j], entry[kind][i][j]);
    }
  }
  table.cardClass.forEach((p, j) => compare(p, entry.classSizes[j]));
  const local = localColumns(api, table, entry);
  let expectedLocal = entry.localUnipotent;

  if (kind === 'green') {
    expectedLocal = entry.localGreen;
  }

  const canonicalLocal = expectedLocal.map((row) => row.map(canonicalHalfPolynomial));
  assert.deepEqual(expectedLocal, canonicalLocal, 'Noncanonical oracle local-system terms');
  assert.deepEqual(local, canonicalLocal);
  polynomials += local.flat().length;
  coefficients += expectedLocal.flat().reduce((s, p) => s + p.length, 0);
  assert.deepEqual(
    entry.localSystemNames,
    entry.localSystems.map(
      ([c, chi]) =>
        `${uc.classes[c].name}^(${entry.geometricClasses[c].componentCharacterNames[chi]})`,
    ),
  );
  for (const sample of entry.specializations) {
    const q = BigInt(sample.fieldSize);
    const expected = sample[kind].map((row) => row.map(canonicalQuadratic));
    for (const numeric of [method(uc, q), method(group, q), table.specialize(q)]) {
      assert.equal(numeric.characteristic, 2);
      assert.equal(numeric.fieldSize, q);
      assert.equal(numeric.frobeniusPower, sample.frobeniusPower);
      assert.deepEqual(numeric.rowNames, table.rowNames);
      assert.deepEqual(numeric.columnNames, table.columnNames);
      assert.deepEqual(
        numeric.scalar.map((row) => row.map(canonicalQuadratic)),
        expected,
      );
      assert.deepEqual(numeric.cardClass.map(String), sample.classSizes);
      numericEntries += numeric.scalar.flat().length;
    }
  }
  assert(Object.isFrozen(table));
  return { polynomials, coefficients, numericEntries };
}
