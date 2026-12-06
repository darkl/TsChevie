import assert from 'node:assert/strict';
import type { CanonicalTerm } from './canonical.ts';
import type { FixtureAPI } from './FixtureAPI.ts';
import type { RootDatumCoset } from '../../src/index.js';
import { trialityCharacterInput } from './verify-triality-characters.ts';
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
interface LiteratureTable {
  readonly scalar: readonly (readonly HalfPolynomialInput[])[];
  readonly rowNames: readonly string[];
  readonly columnNames: readonly string[];
}

type TrialityFamily = OracleFixtureMap['triality-values.json']['cases'][number]['family'];
type TrialityCaseSpec = readonly [family: TrialityFamily, characteristic: number];
type TrialityGroupSpec = Parameters<typeof trialityCharacterInput>[1];

const trialityForms: Readonly<Record<TrialityFamily, TrialityGroupSpec>> = {
  '3D4': { family: '3D4', orientation: 0 },
  '3D4sc': { family: '3D4sc', orientation: 0 },
  '3gpin8': { family: '3gpin8', orientation: 0 },
  '3D4-inverse': { family: '3D4', orientation: 1 },
  '3D4sc-inverse': { family: '3D4sc', orientation: 1 },
  '3gpin8-inverse': { family: '3gpin8', orientation: 1 },
};

export function trialityCases(): TrialityCaseSpec[] {
  const cases: TrialityCaseSpec[] = [];
  for (const family of ['3D4', '3gpin8'] as const) {
    for (const characteristic of [0, 2, 3, 5]) {
      cases.push([family, characteristic]);
    }
  }
  cases.push(['3D4-inverse', 0], ['3D4-inverse', 2], ['3D4sc', 2]);
  for (const family of ['3D4sc', '3D4sc-inverse'] as const) {
    for (const characteristic of [0, 3, 5]) {
      cases.push([family, characteristic]);
    }
  }
  cases.push(['3D4sc-inverse', 2], ['3gpin8-inverse', 2]);
  return cases;
}

/** Use the same full ambient F-squared construction as the ICC and character oracles. */
export function trialityGroup(
  api: FixtureAPI,
  entry: Pick<OracleFixtureMap['triality-values.json']['cases'][number], 'family'>,
): RootDatumCoset {
  return trialityCharacterInput(api, trialityForms[entry.family]);
}

const negative = (s: string): string => (s.startsWith('-') ? s.slice(1) : '-' + s);
const signedTerms = (p: HalfPolynomialInput, sign: number): CanonicalTerm[] => {
  const terms = canonicalHalfPolynomial(p);
  if (sign === 1) {
    return terms;
  }
  return terms.map(([exponent, a, b]): CanonicalTerm => [exponent, negative(a), negative(b)]);
};
const difference = (a: HalfPolynomialInput, b: HalfPolynomialInput): CanonicalTerm[] =>
  canonicalHalfPolynomial([...signedTerms(a, 1), ...signedTerms(b, -1)]);

/** Spaltenstein (1982), §1 and Table 2, pp. 681–682, 688.
 * rho1=phi2,1 and rho2=phi2,2, identified by their exact degrees.
 * D4'=62(11) and D4''=62(2) use the split/twisted regular-class convention.
 */
export function verifyTrialityLiterature(green: LiteratureTable, unipotent: LiteratureTable) {
  const plus = green.columnNames.indexOf('62(11)');
  const minus = green.columnNames.indexOf('62(2)');
  assert(plus >= 0 && minus >= 0);
  assert.equal(green.scalar.length, 8);
  assert.equal(green.rowNames[7], 'cuspidal');
  for (const row of green.scalar.slice(0, 7)) {
    assert.deepEqual(canonicalHalfPolynomial(row[plus]), [[0, '1', '0']]);
    assert.deepEqual(canonicalHalfPolynomial(row[minus]), [[0, '1', '0']]);
  }
  assert.deepEqual(
    green.scalar[7].map(canonicalHalfPolynomial),
    green.columnNames.map((_, j) => {
      if (j === plus) {
        return [[4, '1', '0']];
      }
      if (j === minus) {
        return [[4, '-1', '0']];
      }
      return [];
    }),
  );
  const signs = new Map([
    ['phi2,1', '1'],
    ['phi2,2', '-1'],
    ['^3D4[-1]', '1'],
    ['^3D4[1]', '-1'],
  ]);
  const rows = new Map(unipotent.rowNames.map((name, i) => [name, unipotent.scalar[i]]));
  for (const [name, row] of rows) {
    let expected: CanonicalTerm[] = [];
    if (signs.has(name)) {
      expected = [[4, requiredFixture(signs.get(name)), '0']];
    }
    assert.deepEqual(difference(row[plus], row[minus]), expected, name);
  }
  // Degree formulas in Table 2 make the row alignment independent of display names.
  assert.deepEqual(canonicalHalfPolynomial(requiredFixture(rows.get('phi2,1'))[0]), [
    [6, '1/2', '0'],
    [12, '1', '0'],
    [18, '1/2', '0'],
  ]);
  assert.deepEqual(canonicalHalfPolynomial(requiredFixture(rows.get('phi2,2'))[0]), [
    [6, '1/2', '0'],
    [8, '1', '0'],
    [12, '-1', '0'],
    [16, '1', '0'],
    [18, '1/2', '0'],
  ]);
  for (let j = 0; j < green.columnNames.length; j++) {
    const actual = canonicalHalfPolynomial(
      [...signs].flatMap(([name, sign]) =>
        signedTerms(requiredFixture(rows.get(name))[j], Number(sign)),
      ),
    );
    let expected: CanonicalTerm[] = [];
    if (j === plus) {
      expected = [[4, '2', '0']];
    } else if (j === minus) {
      expected = [[4, '-2', '0']];
    }
    assert.deepEqual(actual, expected, 'Spaltenstein nonuniform combination');
  }
}

/** Independent F-twisted conjugacy enumeration in the elementary abelian components. */
function verifyComponentDescent(entry: OracleFixtureMap['triality-values.json']['cases'][number]) {
  const descent = requiredFixture(entry.componentDescent);
  assert.deepEqual(
    requiredFixture(descent).classes.map((c) => c.name),
    entry.geometricClasses.map((c) => c.name),
  );
  assert.deepEqual(
    requiredFixture(descent).classes.map((c) => c.componentGroupOrder),
    [1, 1, 2, 4, 4, 4],
  );
  for (let c = 0; c < requiredFixture(descent).classes.length; c++) {
    const full = requiredFixture(descent).classes[c];
    const table = full.componentCharacters;
    const n = table.length;
    const classes = full.componentClassFrobenius;
    const chars = full.componentCharacterFrobenius;
    assert.deepEqual(
      [...classes].sort((a, b) => a - b),
      Array.from({ length: n }, (_, i) => i),
    );
    assert.deepEqual(
      [...chars].sort((a, b) => a - b),
      Array.from({ length: n }, (_, i) => i),
    );
    assert(classes.every((_, i) => classes[classes[classes[i]]] === i));
    assert(chars.every((_, i) => chars[chars[chars[i]]] === i));
    assert.deepEqual(
      full.retainedCharacters,
      chars.flatMap((image, i) => (image === i ? [i] : [])),
    );
    const multiply = (a: number, b: number): number => {
      const result = table[0].findIndex((_, k) => table.every((row) => row[k] === row[a] * row[b]));
      assert(result >= 0);
      return result;
    };
    const unseen = new Set(Array.from({ length: n }, (_, i) => i));
    let rationalClasses = 0;
    while (unseen.size !== 0) {
      const a = requiredFixture(unseen.values().next().value);
      for (let g = 0; g < n; g++) {
        // Every element here is its own inverse.
        unseen.delete(multiply(multiply(g, a), classes[g]));
      }
      rationalClasses++;
    }
    assert.equal(rationalClasses, full.retainedCharacters.length);
    assert.equal(
      rationalClasses,
      entry.rationalClasses.filter(([support]) => support === c).length,
    );
    for (let i = 0; i < n; i++) {
      for (let a = 0; a < n; a++) {
        assert.equal(table[i][classes[a]], table[chars[i]][a]);
      }
    }
    assert.deepEqual(
      full.effectiveCharacterLifts.map((i) =>
        full.rationalClassRepresentatives.map((a) => table[i][a]),
      ),
      entry.geometricClasses[c].componentCharacters,
    );
    assert(full.effectiveCharacterLifts.every((i) => chars[i] === i));
  }
}

/** Align literal row/column labels before comparing exact coefficients across isogenies. */
export function verifyTrialityControls(
  api: FixtureAPI,
  fixture: OracleFixtureMap['triality-values.json'],
) {
  for (const entry of fixture.cases.filter((e) => e.componentDescent)) {
    const sc = api.unipotentClasses(trialityGroup(api, entry), entry.characteristic);
    for (const family of ['3D4', '3gpin8'] as const) {
      const control = api.unipotentClasses(api.rootdatum(family), entry.characteristic);
      for (const method of [api.greenTable, api.unipotentValues]) {
        const actual = method(sc);
        const expected = method(control);
        const rows = new Map(expected.rowNames.map((name, i) => [name, i]));
        const columns = new Map(expected.columnNames.map((name, i) => [name, i]));
        assert.equal(actual.scalar.length, expected.scalar.length);
        assert.equal(actual.columnNames.length, expected.columnNames.length);
        for (let i = 0; i < actual.scalar.length; i++) {
          for (let j = 0; j < actual.columnNames.length; j++) {
            const row = rows.get(actual.rowNames[i]);
            const column = columns.get(actual.columnNames[j]);
            assert(row !== undefined && column !== undefined);
            assert.deepEqual(
              canonicalHalfPolynomial(actual.scalar[i][j]),
              canonicalHalfPolynomial(expected.scalar[row][column]),
            );
          }
        }
        assert.deepEqual(
          actual.cardClass.map(canonicalHalfPolynomial),
          actual.columnNames.map((name) =>
            canonicalHalfPolynomial(expected.cardClass[requiredFixture(columns.get(name))]),
          ),
        );
      }
    }
  }
}

export function verifyTrialityInventory(fixture: OracleFixtureMap['triality-values.json']): void {
  assert.equal(fixture.schema, 'chevie-triality-values-v1');
  assert.equal(fixture.status, 'parity');
  assert.equal(fixture.source.revision, forkRevision);
  assert.equal(fixture.source.url, forkUrl);
  assert.equal(fixture.source.license, 'MIT');
  assert.equal(fixture.polynomialSchema, 'chevie-exact-half-laurent-v1');
  assert.equal(fixture.fieldSizeRelation, 'q=v^2');
  assert.deepEqual(fixture.coefficientBasis, ['1', 'zeta3']);
  assert.deepEqual(
    fixture.cases.map((e) => [e.family, e.characteristic]),
    trialityCases(),
  );
  assert.equal(fixture.basis.weylOrder, '192');
  assert.deepEqual(fixture.basis.almostSeries, [[0, 1, 2, 3, 4, 5, 6], [7]]);
  for (const entry of fixture.cases) {
    if (entry.componentDescent) {
      verifyComponentDescent(entry);
    }
    const fields = new Map([
      [0, ['3', '5', '9']],
      [2, ['2', '4', '8']],
      [3, ['3', '9', '27']],
      [5, ['5', '25']],
    ]);
    assert.deepEqual(
      entry.specializations.map((sample) => sample.fieldSize),
      fields.get(entry.characteristic),
    );
    assert.equal(entry.geometricClasses.length, 6);
    assert.equal(entry.unipotent.length, 8);
    let columns = 7;
    if (entry.characteristic === 2) {
      columns = 8;
    }
    assert.equal(entry.green.length, columns);
    assert.equal(entry.columnNames.length, columns);
    for (const key of ['green', 'localGreen', 'unipotent', 'localUnipotent'] as const) {
      for (const row of entry[key]) {
        for (const p of row) {
          assert.deepEqual(p, canonicalHalfPolynomial(p));
          assert(p.every(([e, , b]) => e % 2 === 0 && b === '0'));
        }
      }
    }
    if (entry.characteristic === 2) {
      verifyTrialityLiterature(
        { scalar: entry.green, rowNames: entry.greenRowNames, columnNames: entry.columnNames },
        {
          scalar: entry.unipotent,
          rowNames: entry.unipotentRowNames,
          columnNames: entry.columnNames,
        },
      );
    }
  }
}

export function verifyTrialityCase(
  api: FixtureAPI,
  entry: OracleFixtureMap['triality-values.json']['cases'][number],
  kind: ValueKind,
) {
  const coset = trialityGroup(api, entry);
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
    uc.classes.map((c) => c.dimension),
    entry.geometricClasses.map((c) => c.dimension),
  );
  const components = entry.componentDescent?.classes ?? entry.geometricClasses;
  assert.deepEqual(
    uc.classes.map((c) => c.componentGroupOrder),
    components.map((c) => c.componentCharacters.length),
  );
  assert.deepEqual(
    uc.classes.map((c) => c.epsilonZeroParts ?? []),
    entry.geometricClasses.map((c) => c.epsilonZeroParts),
  );
  for (const key of ['partition', 'componentClassNames', 'componentCharacterNames'] as const) {
    assert.deepEqual(
      uc.classes.map((c) => c[key]),
      entry.geometricClasses.map(
        (c, i) =>
          (key in components[i]
            ? components[i][key as keyof (typeof components)[number]]
            : undefined) ?? c[key],
      ),
      key,
    );
  }
  assert.deepEqual(uc.rationalClasses, entry.rationalClasses);
  assert.deepEqual(uc.rationalClassNames, entry.columnNames);
  assert.deepEqual(uc.closureCovers, entry.closureCovers);
  if (entry.componentDescent) {
    for (const sample of entry.specializations) {
      assert.deepEqual(
        uc.rationalClassCounts(BigInt(sample.fieldSize)),
        entry.geometricClasses.map(
          (_, c) => entry.rationalClasses.filter(([support]) => support === c).length,
        ),
      );
    }
  }
  for (const key of [
    'localSystems',
    'relativeRank',
    'relativeCartan',
    'relativeFrobenius',
    'levi',
    'centralCharacter',
  ] as const) {
    assert.deepEqual(
      uc.springerSeries.map((s) => s[key]),
      entry.springerSeries.map((s) => {
        if (key === 'localSystems' && entry.componentDescent) {
          return s.localSystems.map(([c, chi]) => [
            c,
            requiredFixture(entry.componentDescent).classes[c].effectiveCharacterLifts[chi],
          ]);
        }
        return s[key];
      }),
      key,
    );
  }
  assert.deepEqual(
    uc.springerSeries.map((s) => s.harishChandraSeries),
    entry.springerSeries.map((s) => s.hc - 1),
  );
  let method: FixtureAPI['greenTable'] | FixtureAPI['unipotentValues'] = api.greenTable;
  if (kind === 'unipotent') {
    method = api.unipotentValues;
  }
  const table = method(uc);
  assert.deepEqual(table.rowNames, entry[`${kind}RowNames` as const]);
  assert.deepEqual(table.columnNames, entry.columnNames);
  assert.deepEqual(table.classes, entry.rationalClasses);
  assert.equal(table.rowBipartitions, undefined);
  assert.equal(table.rowSymbols, undefined);
  assert.deepEqual(
    table.columnPartitions,
    entry.rationalClasses.map(([c]) => entry.geometricClasses[c].partition),
  );
  let polynomials = 0,
    coefficients = 0,
    numericEntries = 0;
  const compare = (actual: HalfPolynomialInput, expected: CanonicalTerm[]) => {
    assert.deepEqual(canonicalHalfPolynomial(actual), expected);
    polynomials++;
    coefficients += expected.length;
  };
  assert.equal(table.scalar.length, entry[kind].length);
  for (let i = 0; i < table.scalar.length; i++) {
    assert.equal(table.scalar[i].length, entry[kind][i].length);
    table.scalar[i].forEach((p, j) => compare(p, entry[kind][i][j]));
  }
  table.cardClass.forEach((p, j) => compare(p, entry.classSizes[j]));
  const local = localColumns(api, table, entry);
  let expectedLocal = entry.localGreen;
  if (kind === 'unipotent') {
    expectedLocal = entry.localUnipotent;
  }
  assert.deepEqual(local, expectedLocal);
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
