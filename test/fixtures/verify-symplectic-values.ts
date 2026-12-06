import assert from 'node:assert/strict';
import type { Rational, SquareRootLaurentPolynomial } from '../../src/index.js';
import type { FixtureAPI } from './FixtureAPI.ts';
import { requiredFixture } from './FixtureIO.ts';
import type { MergedOracleRecord, ValueKind } from './FixtureTypes.ts';
import type { OracleFixtureMap } from './OracleFixtureTypes.ts';
import type {
  CanonicalPolynomialInput,
  CanonicalTerm,
  CoefficientInput,
  PolynomialTerm,
  RationalCoordinate,
  SparseTerm,
} from './canonical.ts';
import { canonicalCoefficient, canonicalPolynomial } from './canonical.ts';
import { forkRevision, forkUrl } from './verify.ts';

/** Serialized q- or sqrt(q)-polynomial before exponent normalization. */
export interface HalfPolynomialData {
  readonly valuation: number;
  readonly coefficients: readonly CoefficientInput[];
  readonly exponentDenominator?: number;
}

export type HalfPolynomialInput =
  | CanonicalPolynomialInput
  | SquareRootLaurentPolynomial
  | HalfPolynomialData;
type HalfScalarData = {
  readonly a: RationalCoordinate;
  readonly b: RationalCoordinate;
  readonly radicand: string | number | bigint;
};
export type QuadraticInput =
  | CoefficientInput
  | HalfScalarData
  | { toJSON(): HalfScalarData | string };

/** Sparse coefficients in v=sqrt(q); integer q exponents are doubled on entry. */
export function canonicalHalfPolynomial(value: HalfPolynomialInput): CanonicalTerm[] {
  let data = value;
  if (typeof value === 'object' && 'toJSON' in value) {
    data = value.toJSON();
  }
  if (isSparseInput(data)) {
    return canonicalPolynomial(data);
  }
  if (typeof data === 'object' && 'coefficients' in data) {
    let denominator = 1;
    if ('exponentDenominator' in data && data.exponentDenominator !== undefined) {
      denominator = data.exponentDenominator;
    }
    assert([1, 2].includes(denominator));
    return canonicalPolynomial(
      data.coefficients.map((coefficient, i) => ({
        exponent: ((data.valuation + i) * 2) / denominator,
        coefficient,
      })),
    );
  }
  return canonicalPolynomial(data);
}

function isSparseInput(
  value: HalfPolynomialInput,
): value is readonly (SparseTerm | PolynomialTerm)[] {
  return Array.isArray(value);
}

/** Exact specialization in the basis (1,sqrt(d)), with d=1 for rational values. */
export function canonicalQuadratic(value: QuadraticInput): {
  a: string;
  b: string;
  radicand: string;
} {
  const data = quadraticData(value);
  if (typeof data === 'object' && 'radicand' in data) {
    const coefficient = canonicalCoefficient(data);
    let radicand = '1';
    if (coefficient.b !== '0') {
      radicand = String(BigInt(data.radicand));
      assert(BigInt(radicand) > 1n);
    }
    return { ...coefficient, radicand };
  }
  return { ...canonicalCoefficient(data), radicand: '1' };
}

export interface ElementaryComponentColumns {
  readonly localSystems: readonly (readonly [number, number])[];
  readonly rationalClasses: readonly (readonly [number, number])[];
  readonly geometricClasses: readonly {
    readonly componentCharacters: readonly (readonly number[])[];
  }[];
}

export function verifySymplecticInventory(fixture: OracleFixtureMap['classical-sp.json']) {
  assert.equal(fixture.schema, 'chevie-symplectic-values-v1');
  assert.equal(fixture.status, 'parity');
  assert.equal(fixture.source.revision, forkRevision);
  assert.equal(fixture.source.url, forkUrl);
  assert.equal(fixture.source.license, 'MIT');
  assert.equal(fixture.polynomialSchema, 'chevie-exact-half-laurent-v1');
  assert.equal(fixture.polynomialVariable, 'v');
  assert.equal(fixture.fieldSizeRelation, 'q=v^2');
  assert.deepEqual(fixture.coefficientBasis, ['1', 'zeta3']);
  const expected = [];
  for (const n of [4, 6, 8, 12]) {
    for (const family of ['sp', 'psp', 'csp'] as const) {
      expected.push(`${family}:${n}:0`);
    }
  }
  expected.push('sp:4:3', 'sp:4:5', 'sp:6:3');
  assert.deepEqual(
    fixture.cases.map((entry) => `${entry.family}:${entry.dimension}:${entry.characteristic}`),
    expected,
  );
  const fields = [
    [3, 1],
    [5, 1],
    [3, 2],
    [5, 2],
    [3, 3],
    [5, 3],
  ] as const;
  for (const entry of fixture.cases) {
    const selected = fields.filter(
      ([prime]) => entry.characteristic === 0 || entry.characteristic === prime,
    );
    assert.deepEqual(
      entry.specializations.map((sample) => [sample.characteristic, sample.frobeniusPower]),
      selected,
    );
    assert.deepEqual(
      entry.specializations.map((sample) => sample.fieldSize),
      selected.map(([prime, power]) => String(BigInt(prime) ** BigInt(power))),
    );
  }
}

function rational(api: FixtureAPI, text: string) {
  const [numerator, denominator = '1'] = text.split('/');
  return new api.Rational(BigInt(numerator), BigInt(denominator));
}

// For an elementary abelian component group, invert its character table with
// weight 1/|A(u)|. This checks the second Julia column mode through public values.
export function localColumns(
  api: FixtureAPI,
  table: { readonly scalar: readonly (readonly HalfPolynomialInput[])[] },
  entry: ElementaryComponentColumns,
): CanonicalTerm[][][] {
  return table.scalar.map((row) =>
    entry.localSystems.map(([c, chi]) => {
      const component = entry.geometricClasses[c].componentCharacters;
      const terms = new Map<number, Rational>();
      for (let j = 0; j < entry.rationalClasses.length; j++) {
        const [support, conjugacyClass] = entry.rationalClasses[j];
        if (support !== c) {
          continue;
        }
        const weight = new api.Rational(component[chi][conjugacyClass], component.length);
        for (const [exponent, a, b] of canonicalHalfPolynomial(row[j])) {
          assert.equal(b, '0');
          const previous = terms.get(exponent) ?? new api.Rational(0);
          terms.set(exponent, previous.add(rational(api, a).mul(weight)));
        }
      }
      return canonicalHalfPolynomial(
        [...terms].map(([exponent, coefficient]) => [exponent, coefficient.toString(), '0']),
      );
    }),
  );
}

export function verifySymplecticCase(
  api: FixtureAPI,
  entry: MergedOracleRecord<
    OracleFixtureMap['classical-sp.json' | 'rank-one-values.json']['cases'][number]
  >,
  kind: ValueKind,
) {
  const group = api.rootdatum(entry.family, entry.dimension);
  const uc = api.unipotentClasses(group, entry.characteristic);
  assert.equal(group.rank, entry.rootRank);
  assert.deepEqual(group.simpleroots, entry.simpleRoots);
  assert.deepEqual(group.simplecoroots, entry.simpleCoroots);
  let table;
  if (kind === 'green') {
    table = api.greenTable(uc, { squareRoots: true });
  } else {
    table = api.unipotentValues(uc);
  }
  assert.equal(table.uc, uc);
  assert.deepEqual(table.classes, entry.rationalClasses);
  assert.deepEqual(table.columnNames, entry.columnNames);
  assert.deepEqual(
    table.columnPartitions,
    entry.rationalClasses.map(([c]) => entry.geometricClasses[c].partition),
  );
  if (kind === 'green') {
    assert.deepEqual(table.rowNames, entry.greenRowNames);
    if (entry.greenPartitions) {
      assert.deepEqual(table.rowPartitions, entry.greenPartitions);
      assert.equal(table.rowBipartitions, undefined);
    } else {
      assert.deepEqual(table.rowBipartitions, entry.rowBipartitions);
    }
  } else {
    assert.deepEqual(table.rowNames, entry.unipotentRowNames);
    if (entry.unipotentPartitions) {
      assert.deepEqual(table.rowPartitions, entry.unipotentPartitions);
      assert.equal(table.rowSymbols, undefined);
    } else {
      assert.deepEqual(
        requiredFixture(table.rowSymbols).map((s) => s.toJSON()),
        entry.unipotentSymbols,
      );
    }
  }
  let polynomials = 0;
  let coefficients = 0;
  const compare = (actual: HalfPolynomialInput, expected: CanonicalTerm[], context: string) => {
    assert.deepEqual(expected, canonicalHalfPolynomial(expected), 'Noncanonical oracle terms');
    assert(expected.every(([, , b]) => b === '0'));
    assert.deepEqual(canonicalHalfPolynomial(actual), expected, context);
    polynomials++;
    coefficients += expected.length;
  };
  assert.equal(table.scalar.length, entry[kind].length);
  for (let i = 0; i < table.scalar.length; i++) {
    assert.equal(table.scalar[i].length, entry[kind][i].length);
    assert(Object.isFrozen(table.scalar[i]));
    for (let j = 0; j < table.scalar[i].length; j++) {
      compare(table.scalar[i][j], entry[kind][i][j], `${kind}[${i},${j}]`);
    }
  }
  for (let j = 0; j < table.cardClass.length; j++) {
    compare(table.cardClass[j], entry.classSizes[j], `class size ${j}`);
  }
  const local = localColumns(api, table, entry);
  let localExpected = entry.localUnipotent;
  if (kind === 'green') {
    localExpected = entry.localGreen;
  }
  assert.deepEqual(
    entry.localSystems.map(([c, chi]) => {
      const record = uc.classes[c];
      // Type-A class records expose geometric fields; their local-system labels
      // are oracle metadata checked through the inverse character transform.
      const names =
        record.componentCharacterNames ?? entry.geometricClasses[c].componentCharacterNames;
      return `${record.name}^(${names[chi]})`;
    }),
    entry.localSystemNames,
  );
  for (let i = 0; i < local.length; i++) {
    for (let j = 0; j < local[i].length; j++) {
      compare(local[i][j], localExpected[i][j], `${kind} local[${i},${j}]`);
    }
  }
  let numericEntries = 0;
  for (const sample of entry.specializations) {
    const field = BigInt(sample.fieldSize);
    assert.deepEqual(
      sample[kind],
      sample[kind].map((row) => row.map(canonicalQuadratic)),
      'Noncanonical oracle specialization',
    );
    assert(
      sample[kind]
        .flat()
        .every((x) => x.radicand === '1' || x.radicand === String(sample.characteristic)),
    );
    let direct;
    if (kind === 'green') {
      direct = api.greenTable(uc, field, { squareRoots: true });
    } else {
      direct = api.unipotentValues(uc, field);
    }
    for (const numeric of [direct, table.specialize(field)]) {
      assert.equal(numeric.fieldSize, field);
      assert.equal(numeric.characteristic, sample.characteristic);
      assert.equal(numeric.frobeniusPower, sample.frobeniusPower);
      assert.deepEqual(numeric.columnNames, entry.columnNames);
      assert.deepEqual(numeric.rowNames, table.rowNames);
      assert.deepEqual(numeric.cardClass.map(String), sample.classSizes);
      assert.deepEqual(
        numeric.scalar.map((row) => row.map(canonicalQuadratic)),
        sample[kind].map((row) => row.map(canonicalQuadratic)),
      );
      numericEntries += numeric.scalar.length * numeric.columnNames.length;
    }
  }
  assert(Object.isFrozen(table));
  return { polynomials, coefficients, numericEntries };
}

function quadraticData(value: QuadraticInput): CoefficientInput | HalfScalarData {
  if (typeof value === 'object' && 'toJSON' in value) {
    return value.toJSON();
  }
  return value;
}
