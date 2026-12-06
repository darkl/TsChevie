import assert from 'node:assert/strict';
import type { Rational } from '../../src/index.js';
import type { RationalCoordinate } from './canonical.ts';
import type { FixtureAPI } from './FixtureAPI.ts';
import type {
  CyclotomicBasis,
  CyclotomicTerms,
  GroupInput,
  HalfPolynomial,
  ValueKind,
} from './FixtureTypes.ts';
import { datumOf } from './FixtureTypes.ts';
import type { OracleFixtureMap } from './OracleFixtureTypes.ts';
import { forkRevision, forkUrl } from './verify.ts';

export function unitaryInput(
  api: FixtureAPI,
  entry: OracleFixtureMap['unitary-values.json']['cases'][number],
) {
  if (entry.family !== 'sumod') {
    return api.rootdatum(entry.family, entry.dimension);
  }
  const group = api.rootdatum('slmod', entry.dimension, entry.quotient);
  return api.spets(
    group,
    Array.from({ length: group.rank }, (_, i) =>
      Array.from({ length: group.rank }, (_, j) => -Number(i === j)),
    ),
  );
}

export function verifyUnitaryInventory(fixture: OracleFixtureMap['unitary-values.json']) {
  assert.equal(fixture.schema, 'chevie-unitary-values-v1');
  assert.equal(fixture.source.revision, forkRevision);
  assert.equal(fixture.source.url, forkUrl);
  assert.equal(fixture.source.license, 'MIT');
  assert.equal(fixture.polynomialSchema, 'chevie-cyclotomic-half-laurent-v1');
  const expected = [];
  for (const [n, fields] of [
    [2, [2, 3]],
    [3, [2, 3, 4, 5]],
    [4, [2, 3, 4, 5]],
    [5, [4, 9]],
    [6, [2, 3, 4, 5]],
    [8, [3, 7]],
    [10, [9]],
  ] as const) {
    for (const family of ['u', 'su', 'psu'] as const) {
      for (const q of fields) {
        expected.push([family, n, 1, q]);
      }
    }
  }
  expected.push(['u', 10, 1, 3]);
  for (const quotient of [2, 3]) {
    for (const q of [2, 3, 4, 5]) {
      expected.push(['sumod', 6, quotient, q]);
    }
  }
  for (const q of [3, 7]) {
    expected.push(['sumod', 8, 2, q]);
  }
  assert.deepEqual(
    fixture.cases.map((e) => [e.family, e.dimension, e.quotient, e.fieldBranch]),
    expected,
  );
}

function fraction(api: FixtureAPI, s: RationalCoordinate) {
  const [n, d = '1'] = String(s).split('/');
  return new api.Rational(BigInt(n), BigInt(d));
}

// The oracle declares Phi_N and its power basis. Reduce both inputs into that
// same exact basis; normalize signs, term order and zero coefficients.
export function canonicalUnitaryPolynomial(
  api: FixtureAPI,
  value: HalfPolynomial | CyclotomicTerms,
  entry: CyclotomicBasis,
) {
  const degree = entry.cyclotomicModulus.length - 1;
  let terms: CyclotomicTerms;
  if ('toCanonical' in value && typeof value.toCanonical === 'function') {
    terms = value.toCanonical(entry.cyclotomicOrder);
  } else if (isCyclotomicTerms(value)) {
    terms = value;
  } else {
    const data = value.toJSON();
    let denominator = 1;
    if ('exponentDenominator' in data) {
      denominator = data.exponentDenominator;
    }
    const step = 2 / denominator;
    terms = data.coefficients.map((c, i): [number, string[]] => [
      (data.valuation + i) * step,
      [String(c), ...Array<string>(degree - 1).fill('0')],
    ]);
  }
  const result = new Map<number, Rational[]>();
  for (const [exponent, coordinates] of terms) {
    assert(Number.isSafeInteger(exponent));
    assert.equal(coordinates.length, degree);
    const old = result.get(exponent) ?? Array.from({ length: degree }, () => new api.Rational(0));
    result.set(
      exponent,
      old.map((c, i) => c.add(fraction(api, coordinates[i]))),
    );
  }
  return [...result]
    .sort(([a], [b]) => a - b)
    .filter(([, c]) => c.some((x) => !x.equals(0)))
    .map(([e, c]): [number, string[]] => [e, c.map(String)]);
}

function reduce(api: FixtureAPI, values: readonly RationalCoordinate[], entry: CyclotomicBasis) {
  const a = values.map((x) => fraction(api, x));
  const f = entry.cyclotomicModulus.map((x) => fraction(api, x));
  while (a.length < f.length - 1) {
    a.push(new api.Rational(0));
  }
  for (let i = a.length - 1; i >= f.length - 1; i--) {
    for (let j = 0; j < f.length - 1; j++) {
      a[i - f.length + 1 + j] = a[i - f.length + 1 + j].sub(a[i].mul(f[j]));
    }
  }
  return a.slice(0, f.length - 1);
}

function conjugate(api: FixtureAPI, values: readonly RationalCoordinate[], entry: CyclotomicBasis) {
  const a = Array.from({ length: entry.cyclotomicOrder }, () => new api.Rational(0));
  for (let i = 0; i < values.length; i++) {
    const k = (entry.cyclotomicOrder - i) % entry.cyclotomicOrder;
    a[k] = a[k].add(fraction(api, values[i]));
  }
  return reduce(api, a.map(String), entry);
}

function product(
  api: FixtureAPI,
  left: readonly RationalCoordinate[],
  right: readonly RationalCoordinate[],
  entry: CyclotomicBasis,
) {
  const a = Array.from({ length: left.length + right.length - 1 }, () => new api.Rational(0));
  for (let i = 0; i < left.length; i++) {
    for (let j = 0; j < right.length; j++) {
      a[i + j] = a[i + j].add(fraction(api, left[i]).mul(fraction(api, right[j])));
    }
  }
  return reduce(api, a.map(String), entry);
}

export function verifyUnitaryCase(
  api: FixtureAPI,
  entry: OracleFixtureMap['unitary-values.json']['cases'][number],
  kind: ValueKind,
) {
  return verifyCyclicTypeACase(api, entry, kind, unitaryInput(api, entry));
}

/** Complete cyclic type-A comparison in one canonical coefficient basis and both column modes. */
export function verifyCyclicTypeACase(
  api: FixtureAPI,
  entry:
    | OracleFixtureMap['unitary-values.json']['cases'][number]
    | OracleFixtureMap['split-a-center-values.json']['cases'][number],
  kind: ValueKind,
  input: GroupInput,
) {
  const group = datumOf(input);
  assert.deepEqual(group.simpleroots, entry.simpleRoots);
  assert.deepEqual(group.simplecoroots, entry.simpleCoroots);
  if ('F' in input) {
    assert.deepEqual(input.F, entry.F);
  }
  let table;
  if (kind === 'green') {
    table = api.greenTable(input, { exact: true, fieldSize: entry.fieldBranch });
    assert.deepEqual(table.rowPartitions, entry.greenPartitions);
  } else {
    table = api.unipotentValues(input, { fieldSize: entry.fieldBranch });
  }
  assert.deepEqual(table.rowNames, entry[`${kind}RowNames` as const]);
  assert.deepEqual(table.columnNames, entry.columnNames);
  assert.deepEqual(table.classes, entry.rationalClasses);
  assert.deepEqual(
    table.columnPartitions,
    entry.rationalClasses.map(([c]) => entry.geometricClasses[c].partition),
  );
  const canon = (x: HalfPolynomial | CyclotomicTerms) => canonicalUnitaryPolynomial(api, x, entry);
  const actual: CyclotomicTerms[][] = table.scalar.map((row) => row.map(canon));
  const expectedTable = entry[kind].map((row) => row.map(canon));
  const expectedSizes = entry.classSizes.map(canon);
  assert.deepEqual(entry[kind], expectedTable, 'Noncanonical oracle table terms');
  assert.deepEqual(entry.classSizes, expectedSizes, 'Noncanonical oracle class sizes');
  assert.deepEqual(actual, expectedTable);
  assert.deepEqual(table.cardClass.map(canon), expectedSizes);
  // Inverse character transform checks every local-system column, including
  // complex cyclic characters and the sign-first C2 convention.
  const local = actual.map((row) =>
    entry.localSystems.map(([c, chi]) => {
      const component = entry.geometricClasses[c];
      const terms: [number, string[]][] = [];
      for (let j = 0; j < entry.rationalClasses.length; j++) {
        const [support, a] = entry.rationalClasses[j];
        if (support !== c) {
          continue;
        }
        const weight = conjugate(api, component.componentCharacters[chi][a], entry).map((x) =>
          x.div(component.effectiveComponentOrder),
        );
        for (const [exponent, coefficients] of row[j]) {
          terms.push([exponent, product(api, coefficients, weight, entry).map(String)]);
        }
      }
      return canon(terms);
    }),
  );
  let expected = entry.localUnipotent;
  if (kind === 'green') {
    expected = entry.localGreen;
  }
  const expectedLocal = expected.map((row) => row.map(canon));
  assert.deepEqual(expected, expectedLocal, 'Noncanonical oracle local-system terms');
  assert.deepEqual(local, expectedLocal);
  assert.deepEqual(
    entry.localSystemNames,
    entry.localSystems.map(
      ([c, chi]) =>
        `${entry.geometricClasses[c].name}^(${entry.geometricClasses[c].componentCharacterNames[chi]})`,
    ),
  );
  const expectedValues = entry[kind].map((row) => row.map((p) => expectedNumeric(api, p, entry)));
  let direct;
  if (kind === 'green') {
    direct = api.greenTable(input, entry.fieldBranch, { exact: true });
  } else {
    direct = api.unipotentValues(input, entry.fieldBranch);
  }
  for (const numeric of [direct, table.specialize(entry.fieldBranch)]) {
    assert.deepEqual(
      numeric.scalar.map((row) => row.map((x) => actualNumeric(x, entry))),
      expectedValues,
    );
    assert.deepEqual(numeric.columnNames, entry.columnNames);
    assert.deepEqual(numeric.rowNames, entry[`${kind}RowNames` as const]);
    assert.deepEqual(
      numeric.cardClass.map(String),
      entry.classSizes.map((p) => expectedNumeric(api, p, entry).a[0]),
    );
  }
  return {
    numericEntries: 2 * actual.flat().length,
    polynomials: actual.flat().length + local.flat().length + table.cardClass.length,
    coefficients: [...actual.flat(), ...local.flat(), ...entry.classSizes].reduce(
      (s, p) => s + p.length,
      0,
    ),
  };
}

function expectedNumeric(
  api: FixtureAPI,
  terms: CyclotomicTerms,
  entry: CyclotomicBasis & { fieldBranch: number; characteristic: number },
) {
  const n = entry.cyclotomicModulus.length - 1;
  let a = Array.from({ length: n }, () => new api.Rational(0));
  let b = Array.from({ length: n }, () => new api.Rational(0));
  const q = BigInt(entry.fieldBranch),
    prime = BigInt(entry.characteristic);
  for (const [exponent, coordinates] of terms) {
    const power = Math.floor(exponent / 2);
    let factor;
    if (power < 0) {
      factor = new api.Rational(1n, q ** BigInt(-power));
    } else {
      factor = new api.Rational(q ** BigInt(power));
    }
    let target = a;
    if (exponent % 2 !== 0) {
      target = b;
    }
    for (let i = 0; i < n; i++) {
      target[i] = target[i].add(fraction(api, coordinates[i]).mul(factor));
    }
  }
  let remaining = q,
    degree = 0;
  while (remaining > 1n) {
    assert.equal(remaining % prime, 0n);
    remaining /= prime;
    degree++;
  }
  const scale = prime ** BigInt(Math.floor(degree / 2));
  if (degree % 2 === 0) {
    a = a.map((c, i) => c.add(b[i].mul(scale)));
    b = b.map(() => new api.Rational(0));
  } else {
    b = b.map((c) => c.mul(scale));
  }
  let radicand = '1';
  if (b.some((c) => !c.equals(0))) {
    radicand = String(prime);
  }
  return { a: a.map(String), b: b.map(String), radicand };
}

function actualNumeric(
  value: bigint | import('../../src/index.js').CyclotomicRadicalValue,
  entry: CyclotomicBasis,
) {
  if (typeof value === 'bigint') {
    const a = Array<string>(entry.cyclotomicModulus.length - 1).fill('0');
    a[0] = String(value);
    return { a, b: a.map(() => '0'), radicand: '1' };
  }
  return {
    a: value.a.toCanonical(entry.cyclotomicOrder),
    b: value.b.toCanonical(entry.cyclotomicOrder),
    radicand: String(value.radicand),
  };
}

function isCyclotomicTerms(value: HalfPolynomial | CyclotomicTerms): value is CyclotomicTerms {
  return Array.isArray(value);
}
