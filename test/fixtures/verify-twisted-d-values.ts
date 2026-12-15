import assert from 'node:assert/strict';
import type { RootDatumCoset, ValuePolynomial } from '../../src/index.js';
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

export function twistedDCases() {
  const cases = [];

  for (const dimension of [8, 10, 12, 16]) {
    for (const family of ['pso-', 'so-', 'cso-', 'gpin-'] as const) {
      cases.push([family, dimension, 0]);
    }
  }

  for (const dimension of [8, 10, 12]) {
    for (const family of ['pso-', 'so-', 'spin-', 'gpin-'] as const) {
      cases.push([family, dimension, 2]);
    }
  }

  return cases;
}

export function twistedDGroup(
  api: FixtureAPI,
  entry: Pick<
    OracleFixtureMap['twisted-d-values.json']['cases'][number],
    'family' | 'dimension' | 'rank'
  >,
): RootDatumCoset {
  if (entry.family === 'cso-') {
    return api.spets(
      api.rootdatum('cso', entry.dimension),
      Array.from({ length: entry.rank }, (_, i) => (i < 2 ? 1 - i : i)),
    );
  }

  return api.rootdatum(entry.family, entry.dimension);
}

export function verifyTwistedDInventory(fixture: OracleFixtureMap['twisted-d-values.json']) {
  assert.equal(fixture.schema, 'chevie-twisted-d-values-v1');
  assert.equal(fixture.source.revision, forkRevision);
  assert.equal(fixture.source.url, forkUrl);
  assert.equal(fixture.source.license, 'MIT');
  assert.equal(fixture.polynomialSchema, 'chevie-exact-half-laurent-v1');
  assert.equal(fixture.fieldSizeRelation, 'q=v^2');
  assert.deepEqual(
    fixture.symbolCases.map((e) => e.rank),
    [4, 5, 6, 8, 9],
  );
  assert.deepEqual(fixture.coefficientBasis, ['1', 'zeta3']);
  assert.deepEqual(
    fixture.cases.map((e) => [e.family, e.dimension, e.characteristic]),
    twistedDCases(),
  );

  for (const entry of fixture.cases) {
    const keys: ('green' | 'localGreen' | 'unipotent' | 'localUnipotent')[] = [
      'green',
      'localGreen',
    ];
    let fields: string[] = ['2', '4', '8'];

    if (entry.characteristic === 2) {
      assert.deepEqual(
        entry.unipotentErrors,
        Array<string>(2).fill('unipotent values for 2D require odd characteristic'),
      );
      assert.equal(entry.unipotent, undefined);

      for (const sample of entry.specializations) {
        assert.equal(sample.unipotentError, 'unipotent values for 2D require odd characteristic');
      }
    } else {
      keys.push('unipotent', 'localUnipotent');
      fields = ['3', '5', '9'];
    }

    assert.deepEqual(
      entry.specializations.map((s) => s.fieldSize),
      fields,
    );

    for (const key of keys) {
      for (const row of requiredFixture(entry[key])) {
        for (const polynomial of row) {
          assert.deepEqual(polynomial, canonicalHalfPolynomial(polynomial));
          assert(polynomial.every(([e, , b]) => e % 2 === 0 && b === '0'));
        }
      }
    }
  }
}

export function verifyTwistedDCase(
  api: FixtureAPI,
  entry: OracleFixtureMap['twisted-d-values.json']['cases'][number],
  kind: ValueKind,
) {
  const coset = twistedDGroup(api, entry);
  const uc = api.unipotentClasses(coset, entry.characteristic);
  assert.deepEqual(coset.F, entry.frobenius);
  assert.equal(coset.W.rank, entry.rootRank);
  assert.deepEqual(coset.W.simpleroots, entry.simpleRoots);
  assert.deepEqual(coset.W.simplecoroots, entry.simpleCoroots);
  assert.deepEqual(
    uc.classes.map((c) => c.name),
    entry.geometricClasses.map((c) => c.name),
  );
  assert.deepEqual(
    uc.classes.map((c) => c.dimBu),
    entry.geometricClasses.map((c) => c.dimBu),
  );
  assert.deepEqual(
    uc.classes.map((c) => c.epsilonZeroParts ?? []),
    entry.geometricClasses.map((c) => c.epsilonZeroParts),
  );
  assert.deepEqual(
    uc.springerSeries.map((s) => s.localSystems),
    entry.springerSeries.map((s) => s.localSystems),
  );
  assert.deepEqual(
    uc.springerSeries.map((s) => s.levi),
    entry.springerSeries.map((s) => s.levi),
  );
  assert.deepEqual(
    uc.classes.map((c) => c.componentGroupOrder),
    entry.geometricClasses.map((c) => c.componentCharacters.length),
  );
  assert.deepEqual(
    uc.springerSeries.map((s) => s.harishChandraSeries),
    entry.springerSeries.map((s) => {
      if (s.hc === 0) {
        return null;
      }
      return s.hc - 1;
    }),
  );
  let method: FixtureAPI['greenTable'] | FixtureAPI['unipotentValues'] = api.unipotentValues;

  if (kind === 'green') {
    method = api.greenTable;
  }

  if (entry.characteristic === 2 && kind === 'unipotent') {
    // Preserve the Julia diagnostic as source evidence. Ranks four through eight are
    // checked independently by the even-twisted-D reconstruction and certificate fixtures.
    if (entry.rank < 16) {
      return { polynomials: 0, coefficients: 0, numericEntries: 0 };
    }

    assert.throws(() => method(uc), /normalized cuspidal source of rank 16/);

    for (const sample of entry.specializations) {
      assert.throws(
        () => method(coset, BigInt(sample.fieldSize)),
        /normalized cuspidal source of rank 16/,
      );
    }

    return { polynomials: 0, coefficients: 0, numericEntries: 0 };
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

  if (kind === 'green') {
    assert.deepEqual(table.rowBipartitions, entry.rowBipartitions);
  } else {
    assert.deepEqual(
      requiredFixture(table.rowSymbols).map((s) => s.toJSON()),
      entry.unipotentSymbols,
    );
  }

  let polynomials = 0,
    coefficients = 0,
    numericEntries = 0;
  const compare = (actual: HalfPolynomialInput, expected: CanonicalTerm[], location: string) => {
    assert.deepEqual(expected, canonicalHalfPolynomial(expected), 'Noncanonical oracle terms');
    assert.deepEqual(canonicalHalfPolynomial(actual), expected, location);
    polynomials++;
    coefficients += expected.length;
  };

  const expectedTable = requiredFixture(entry[kind]);
  assert.equal(table.scalar.length, expectedTable.length);

  for (let i = 0; i < table.scalar.length; i++) {
    assert.equal(table.scalar[i].length, expectedTable[i].length);

    for (let j = 0; j < table.scalar[i].length; j++) {
      compare(table.scalar[i][j], expectedTable[i][j], `${kind}[${i},${j}]`);
    }
  }

  table.cardClass.forEach((p, j) => compare(p, entry.classSizes[j], `class size ${j}`));
  const local = localColumns(api, table, entry);
  let expectedLocal = entry.localUnipotent;

  if (kind === 'green') {
    expectedLocal = entry.localGreen;
  }

  assert.deepEqual(
    local,
    requiredFixture(expectedLocal).map((row) => row.map(canonicalHalfPolynomial)),
  );
  polynomials += local.flat().length;
  coefficients += requiredFixture(expectedLocal)
    .flat()
    .reduce((s, p) => s + p.length, 0);
  assert.deepEqual(
    entry.localSystemNames,
    entry.localSystems.map(
      ([c, chi]) =>
        `${uc.classes[c].name}^(${entry.geometricClasses[c].componentCharacterNames[chi]})`,
    ),
  );

  for (const sample of entry.specializations) {
    const q = BigInt(sample.fieldSize);

    for (const numeric of [method(uc, q), method(coset, q), table.specialize(q)]) {
      assert.equal(numeric.fieldSize, q);
      assert.equal(numeric.characteristic, sample.characteristic);
      assert.equal(numeric.frobeniusPower, sample.frobeniusPower);
      assert.deepEqual(numeric.rowNames, table.rowNames);
      assert.deepEqual(numeric.columnNames, table.columnNames);
      assert.deepEqual(
        numeric.scalar.map((row) => row.map(canonicalQuadratic)),
        sample[kind],
      );
      assert.deepEqual(numeric.cardClass.map(String), sample.classSizes);
      numericEntries += numeric.scalar.flat().length;
    }
  }

  return { polynomials, coefficients, numericEntries };
}

/** Geck, arXiv:2403.02434v2, Prop. 3.9; Hetz's appendix, Table 3.
 * These exact nonuniform functions check the cuspidal Green normalization,
 * separately from a complete unipotent-character table in characteristic two.
 */
export function verifyTwistedDLiterature(api: FixtureAPI) {
  const d4 = api.greenTable(api.unipotentClasses(api.rootdatum('pso-', 8), 2));
  const row = d4.scalar[d4.rowNames.indexOf('B0:|')];
  assert.deepEqual(
    row.map(canonicalHalfPolynomial),
    d4.columnNames.map((name) => {
      if (name === '62(11)') {
        return [[4, '1', '0']];
      }
      if (name === '62(2)') {
        return [[4, '-1', '0']];
      }
      return [];
    }),
  );

  const d5 = api.greenTable(api.unipotentClasses(api.rootdatum('pso-', 10), 2));
  const positive = d5.scalar[d5.rowNames.indexOf('B1:1|')];
  const negative = d5.scalar[d5.rowNames.indexOf('B1:|1')];
  const halfSum = (a: ValuePolynomial, b: ValuePolynomial, sign: number) => {
    const terms: CanonicalTerm[] = [];
    for (let power = 0; power <= Math.max(a.degree, b.degree); power++) {
      const coefficient = api.Rational.of(a.coefficient(power))
        .add(api.Rational.of(b.coefficient(power)).mul(sign))
        .div(2);
      terms.push([2 * power, coefficient.toString(), '0']);
    }
    return canonicalHalfPolynomial(terms);
  };
  const first = positive.map((p, i) => halfSum(p, negative[i], 1));
  const second = positive.map((p, i) => halfSum(p, negative[i], -1));
  const expected = (name: string, regularPower: number | undefined, otherPower: number) => {
    let power;
    if (name.startsWith('82(')) {
      power = regularPower;
    } else if (name.startsWith('6211(')) {
      power = otherPower;
    }
    if (power === undefined) {
      return [];
    }
    let sign = '1';
    if (name.endsWith('(2)')) {
      sign = '-1';
    }
    return [[2 * power, sign, '0']];
  };
  assert.deepEqual(
    first,
    d5.columnNames.map((name) => expected(name, 2, 3)),
  );
  assert.deepEqual(
    second,
    d5.columnNames.map((name) => expected(name, undefined, 4)),
  );
}
