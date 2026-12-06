import assert from 'node:assert/strict';
import type { FixtureAPI } from './FixtureAPI.ts';
import { requiredFixture } from './FixtureIO.ts';
import type { OracleFixtureMap } from './OracleFixtureTypes.ts';
import { canonicalHalfPolynomial, localColumns } from './verify-symplectic-values.ts';
import { twistedDGroup } from './verify-twisted-d-values.ts';
import { forkRevision, forkUrl } from './verify.ts';

const forms = ['pso-', 'so-', 'spin-', 'cso-', 'gpin-'] as const;

function scale(coordinate: string, weight: string) {
  const [a, b = '1'] = coordinate.split('/');
  const [c, d = '1'] = weight.split('/');
  return `${BigInt(a) * BigInt(c)}/${BigInt(b) * BigInt(d)}`;
}

// Independent sparse coefficient arithmetic for the decomposition checks.
// Canonicalization adds repeated exponents, reduces rationals and omits zeros.
function combine(rows: [number, string, string][][][], weights: string[]) {
  assert.equal(rows.length, weights.length);
  return rows[0].map((_, j) =>
    canonicalHalfPolynomial(
      rows.flatMap((row, i) =>
        row[j].map(([e, a, b]) => [e, scale(a, weights[i]), scale(b, weights[i])]),
      ),
    ),
  );
}

export function multiply(coefficients: string[][], values: [number, string, string][][][]) {
  return coefficients.map((weights) => combine(values, weights));
}

function expectedNonuniform(
  entry: OracleFixtureMap['even-twisted-d-values.json']['cases'][number],
) {
  return entry.nonuniformNames.map((name) =>
    entry.columnNames.map((label) => {
      let exponent;
      if (entry.rank === 4 && label.startsWith('62(')) {
        exponent = 4;
      } else if (entry.rank === 5 && label.startsWith('82(') && name === 'f1') {
        exponent = 4;
      } else if (entry.rank === 5 && label.startsWith('6211(')) {
        exponent = 6;
        if (name === 'f2') {
          exponent = 8;
        }
      }
      if (exponent === undefined) {
        return [];
      }
      let sign = '1';
      if (label.endsWith('(2)')) {
        sign = '-1';
      }
      return [[exponent, sign, '0']];
    }),
  );
}

function expectedDecomposition(
  entry: OracleFixtureMap['even-twisted-d-values.json']['cases'][number],
) {
  let terms;
  if (entry.rank === 4) {
    terms = [
      [
        [[[1, 2, 3], [0]], '1/2'],
        [[[0, 1, 2], [3]], '-1/2'],
        [[[0, 1, 3], [2]], '1/2'],
        [[[0, 2, 3], [1]], '-1/2'],
      ],
    ];
  } else {
    terms = [
      [
        [[[0, 1, 4], [2]], '1/2'],
        [[[0, 1, 2], [4]], '-1/2'],
        [[[0, 2, 4], [1]], '-1/2'],
        [[[1, 2, 4], [0]], '1/2'],
      ],
      [
        [
          [
            [0, 1, 2, 4],
            [1, 3],
          ],
          '1/2',
        ],
        [
          [
            [0, 1, 2, 3],
            [1, 4],
          ],
          '-1/2',
        ],
        [
          [
            [0, 1, 3, 4],
            [1, 2],
          ],
          '-1/2',
        ],
        [
          [
            [1, 2, 3, 4],
            [0, 1],
          ],
          '1/2',
        ],
      ],
    ];
  }
  return terms.map((row) =>
    entry.unipotentSymbols.map((symbol) => {
      const term = row.find(([s]) => JSON.stringify(s) === JSON.stringify(symbol));
      if (term !== undefined) {
        return term[1];
      }
      return '0';
    }),
  );
}

export function evenTwistedDGreenCase(
  greenFixture: Pick<OracleFixtureMap['twisted-d-values.json'], 'cases'>,
  rank: number,
) {
  const entry = greenFixture.cases.find(
    (record) => record.family === 'pso-' && record.rank === rank && record.characteristic === 2,
  );
  assert(entry, 'Missing pinned ordinary Green input');
  return entry;
}

/** Check provenance, both exact column modes and every ordinary/nonuniform equation. */
export function verifyEvenTwistedDInventory(
  fixture: OracleFixtureMap['even-twisted-d-values.json'],
  greenFixture: import('./OracleFixtureTypes.js').TwistedDValuesFixture,
) {
  assert.equal(fixture.schema, 'chevie-even-twisted-d-reconstruction-v1');
  assert.equal(fixture.status, 'independent-reconstruction');
  assert.equal(fixture.greenSource.revision, forkRevision);
  assert.equal(fixture.greenSource.url, forkUrl);
  assert.equal(fixture.greenSource.license, 'MIT');
  assert.equal(fixture.polynomialSchema, 'chevie-exact-half-laurent-v1');
  assert.equal(fixture.fieldSizeRelation, 'q=v^2');
  assert.deepEqual(fixture.coefficientBasis, ['1', 'zeta3']);
  assert.deepEqual(
    fixture.cases.map((entry) => entry.rank),
    [4, 5],
  );
  for (const entry of fixture.cases) {
    const green = evenTwistedDGreenCase(greenFixture, entry.rank);
    assert.equal(entry.characteristic, 2);
    assert.deepEqual(
      entry.controls.map((control) => control.family),
      forms,
    );
    for (const key of [
      'columnNames',
      'rationalClasses',
      'localSystems',
      'localSystemNames',
      'unipotentSymbols',
      'unipotentRowNames',
    ] as const) {
      assert.deepEqual(entry[key], green[key], key);
    }
    let nonuniformNames: string[] = ['f1', 'f2'];
    if (entry.rank === 4) {
      nonuniformNames = ['f0'];
    }
    assert.deepEqual(entry.nonuniformNames, nonuniformNames);
    assert.deepEqual(entry.nonuniformDecomposition, expectedDecomposition(entry));
    assert.deepEqual(entry.nonuniform, expectedNonuniform(entry));
    // For C2, the component class (11) is the identity, while the character
    // labeled ^(11) is the nontrivial local system. Its value is the positive
    // member of the published +/- pair; the trivial ^(2) coefficient vanishes.
    const localNonuniform = entry.nonuniform.map((row) =>
      entry.localSystemNames.map((label) => {
        const suffix = '^(11)';
        if (!label.endsWith(suffix)) {
          return [];
        }
        const positive = entry.columnNames.indexOf(label.slice(0, -suffix.length) + '(11)');
        assert(positive >= 0);
        return row[positive];
      }),
    );
    assert.deepEqual(entry.localNonuniform, localNonuniform);
    assert.equal(
      entry.ordinaryDecomposition.length + entry.nonuniform.length,
      entry.unipotent.length,
    );
    for (const key of ['unipotent', 'localUnipotent', 'nonuniform', 'localNonuniform'] as const) {
      for (const row of entry[key]) {
        assert.equal(row.length, entry.columnNames.length);
        for (const polynomial of row) {
          assert.deepEqual(polynomial, canonicalHalfPolynomial(polynomial));
          assert(polynomial.every(([e, , b]) => e % 2 === 0 && b === '0'));
        }
      }
    }
    verifyRecomposition(entry, green, entry.unipotent, entry.localUnipotent);
  }
}

export function verifyRecomposition(
  entry: Pick<
    OracleFixtureMap['even-twisted-d-values.json']['cases'][number],
    'ordinaryDecomposition' | 'nonuniformDecomposition' | 'nonuniform' | 'localNonuniform'
  >,
  green: {
    readonly green: [number, string, string][][][];
    readonly localGreen: [number, string, string][][][];
  },
  rational: [number, string, string][][][],
  local: [number, string, string][][][],
) {
  const ordinary = entry.ordinaryDecomposition.length;
  assert.deepEqual(multiply(entry.ordinaryDecomposition, rational), green.green.slice(0, ordinary));
  assert.deepEqual(
    multiply(entry.ordinaryDecomposition, local),
    green.localGreen.slice(0, ordinary),
  );
  assert.deepEqual(multiply(entry.nonuniformDecomposition, rational), entry.nonuniform);
  assert.deepEqual(multiply(entry.nonuniformDecomposition, local), entry.localNonuniform);
}

function specialize(polynomial: [number, string, string][], q: bigint) {
  let numerator = 0n;
  let denominator = 1n;
  for (const [e, a, b] of polynomial) {
    assert.equal(b, '0');
    assert(e >= 0 && e % 2 === 0);
    const [n, d = '1'] = a.split('/');
    numerator = numerator * BigInt(d) + BigInt(n) * q ** BigInt(e / 2) * denominator;
    denominator *= BigInt(d);
  }
  assert.equal(numerator % denominator, 0n);
  return numerator / denominator;
}

/** Exercise the installed public API, including all coefficients and isogeny lattices. */
export function verifyEvenTwistedDCase(
  api: FixtureAPI,
  entry: OracleFixtureMap['even-twisted-d-values.json']['cases'][number],
  greenFixture: import('./OracleFixtureTypes.js').TwistedDValuesFixture,
  control: {
    dimension: number;
    family: 'pso-' | 'so-' | 'spin-' | 'cso-' | 'gpin-';
    frobenius: Array<Array<number>>;
    rootRank: number;
    simpleCoroots: Array<Array<number>>;
    simpleRoots: Array<Array<number>>;
  },
) {
  const green = evenTwistedDGreenCase(greenFixture, entry.rank);
  const group = twistedDGroup(api, { ...control, rank: entry.rank });
  const uc = api.unipotentClasses(group, 2);
  assert.equal(group.W.rank, control.rootRank);
  assert.deepEqual(group.W.simpleroots, control.simpleRoots);
  assert.deepEqual(group.W.simplecoroots, control.simpleCoroots);
  assert.deepEqual(group.F, control.frobenius);
  const table = api.unipotentValues(uc);
  assert.equal(table.uc, uc);
  assert.deepEqual(table.rowNames, entry.unipotentRowNames);
  assert.deepEqual(
    requiredFixture(table.rowSymbols).map((symbol) => symbol.toJSON()),
    entry.unipotentSymbols,
  );
  assert.deepEqual(table.columnNames, entry.columnNames);
  assert.deepEqual(table.classes, entry.rationalClasses);
  assert.deepEqual(
    table.columnPartitions,
    entry.rationalClasses.map(([c]) => green.geometricClasses[c].partition),
  );
  assert.deepEqual(table.cardClass.map(canonicalHalfPolynomial), green.classSizes);
  const rational = table.scalar.map((row) => row.map(canonicalHalfPolynomial));
  const local = localColumns(api, table, green);
  assert.deepEqual(
    rational,
    entry.unipotent,
    `${control.family}${control.dimension}: rational-class coefficients`,
  );
  assert.deepEqual(
    local,
    entry.localUnipotent,
    `${control.family}${control.dimension}: local-system coefficients`,
  );
  assert.deepEqual(
    entry.localSystemNames,
    entry.localSystems.map(
      ([c, chi]) =>
        `${uc.classes[c].name}^(${green.geometricClasses[c].componentCharacterNames[chi]})`,
    ),
  );
  verifyRecomposition(entry, green, rational, local);
  const greenTable = api.greenTable(uc);
  assert.deepEqual(greenTable.rowNames, green.greenRowNames);
  assert.deepEqual(greenTable.rowBipartitions, green.rowBipartitions);
  assert.deepEqual(greenTable.columnNames, green.columnNames);
  assert.deepEqual(greenTable.classes, green.rationalClasses);
  assert.deepEqual(
    greenTable.scalar.map((row) => row.map(canonicalHalfPolynomial)),
    green.green,
  );
  assert.deepEqual(localColumns(api, greenTable, green), green.localGreen);
  let numericEntries = 0;
  for (const fieldSize of [2n, 4n, 8n, 16n]) {
    const expected = entry.unipotent.map((row) => row.map((p) => specialize(p, fieldSize)));
    for (const numeric of [
      api.unipotentValues(uc, fieldSize),
      api.unipotentValues(group, fieldSize),
      table.specialize(fieldSize),
    ]) {
      assert.deepEqual(numeric.rowNames, entry.unipotentRowNames);
      assert.deepEqual(numeric.columnNames, entry.columnNames);
      assert.deepEqual(numeric.scalar, expected);
      numericEntries += expected.flat().length;
    }
  }
  const matrices = [entry.unipotent, entry.localUnipotent];
  return {
    polynomials: matrices.reduce((sum, m) => sum + m.flat().length, 0),
    coefficients: matrices.reduce((sum, m) => sum + m.flat().reduce((n, p) => n + p.length, 0), 0),
    numericEntries,
  };
}
