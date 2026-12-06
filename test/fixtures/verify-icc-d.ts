import assert from 'node:assert/strict';
import type { ICCTableOptions, Matrix, RootDatum } from '../../src/index.js';
import { canonicalPolynomial } from './canonical.ts';
import type { FixtureAPI } from './FixtureAPI.ts';
import { readFixture } from './FixtureIO.ts';
import type { MergedOracleRecord } from './FixtureTypes.ts';
import type { ICCClassField } from './ICCReference.ts';
import type { OracleFixtureMap } from './OracleFixtureTypes.ts';
import { verifyICCACase } from './verify-icc-a.ts';
import { forkRevision, forkUrl } from './verify.ts';

type DCase = OracleFixtureMap['icc-d.json']['cases'][number];
type DSeries = DCase['series'][number];
type DFamilyCase = MergedOracleRecord<
  | DCase
  | OracleFixtureMap['icc-twisted-d.json']['cases'][number]
  | OracleFixtureMap['icc-triality.json']['cases'][number]
  | OracleFixtureMap['icc-half-spin-twisted.json']['cases'][number]
>;
type DFamilyFixture = Omit<OracleFixtureMap['icc-d.json'], 'cases' | 'schema'> & {
  schema: string;
  cases: DFamilyCase[];
};

export function iccDCases() {
  const cases = [];
  for (const r of [4, 5, 6]) {
    for (const f of ['pso', 'so', 'spin', 'cso', 'gpin', 'gspin'] as const) {
      for (const p of [0, 2]) {
        cases.push([f, r, 0, p, 1, 'all']);
      }
    }
  }
  for (const r of [4, 6]) {
    for (const o of [0, 1]) {
      for (const p of [0, 2]) {
        cases.push(['halfspin', r, o, p, 1, 'all']);
      }
    }
  }
  for (const r of [7, 8]) {
    for (const f of ['pso', 'so', 'spin', 'cso', 'gpin', 'gspin'] as const) {
      for (const p of [0, 2]) {
        cases.push([f, r, 0, p, 1, 'nonprincipal']);
      }
    }
  }
  for (const o of [0, 1]) {
    for (const p of [0, 2]) {
      cases.push(['halfspin', 8, o, p, 1, 'nonprincipal']);
    }
  }
  cases.push(...[3, 5, 9].map((q) => ['spin', 5, 0, 0, q, 'all']));
  cases.push(...[3, 5].map((q) => ['spin', 7, 0, 0, q, 'nonprincipal']));
  cases.push(...[0, 2].map((p) => ['gspin-inverse', 4, 0, p, 1, 'all']));
  cases.push(...[0, 2].map((p) => ['spin-torus', 4, 0, p, 1, 'all']));
  cases.push(...[3, 5].map((q) => ['spin-torus', 5, 0, 0, q, 'all']));
  cases.push(...[0, 1].map((o) => ['halfspin-torus', 4, o, 0, 1, 'all']));
  return [
    ...cases,
    ['so-reordered', 4, 0, 0, 1, 'all'],
    ['cso-shear', 6, 0, 2, 1, 'all'],
    ['spin', 6, 0, 3, 1, 'all'],
    ['halfspin', 6, 0, 5, 1, 'all'],
  ];
}

const identity = (n: number): number[][] =>
  Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => Number(i === j)));
export function iccDInput(api: FixtureAPI, entry: Pick<DCase, 'family' | 'rank' | 'orientation'>) {
  const { family, rank: r, orientation: o } = entry;
  let group: RootDatum;
  if (family === 'gspin-inverse') {
    group = api.rootdatum('gspin', 2 * r);
    const F = identity(group.rank);
    F[0].fill(-1);
    return api.spets(group, F);
  }
  if (family === 'halfspin' || family === 'halfspin-torus') {
    group = api.rootdatum('halfspin', 2 * r);
    if (o === 1) {
      const perm = [1, 0, ...Array.from({ length: r - 2 }, (_, i) => i + 2)];
      group = new api.RootDatum(
        perm.map((i) => group.simpleroots[i]),
        perm.map((i) => group.simplecoroots[i]),
      );
    }
    if (family === 'halfspin-torus') {
      return group.product(api.torus(1));
    }
    return group;
  }
  if (family === 'spin-torus') {
    return api.rootdatum('spin', 2 * r).product(api.torus(1));
  }
  if (family === 'so-reordered') {
    group = api.rootdatum('so', 2 * r);
    const perm = [2, 0, 3, 1];
    return new api.RootDatum(
      perm.map((i) => group.simpleroots[i]),
      perm.map((i) => group.simplecoroots[i]),
    );
  }
  if (family === 'cso-shear') {
    group = api.rootdatum('cso', 2 * r);
    return new api.RootDatum(
      group.simpleroots.map((row) => row.map((x, i) => (i === 1 ? x + row[0] : x))),
      group.simplecoroots.map((row) => row.map((x, i) => (i === 0 ? x - row[1] : x))),
    );
  }
  return api.rootdatum(family, 2 * r);
}

export function verifyICCDInventory(fixture: OracleFixtureMap['icc-d.json']) {
  assert.deepEqual(
    fixture.cases.map((c) => [
      c.family,
      c.rank,
      c.orientation,
      c.characteristic,
      c.constructorField,
      c.selection,
    ]),
    iccDCases(),
  );
  verifyICCDFamilyInventory(fixture, 'chevie-icc-d-v1');
}

// The split and graph-twisted D inventories share exact matrix and index invariants.
export function verifyICCDFamilyInventory(
  fixture: DFamilyFixture,
  schema:
    | 'chevie-icc-d-v1'
    | 'chevie-icc-half-spin-twisted-v1'
    | 'chevie-icc-triality-v1'
    | 'chevie-icc-twisted-d-v1',
) {
  assert.equal(fixture.schema, schema);
  assert.equal(fixture.status, 'parity');
  assert.equal(fixture.source.revision, forkRevision);
  assert.equal(fixture.source.url, forkUrl);
  assert.equal(fixture.source.license, 'MIT');
  assert.equal(fixture.polynomialSchema, 'chevie-exact-laurent-v1');
  assert.deepEqual(fixture.coefficientBasis, ['1', 'zeta3']);
  // The inventory repeats the same coefficient strings across isogenies and
  // conjugate series. Cache normalization by literal content for this pass;
  // every matrix cell still asserts its entire canonical polynomial.
  const canonical = new Map<string, ReturnType<typeof canonicalPolynomial>>();
  for (const c of fixture.cases) {
    if (c.rootTransport !== undefined) {
      const transport = c.rootTransport;
      assert.equal(transport.status, 'canonical-root-and-lattice-isomorphism');
      const inputToSource = Array<number>(c.rank);
      for (const [source, input] of transport.sourceToInputRoots.entries()) {
        inputToSource[input] = source;
      }
      const multiply = (row: readonly number[], matrix: Matrix) =>
        matrix[0].map((_, j) => row.reduce((sum, x, i) => sum + x * matrix[i][j], 0));
      assert.deepEqual(
        c.simpleRoots,
        inputToSource.map((i) => multiply(transport.sourceSimpleRoots[i], transport.basis)),
      );
      assert.deepEqual(
        transport.basis.map((row) => multiply(row, transport.inverseBasis)),
        identity(c.rank),
      );
      const dual = transport.inverseBasis[0].map((_, j) =>
        transport.inverseBasis.map((row) => row[j]),
      );
      assert.deepEqual(
        c.simpleCoroots,
        inputToSource.map((i) => multiply(transport.sourceSimpleCoroots[i], dual)),
      );
      assert.equal(transport.referenceOnlyNative.status, 'reference-only');
      assert.notDeepEqual(
        transport.referenceOnlyNative.componentGroupOrders,
        c.geometricClasses.map((x) => x.componentGroupOrder),
      );
    }

    const indices = Array.from({ length: c.seriesCount }, (_, i) => i);
    if (c.selection === 'nonprincipal') {
      indices.shift();
    }
    assert.deepEqual(
      c.series.map((s) => s.series),
      indices,
    );
    for (const s of c.series) {
      const n = s.localSystems.length;
      assert.equal(s.seriesCount, c.seriesCount);
      assert.equal(s.columnNames.length, n);
      assert.deepEqual(
        s.dimBu,
        s.localSystems.map(([i]) => c.geometricClasses[i].dimBu),
      );
      assert.deepEqual(
        [...s.blocks.flat()].sort((a, b) => a - b),
        Array.from({ length: n }, (_, i) => i),
      );
      for (const [i, a] of s.localSystems) {
        assert(a >= 0 && a < c.geometricClasses[i].componentCharacterNames.length);
      }
      for (const matrix of [s.scalar, s.L, s.omega]) {
        assert.equal(matrix.length, n);
        assert(matrix.every((row) => row.length === n));
        for (const polynomial of matrix.flat()) {
          const key = JSON.stringify(polynomial);
          let normalized = canonical.get(key);
          if (normalized === undefined) {
            normalized = canonicalPolynomial(polynomial);
            canonical.set(key, normalized);
          }
          assert.deepEqual(polynomial, normalized);
        }
      }
    }
  }
}

export function verifyICCDSeries(
  api: FixtureAPI,
  entry: OracleFixtureMap['icc-d.json']['cases'][number],
  series: {
    L: Array<Array<Array<[number, string, string]>>>;
    blocks: Array<Array<number>>;
    centralCharacter: Array<{ exponent: number; order: number }>;
    columnNames: Array<string>;
    dimBu: Array<number>;
    faithful: boolean;
    levi: Array<number>;
    localSystems: Array<[number, number]>;
    omega: Array<Array<Array<[number, string, string]>>>;
    relativeCartan: Array<Array<number>>;
    relativeRank: number;
    rowNames: Array<string>;
    scalar: Array<Array<Array<[number, string, string]>>>;
    series: number;
    seriesCount: number;
    sourceLocalSystems: Array<Array<number>>;
    sourceRowNames: Array<string>;
    specializations: Array<{
      L: Array<Array<string>>;
      fieldSize: number;
      omega: Array<Array<string>>;
      scalar: Array<Array<string>>;
    }>;
  },
) {
  return verifyICCClassicalSeries(api, entry, series, iccDInput(api, entry));
}

// Exact comparisons use one schema for split and twisted classical Springer blocks.
export function verifyICCClassicalSeries(
  api: FixtureAPI,
  entry: DFamilyCase,
  series: DSeries,
  input:
    | (import('../../src/index.js').RootDatum | import('../../src/index.js').RootDatumCoset)
    | import('../../src/index.js').RootDatumCoset,
  relativeFrobenius: readonly number[] | undefined = undefined,
) {
  const normalized = { ...entry, ...series, levi: [...series.levi].sort((a, b) => a - b) };
  const fields: ICCClassField[] = [
    'partition',
    'name',
    'dimension',
    'dimBu',
    'componentGroupOrder',
  ];
  if (entry.characteristic === 2) {
    fields.push('epsilonZeroParts');
  }
  let options: ICCTableOptions = {};
  if (entry.fieldBranch !== null) {
    options = { fieldSize: entry.fieldBranch };
  }
  const counts = verifyICCACase(api, normalized, input, options, fields);
  const uc = api.unipotentClasses(input, entry.characteristic);
  const t = api.iccTable(uc, series.series, options);
  assert.equal(t.seriesCount, entry.seriesCount);
  assert.deepEqual(t.centralCharacter, series.centralCharacter);
  assert(Object.isFrozen(t.centralCharacter) && t.centralCharacter.every(Object.isFrozen));
  assert.equal(t.fieldBranch, entry.fieldBranch === null ? undefined : BigInt(entry.fieldBranch));
  assert.deepEqual(t.relativeFrobenius, relativeFrobenius);
  if (relativeFrobenius !== undefined) {
    assert(Object.isFrozen(t.relativeFrobenius));
  }
  for (const sample of series.specializations) {
    const numeric = t.specialize(sample.fieldSize);
    assert.equal(numeric.seriesCount, t.seriesCount);
    assert.equal(numeric.centralCharacter, t.centralCharacter);
    assert.equal(numeric.relativeFrobenius, t.relativeFrobenius);
    assert(!Object.hasOwn(numeric, 'validateField'));
  }
  return counts;
}

export function representativeICCDCases(
  cases: {
    F: Array<Array<number>>;
    characteristic: number;
    classPartitions: Array<Array<number>>;
    constructorField: number;
    family:
      | 'pso'
      | 'so'
      | 'spin'
      | 'cso'
      | 'gpin'
      | 'gspin'
      | 'halfspin'
      | 'gspin-inverse'
      | 'spin-torus'
      | 'halfspin-torus'
      | 'so-reordered'
      | 'cso-shear';
    fieldBranch: null | number;
    geometricClasses: Array<{
      componentCharacterNames: Array<string>;
      componentGroupOrder: number;
      dimBu: number;
      dimension: number;
      epsilonZeroParts?: Array<number>;
      name: string;
      partition: Array<number>;
      sourceComponentGroupOrder?: number;
      sourceElementOrders?: Array<Array<number>>;
    }>;
    orientation: 0 | 1;
    rank: number;
    rootRank: number;
    rootTransport?: {
      basis: Array<Array<number>>;
      inverseBasis: Array<Array<number>>;
      referenceOnlyNative: {
        componentGroupOrders: Array<number>;
        series: Array<{
          centralCharacter: Array<{ exponent: number; order: number }>;
          localSystems: Array<[number, number]>;
          relativeCartan: Array<Array<number>>;
        }>;
        status: string;
      };
      sourceSimpleCoroots: Array<Array<number>>;
      sourceSimpleRoots: Array<Array<number>>;
      sourceToInputRoots: Array<number>;
      status: string;
    };
    selection: string;
    series: Array<{
      L: Array<Array<Array<[number, string, string]>>>;
      blocks: Array<Array<number>>;
      centralCharacter: Array<{ exponent: number; order: number }>;
      columnNames: Array<string>;
      dimBu: Array<number>;
      faithful: boolean;
      levi: Array<number>;
      localSystems: Array<[number, number]>;
      omega: Array<Array<Array<[number, string, string]>>>;
      relativeCartan: Array<Array<number>>;
      relativeRank: number;
      rowNames: Array<string>;
      scalar: Array<Array<Array<[number, string, string]>>>;
      series: number;
      seriesCount: number;
      sourceLocalSystems: Array<Array<number>>;
      sourceRowNames: Array<string>;
      specializations: Array<{
        L: Array<Array<string>>;
        fieldSize: number;
        omega: Array<Array<string>>;
        scalar: Array<Array<string>>;
      }>;
    }>;
    seriesCount: number;
    simpleCoroots: Array<Array<number>>;
    simpleRoots: Array<Array<number>>;
    sourceCharacteristic: number;
  }[],
) {
  return cases.filter(
    (c) =>
      c.rank === 4 ||
      (c.family === 'spin' && c.rank === 5) ||
      (c.family === 'so' && c.rank === 5 && c.characteristic === 2),
  );
}

export function verifyICCDFixtures(api: FixtureAPI, representative: boolean = false) {
  const fixture = readFixture('icc-d.json', new URL('./oracles/icc-d.json', import.meta.url));
  verifyICCDInventory(fixture);
  let cases = fixture.cases;
  if (representative) {
    cases = representativeICCDCases(cases);
  }
  const counts = { cases: 0, series: 0, polynomials: 0, coefficients: 0, numericEntries: 0 };
  for (const c of cases) {
    counts.cases++;
    for (const s of c.series) {
      const result = verifyICCDSeries(api, c, s);
      counts.series++;
      for (const key of ['polynomials', 'coefficients', 'numericEntries'] as const) {
        counts[key] += result[key];
      }
    }
  }
  return counts;
}
