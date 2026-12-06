import { expect, it } from 'vitest';
import { Rational } from '../src/index.js';
import { twistedDCharacterData } from '../src/unipotent/type-d/TwistedDCharacters.js';
import { twistedDSymbols } from '../src/unipotent/type-d/TwistedDSymbols.js';
import { typeDFamilyData } from '../src/unipotent/type-d/TypeDData.js';
import { typeDSpringerData } from '../src/unipotent/type-d/TypeDSpringer.js';
import { evaluateTrace, shiftAtTwo, traceFormula } from './fixtures/affine-traces.ts';
import { readFixture, requiredFixture } from './fixtures/FixtureIO.ts';
import { forkRevision, forkUrl } from './fixtures/verify.ts';

type Polynomial = [number, string, string][];

function constant(value: number): Polynomial {
  return [[0, String(value), '0']];
}

function projected() {
  return {
    // Hecke rows 0,1 correspond to actual characters 2,0. Character 1 is cuspidal.
    harishChandraCharacterNumbers: [2, 0],
    heckeCharacters: [[constant(2)], [constant(5)]],
    uniformUnipotent: [[constant(3)], [constant(1000)], [constant(7)]],
    freeCoefficients: [
      ['11', '13'],
      ['10000', '20000'],
      ['17', '19'],
    ],
    nonuniform: [[[[2, '1', '0']] as Polynomial], [constant(3)]],
  };
}

it('projects exact Hecke traces onto the listed actual-character rows in their declared order', () => {
  const entry = projected();
  const formula = traceFormula(entry, 0, 0, new Map());
  expect(formula).toEqual({
    base: constant(29),
    coefficients: [[[2, '89', '0']], constant(309)],
  });
  expect(evaluateTrace(formula, [1, -1])).toEqual([
    [0, '-280', '0'],
    [2, '89', '0'],
  ]);
});

it('keeps the omitted cuspidal row available without giving it a Hecke coefficient', () => {
  const entry = projected();
  const expected = traceFormula(entry, 0, 0, new Map());
  entry.uniformUnipotent[1] = [constant(-12345)];
  entry.freeCoefficients[1] = ['-500', '700'];
  expect(traceFormula(entry, 0, 0, new Map())).toEqual(expected);
  expect(entry.uniformUnipotent).toHaveLength(3);
  expect(entry.freeCoefficients[1]).toEqual(['-500', '700']);
});

it('rejects repeated or out-of-range principal-row indices instead of changing trace weights', () => {
  for (const indices of [[0, 0], [0, 3], [0]] as const) {
    const entry = projected();
    entry.harishChandraCharacterNumbers = [...indices];
    expect(() => traceFormula(entry, 0, 0, new Map())).toThrow(/principal row projection/);
  }
});

it('verifies that the exact rank-nine Fourier projection retains all thirty-six directions', () => {
  const fixture = readFixture(
    'twisted-d-values.json',
    new URL('./fixtures/oracles/twisted-d-values.json', import.meta.url),
  );
  const basis = requiredFixture(
    fixture.symbolCases.find((entry: { rank: number }) => entry.rank === 9),
  );
  const actual = twistedDSymbols(9);
  expect(actual.symbols.map((symbol) => symbol.toJSON())).toEqual(basis.symbols);
  const columns: number[] = basis.almostSeries[1];
  expect(columns).toHaveLength(36);
  const omitted = 185;
  expect(basis.symbols[omitted]).toEqual([[0, 1, 2, 3, 4, 5], []]);
  expect(actual.symbols.filter((symbol) => symbol.defect === 2)).toHaveLength(185);
  expect(columns.map((column) => actual.fourier[column][omitted].toString())).toEqual(
    columns.map((column) => basis.fourier[column][omitted]),
  );

  for (let i = 0; i < columns.length; i++) {
    for (let j = 0; j <= i; j++) {
      let inner = new Rational(0);
      for (let row = 0; row < actual.symbols.length; row++) {
        inner = inner.add(actual.fourier[columns[i]][row].mul(actual.fourier[columns[j]][row]));
      }
      let expected = '0';
      if (i === j) {
        expected = '1';
      }
      expect(inner.toString()).toBe(expected);
    }
  }

  const vector = columns.map((column) => actual.fourier[column][omitted]);
  const nonzero = vector.filter((value) => !value.equals(0));
  expect(nonzero).toHaveLength(6);
  expect(
    nonzero.every((value) => value.equals(new Rational(1, 4)) || value.equals(new Rational(-1, 4))),
  ).toBe(true);
  const norm = vector.reduce((sum, value) => sum.add(value.mul(value)), new Rational(0));
  expect(norm.toString()).toBe('3/8');
  // Removing one row changes the Gram matrix from I to I-v^t*v.
  // Its exceptional eigenvalue is 1-|v|^2=5/8; no direction is lost.
  expect(new Rational(1).sub(norm).toString()).toBe('5/8');
});

it('supplies actual-by-almost reconstruction coefficients for the nonsymmetric rank-nine basis', () => {
  const fixture = readFixture(
    'twisted-d-values.json',
    new URL('./fixtures/oracles/twisted-d-values.json', import.meta.url),
  );
  const basis = requiredFixture(
    fixture.symbolCases.find((entry: { rank: number }) => entry.rank === 9),
  );
  const springer = typeDSpringerData(9, 2, true, true);
  const data = typeDFamilyData(9, 2, springer, true);
  const expected = basis.fourier[0].map((_: string, actual: number) =>
    basis.fourier.map((row: string[]) => row[actual]),
  );
  expect(data.fourier?.map((row) => row.map(String))).toEqual(expected);
}, 60000);

it('matches the full exact reduction matrices with the extra actual Harish-Chandra series retained', () => {
  const fixture = readFixture(
    'twisted-d-reduction.json',
    new URL('./fixtures/oracles/twisted-d-reduction.json', import.meta.url),
  );
  expect(fixture.schema).toBe('chevie-twisted-d-reduction-v1');
  expect(fixture.source).toMatchObject({ revision: forkRevision, url: forkUrl, license: 'MIT' });
  expect(fixture.coefficientSchema).toBe('reduced-rational-strings');
  const entry = fixture.cases[0];
  const data = twistedDSymbols(entry.rank);
  const weyl = twistedDCharacterData(entry.rank);
  expect(data.symbols.map((symbol) => symbol.toJSON())).toEqual(entry.unipotentSymbols);
  expect(data.almostSeries).toEqual(entry.almostSeries);
  const nonuniform = data.almostSeries.slice(1).flat();
  expect(nonuniform).toEqual(entry.nonuniformIndices);
  expect(nonuniform.map((row) => data.fourier[row].map(String))).toEqual(
    entry.nonuniformDecomposition,
  );

  const ordinary = weyl.classParameters.map((_, row) =>
    data.symbols.map((_, actual) => {
      let value = new Rational(0);

      for (let character = 0; character < weyl.characters.length; character++) {
        const weight = weyl.characters[character][row];
        const coefficient = data.fourier[data.almostSeries[0][character]][actual];

        if (weight !== 0n && !coefficient.equals(0)) {
          value = value.add(coefficient.mul(weight));
        }
      }

      return value.toString();
    }),
  );
  expect(ordinary).toEqual(entry.ordinaryDecomposition);
  expect(entry.harishChandraSeries.map((series: number[]) => series.length)).toEqual([185, 1]);
  expect(entry.harishChandraCharacterNumbers).toEqual(entry.harishChandraSeries[0]);
  expect(entry.omittedRows).toEqual([185]);
  expect(entry.comparisonSearch.status).toBe('incomplete');
  expect(entry.comparisonSearch.candidatePairs).toBe(4469);
  expect(entry.comparisonSearch.steps).toEqual([]);
  expect(entry.comparisonSearch.relativeSigns).toEqual([1, ...Array<number>(35).fill(0)]);
  expect(entry.comparisonSearch.unresolved).toEqual(Array.from({ length: 35 }, (_, i) => i + 1));
}, 60000);

it('requires an explicit row projection when the actual and Hecke row counts differ', () => {
  const { heckeCharacters, uniformUnipotent, freeCoefficients, nonuniform } = projected();
  expect(() =>
    traceFormula(
      { heckeCharacters, uniformUnipotent, freeCoefficients, nonuniform },
      0,
      0,
      new Map(),
    ),
  ).toThrow(/principal row projection/);
});

it('matches exact Julia specialization and shifted coefficients beyond machine-integer range', () => {
  const fixture = readFixture(
    'twisted-d-reduction.json',
    new URL('./fixtures/oracles/twisted-d-reduction.json', import.meta.url),
  );
  expect(fixture.polynomialSchema).toBe('chevie-exact-half-laurent-v1');
  expect(fixture.fieldSizeRelation).toBe('q=v^2');
  expect(fixture.coefficientBasis).toEqual(['1', 'zeta3']);
  expect(fixture.certificateRelation).toBe('t=q-2');
  const entry = fixture.cases[0].arithmeticRegression;
  expect(entry.polynomial).toEqual([[140, '1', '0']]);
  expect(entry.atTwo).toBe((2n ** 70n).toString());
  expect(shiftAtTwo(entry.polynomial)).toEqual(entry.shiftedPolynomial);
  expect(entry.shiftedPolynomial[0]).toEqual([0, (2n ** 70n).toString(), '0']);
  expect(entry.shiftedPolynomial[70]).toEqual([140, '1', '0']);
});
