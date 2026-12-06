import assert from 'node:assert/strict';
import type {
  ExactNumericValueTable,
  NumericValueTable,
  Rational,
  RootDatum,
  RootDatumCoset,
} from '../../src/index.js';
import type { FixtureAPI } from './FixtureAPI.ts';
import { requiredFixture } from './FixtureIO.ts';
import type { ValueKind } from './FixtureTypes.ts';
import { localValueKey, radicalJSON } from './FixtureTypes.ts';
import type { OracleFixtureMap } from './OracleFixtureTypes.ts';
import {
  localColumns,
  polynomial,
  verifyRegular,
  verifySpinComponent,
} from './verify-spin-values.ts';
import { canonicalUnitaryPolynomial } from './verify-unitary-values.ts';
import { forkRevision, forkUrl } from './verify.ts';

export const halfSpinValueCases = [
  [4, 0, 0, false],
  [4, 1, 0, false],
  [6, 0, 0, false],
  [6, 1, 0, false],
  [8, 0, 0, false],
  [8, 1, 0, false],
  [4, 0, 3, false],
  [6, 1, 5, false],
  [4, 0, 0, true],
  [4, 1, 0, true],
  [4, 0, 3, true],
  [4, 1, 5, true],
] as const;

export function halfSpinGroup(
  api: FixtureAPI,
  entry: Pick<
    OracleFixtureMap['half-spin-values.json']['cases'][number],
    'dimension' | 'rank' | 'orientation'
  >,
) {
  const standard = api.rootdatum('halfspin', entry.dimension);
  if (entry.orientation === 0) {
    return standard;
  }
  const permutation = Array.from({ length: entry.rank }, (_, i) => i);
  [permutation[0], permutation[1]] = [1, 0];
  return new api.RootDatum(
    permutation.map((i) => standard.simpleroots[i]),
    permutation.map((i) => standard.simplecoroots[i]),
  );
}

export function halfSpinInput(
  api: FixtureAPI,
  entry: Pick<
    OracleFixtureMap['half-spin-values.json']['cases'][number],
    'dimension' | 'rank' | 'orientation' | 'twisted' | 'simplePermutation'
  > & { twisted: true },
): RootDatumCoset;
export function halfSpinInput(
  api: FixtureAPI,
  entry: Pick<
    OracleFixtureMap['half-spin-values.json']['cases'][number],
    'dimension' | 'rank' | 'orientation' | 'twisted' | 'simplePermutation'
  > & { twisted: false },
): RootDatum;
export function halfSpinInput(
  api: FixtureAPI,
  entry: Pick<
    OracleFixtureMap['half-spin-values.json']['cases'][number],
    'dimension' | 'rank' | 'orientation' | 'twisted' | 'simplePermutation'
  >,
): RootDatum | RootDatumCoset;
export function halfSpinInput(
  api: FixtureAPI,
  entry: Pick<
    OracleFixtureMap['half-spin-values.json']['cases'][number],
    'dimension' | 'rank' | 'orientation' | 'twisted' | 'simplePermutation'
  >,
) {
  const group = halfSpinGroup(api, entry);
  if (entry.twisted) {
    return api.spets(group, entry.simplePermutation);
  }
  return group;
}

function fieldControls(characteristic: number, twisted: boolean, rank: number): number[] {
  if (characteristic === 0 && !twisted && rank <= 6) {
    return [9];
  }
  return [];
}

export function verifyHalfSpinInventory(fixture: OracleFixtureMap['half-spin-values.json']) {
  assert.equal(fixture.schema, 'chevie-half-spin-values-v1');
  assert.equal(fixture.source.revision, forkRevision);
  assert.equal(fixture.source.url, forkUrl);
  assert.equal(fixture.source.license, 'MIT');
  assert.equal(fixture.polynomialSchema, 'chevie-cyclotomic-half-laurent-v1');
  assert.equal(fixture.fieldSizeRelation, 'q=v^2');
  assert.deepEqual(fixture.coefficientBasis, ['1', 'i']);
  assert.deepEqual(
    fixture.cases.map((c) => [c.rank, c.orientation, c.characteristic, c.twisted]),
    halfSpinValueCases,
  );
  assert.equal(fixture.rejectionCases.length, 6);
  assert.equal(fixture.componentCases.length, 2);
  for (const control of fixture.componentCases) {
    assert.equal(control.rank, 14);
    assert.deepEqual(control.partition, [13, 9, 5, 1]);
    assert.equal(control.order, 8);
    assert(
      control.faithfulSeries.some((s) => s.relativeRank === 0 && s.supports.includes('(13,9,5,1)')),
    );
    // The ordinary character table agrees, although the source encodes D8 here.
    // The independent Clifford quotient regression distinguishes the actual Q8.
    assert.deepEqual(control.rawElementOrders, [
      [1, 1],
      [2, 5],
      [4, 2],
    ]);
  }
  for (const entry of fixture.cases) {
    assert.equal(entry.cyclotomicOrder, 4);
    assert.deepEqual(entry.cyclotomicModulus, ['1', '0', '1']);
    let kernelPhase = -1;
    if (entry.centralKernel.word[1] === 0) {
      kernelPhase = 1;
    }
    assert.equal(entry.centralKernel.phase, kernelPhase);
    assert.deepEqual(
      entry.fieldControls,
      fieldControls(entry.characteristic, entry.twisted, entry.rank),
    );
    assert.deepEqual(
      entry.localSystems,
      entry.geometricClasses.flatMap((c, i) => c.activeCharacters.map((chi) => [i, chi])),
    );
    assert.deepEqual(
      entry.rationalClasses,
      entry.geometricClasses.flatMap((c, i) => c.retainedClasses.map((a) => [i, a])),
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
    assert.equal(entry.geometricClasses[entry.regularClass].componentOrder, 2);
    assert.equal(entry.rationalClasses.filter(([c]) => c === entry.regularClass).length, 2);
    if (entry.twisted) {
      assert.equal(entry.sourceComparison, 'root-isomorphism-transport');
      assert.equal(entry.nativeObservations.length, 4);
      assert(
        entry.nativeObservations.every(
          (o) => o.status === 'error' && /invalid index: nothing/.test(o.error),
        ),
      );
      assert.match(requiredFixture(entry.transport).certificate, /identical ambient Frobenius/);
    } else {
      assert.equal(
        entry.sourceComparison,
        'full-coefficient-parity-after-central-quotient-alignment',
      );
      assert.deepEqual(entry.nativeObservations, []);
    }
    for (const kind of ['green', 'unipotent'] as const) {
      assert.equal(entry[kind].length, entry[`${kind}RowNames` as const].length);
      for (const [key, count] of [
        [kind, entry.rationalClasses.length],
        [localValueKey(kind), entry.localSystems.length],
      ] as const) {
        for (const row of entry[key]) {
          assert.equal(row.length, count);
          for (const terms of row) {
            let previous = -Infinity;
            for (const [exponent, coordinates] of terms) {
              assert(Number.isSafeInteger(exponent) && exponent > previous);
              previous = exponent;
              assert.equal(coordinates.length, 2);
              assert.notEqual(coordinates[0], '0');
              assert.equal(coordinates[1], '0');
              if (kind === 'unipotent') {
                assert.equal(exponent % 2, 0);
              }
            }
          }
        }
      }
    }
  }
}

function fraction(api: FixtureAPI, text: string) {
  const [n, d = '1'] = text.split('/');
  return new api.Rational(BigInt(n), BigInt(d));
}

/** Full coefficient parity in the original root labeling, including quotient fusion. */
export function verifyHalfSpinValueCase(
  api: FixtureAPI,
  entry: OracleFixtureMap['half-spin-values.json']['cases'][number],
  kind: ValueKind,
) {
  const group = halfSpinGroup(api, entry);
  const input = halfSpinInput(api, entry);
  assert.deepEqual(group.simpleroots, entry.simpleRoots);
  assert.deepEqual(group.simplecoroots, entry.simpleCoroots);
  if (entry.twisted) {
    assert('F' in input);
    assert.deepEqual(input.F, entry.frobenius);
    const permutation = requiredFixture(entry.transport).rootPermutation;
    const normalized = new api.RootDatum(
      permutation.map((i) => group.simpleroots[i]),
      permutation.map((i) => group.simplecoroots[i]),
    );
    const action = Array.from({ length: entry.rank }, (_, i) => i);
    [action[0], action[1]] = [1, 0];
    assert.deepEqual(api.spets(normalized, action).F, input.F);
  }
  const uc = api.unipotentClasses(input, entry.characteristic);
  assert.deepEqual(
    uc.classes.map((c) => c.name),
    entry.geometricClasses.map((c) => c.name),
  );
  assert.deepEqual(
    uc.classes.map((c) => c.componentGroupOrder),
    entry.geometricClasses.map((c) => c.componentOrder),
  );
  assert.deepEqual(
    uc.classes.map((c) => c.dimBu),
    entry.geometricClasses.map((c) => c.dimBu),
  );
  assert.deepEqual(uc.classes[entry.regularClass].componentGroupInvariantFactors, [2]);
  let table;
  if (kind === 'green') {
    table = api.greenTable(uc, { exact: true, fieldSize: entry.fieldBranch });
    assert.deepEqual(table.rowBipartitions, entry.rowBipartitions);
    assert.deepEqual(
      table.rowDegeneracies ?? table.rowNames.map(() => null),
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
  assert.deepEqual(table.columnNames, entry.columnNames);
  assert.deepEqual(table.classes, entry.rationalClasses);
  assert.deepEqual(
    table.columnPartitions,
    entry.rationalClasses.map(([c]) => entry.geometricClasses[c].partition),
  );
  const actual = table.scalar.map((row) =>
    row.map((p) => canonicalUnitaryPolynomial(api, p, entry)),
  );
  assert.deepEqual(actual, entry[kind]);
  const localKey = localValueKey(kind);
  assert.deepEqual(localColumns(api, table, entry), entry[localKey]);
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
  let adjoint;
  if (entry.twisted) {
    adjoint = api.rootdatum('pso-', entry.dimension);
  } else {
    adjoint = api.rootdatum('pso', entry.dimension);
  }
  let base;
  if (kind === 'green') {
    base = api.greenTable(adjoint);
  } else {
    base = api.unipotentValues(adjoint);
  }
  assert.deepEqual(base.columnNames, entry.adjointColumnNames);
  const descending = base.scalar.map((row) =>
    entry.adjointFusion.map((j) => canonicalUnitaryPolynomial(api, row[j], entry)),
  );
  assert.deepEqual(actual.slice(0, descending.length), descending);
  if (kind === 'unipotent') {
    // Recompose in the same canonical coefficient schema. Cache exact rationals
    // and skip zero factors; no polynomial pretty-printer or q evaluation enters.
    const fractions = new Map<string, Rational>();
    const exact = (text: string): Rational => {
      if (!fractions.has(text)) {
        fractions.set(text, fraction(api, text));
      }
      return requiredFixture(fractions.get(text));
    };
    const recomposed = entry.ordinaryDecomposition.map((row) => {
      const factors = row.flatMap((value, i): [number, Rational][] => {
        if (value === '0') {
          return [];
        }
        return [[i, exact(value)]];
      });
      return entry.rationalClasses.map((_, j) => {
        const coefficients = new Map<number, Rational[]>();
        for (const [i, factor] of factors) {
          for (const [exponent, coordinates] of actual[i][j]) {
            const previous = coefficients.get(exponent) ?? [exact('0'), exact('0')];
            coefficients.set(
              exponent,
              previous.map((value, k) => value.add(exact(coordinates[k]).mul(factor))),
            );
          }
        }
        return [...coefficients]
          .sort(([a], [b]) => a - b)
          .filter(([, c]) => c.some((value) => !value.equals(0)))
          .map(([exponent, c]) => [exponent, c.map(String)]);
      });
    });
    assert.deepEqual(recomposed, entry.green.slice(0, recomposed.length));
  }
  let fields = [9, 25];
  if (entry.characteristic === 3) {
    fields = [9, 81];
  } else if (entry.characteristic === 5) {
    fields = [25, 625];
  }
  const expected = entry[kind].map((row) => row.map((terms) => polynomial(api, terms)));
  let numericEntries = 0;
  for (const q of fields) {
    const numeric: ExactNumericValueTable | NumericValueTable = table.specialize(q);
    let direct;
    if (kind === 'green') {
      direct = api.greenTable(uc, q, { exact: true });
    } else {
      direct = api.unipotentValues(uc, q);
    }
    assert.deepEqual(
      uc.rationalClassCounts(q),
      entry.geometricClasses.map((c) => c.retainedClasses.length),
    );
    const field = BigInt(q);
    const differences = entry.frobenius.map((row, i) =>
      row.map((x, j) => field * BigInt(x) - BigInt(i === j)),
    );
    const center: import('../../src/index.js').LatticeQuotient = new api.IntegerLattice(
      [...group.simpleroots, ...differences],
      group.rank,
    ).quotient;
    assert.equal(center.freeRank, 0);
    assert.equal(
      center.torsion.reduce((a, b) => a * b, 1n),
      2n,
      'Regular descent from the actual integral X/(Q+(qF-1)X)',
    );
    assert.equal(
      numeric.cardClass.reduce((sum, size) => sum + size, 0n),
      field ** BigInt(2 * entry.rank * (entry.rank - 1)),
    );
    let sign = 1n;
    if (entry.twisted) {
      sign = -1n;
    }
    let order =
      field ** BigInt(entry.rank * (entry.rank - 1)) * (field ** BigInt(entry.rank) - sign);
    for (let i = 1; i < entry.rank; i++) {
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
  return {
    polynomials: entry[kind].flat().length + entry[localKey].flat().length,
    coefficients: [...entry[kind], ...entry[localKey]].flat().reduce((sum, p) => sum + p.length, 0),
    numericEntries,
  };
}
