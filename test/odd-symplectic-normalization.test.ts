import { expect, it } from 'vitest';
import * as a from '../src/index.js';
import { involutionBlock } from '../src/unipotent/class-functions/irreducible/SymplecticInvolution.js';
import { localizedExchangedAlmost } from '../src/unipotent/class-functions/irreducible/odd-symplectic/ExchangedTraces.js';
import { localizedInvolutionAlmost } from '../src/unipotent/class-functions/irreducible/odd-symplectic/LocalTraces.js';
import { classicalFourier } from '../src/unipotent/classical/characters/ClassicalSymbols.js';
import { canonicalPolynomial } from './fixtures/canonical.ts';
import { readFixture, requiredFixture } from './fixtures/FixtureIO.ts';
import type { OracleFixtureMap } from './fixtures/OracleFixtureTypes.ts';

type ICCSpCase = OracleFixtureMap['icc-bc.json']['cases'][number];
type ICCSpSeries = ICCSpCase['series'][number];
type ExactTerms = ICCSpSeries['scalar'][number][number];

const fixture = readFixture(
  'icc-bc.json',
  new URL('./fixtures/oracles/icc-bc.json', import.meta.url),
);

function oracle(rank: number, relativeRank: number) {
  const data = requiredFixture(
    fixture.cases.find((c) => c.family === 'sp' && c.rootRank === rank && c.characteristic === 0),
  );
  const series = requiredFixture(data.series.find((s) => s.relativeRank === relativeRank));
  return { data, series };
}

function rationalLabel(rank: number, partition: readonly number[], component: number): string {
  const uc = a.unipotentClasses(a.rootdatum('sp', 2 * rank), 0);
  const geometric = uc.classes.findIndex((c) => c.partition.join(',') === partition.join(','));
  expect(geometric).toBeGreaterThanOrEqual(0);
  const column = uc.rationalClasses.findIndex(
    ([support, representative]) => support === geometric && representative === component,
  );
  expect(column).toBeGreaterThanOrEqual(0);
  return uc.rationalClassNames[column];
}

// Independent elementary-2 character table in the committed oracle's
// sign-first/trivial-last order. BigInt masks avoid any 32-bit indexing assumption.
function componentValue(order: number, character: number, representative: number): bigint {
  let bits = (BigInt(order - 1) ^ BigInt(character)) & BigInt(representative);
  let value = 1n;
  while (bits !== 0n) {
    value = -value;
    bits &= bits - 1n;
  }
  return value;
}

function storedPolynomial(terms: ExactTerms): a.LaurentPolynomial {
  let result = a.LaurentPolynomial.of(0);
  for (const [exponent, rational, nonrational] of terms) {
    expect(nonrational).toBe('0');
    expect(rational).toMatch(/^-?\d+$/);
    result = result.add(new a.LaurentPolynomial([BigInt(rational)], exponent));
  }
  return result;
}

/**
 * Recover the normalized local trace from stored Julia P coefficients:
 * X[x,y]=q^dimBu[x] P[y,x], Z=q^((t_h-e_h)/2) X.
 * These expectations never call TsChevie's Green, ICC or local-trace solver.
 */
function oracleTrace(
  rank: number,
  h: number,
  partition: readonly number[],
  component: number,
  character: string,
): a.LaurentPolynomial {
  const t = (h * (h + 1)) / 2;
  const e = (h * (h + 1) * (2 * h + 1)) / 6;
  const { data, series } = oracle(rank, rank - t);
  const x = series.columnNames.indexOf(character);
  expect(x).toBeGreaterThanOrEqual(0);
  let result = a.LaurentPolynomial.of(0);
  for (const [y, [support, chi]] of series.localSystems.entries()) {
    const c = data.geometricClasses[support];
    if (c.partition.join(',') === partition.join(',')) {
      const value = componentValue(c.componentGroupOrder, chi, component);
      result = result.add(storedPolynomial(series.scalar[y][x]).mul(value));
    }
  }
  return result.shift(series.dimBu[x] + (t - e) / 2);
}

function involution(
  leftRank: number,
  leftLabel: string,
  rightRank: number,
  rightLabel: string,
): a.SymplecticSemisimpleCycleParameter {
  return {
    kind: 'symplectic',
    stratum: 'semisimple-cycles',
    cycles: [],
    selfDualBlocks: [
      {
        rank: leftRank,
        element: a.symbolicConstant(1),
        unipotentClass: { characteristic: 0, label: leftLabel },
      },
      {
        rank: rightRank,
        element: a.symbolicConstant(-1),
        unipotentClass: { characteristic: 0, label: rightLabel },
      },
    ],
  };
}

function symbolIndex(value: a.SymbolicSymplecticJordanValues, symbol: a.ClassicalSymbol) {
  const index = value.characters.findIndex(
    (c) => c.parameter.kind === 'symbol' && c.parameter.symbol.equals(symbol),
  );
  expect(index).toBeGreaterThanOrEqual(0);
  return index;
}

/** Recompose an almost value from the public numeric ordinary rows, exactly. */
function specializedAlmost(
  values: a.SymbolicSymplecticJordanValues,
  symbol: a.ClassicalSymbol,
  fieldSize: number,
): a.Rational {
  const symbols = values.characters.map((character): a.ClassicalSymbol => {
    if (character.parameter.kind !== 'symbol') {
      throw new Error('A higher-defect check requires symbol records');
    }
    return character.parameter.symbol;
  });
  const coefficients = classicalFourier(symbols)[symbolIndex(values, symbol)];
  const ordinary = values.specialize({ fieldSize, eigenvalues: {} }).scalar;
  return coefficients.reduce(
    (sum, coefficient, i) => sum.add(coefficient.mul(ordinary[i])),
    new a.Rational(0),
  );
}

it('normalizes the defect-five cuspidal seed from the stored Sp6 ICC block', () => {
  const symbol = a.ClassicalSymbol.fromBipartition([[], []], 5);
  expect(symbol.rank).toBe(6);
  const { series } = oracle(3, 0);
  expect(series.dimBu).toEqual([1]);
  expect(series.rowNames).toEqual(['42^(11,2)']);
  expect(series.scalar).toEqual([[[[0, '1', '0']]]]);
  for (let left = 0; left < 4; left++) {
    for (let right = 0; right < 4; right++) {
      const values = a.unipotentCharacterValues(
        a.rootdatum('sp', 12),
        involution(3, rationalLabel(3, [4, 2], left), 3, rationalLabel(3, [4, 2], right)),
      );
      const expected = oracleTrace(3, 2, [4, 2], left, 'Id')
        .mul(oracleTrace(3, 2, [4, 2], right, 'Id'))
        .shift(5);
      expect(canonicalPolynomial(values.almost[symbolIndex(values, symbol)])).toEqual(
        canonicalPolynomial(expected),
      );
      expect(values.conditions).toEqual([{ kind: 'characteristic-not', prime: 2 }]);
      expect(String(specializedAlmost(values, symbol, 3))).toBe(String(expected.evaluate(3)));
    }
  }
}, 60000);

it('keeps the cusp stalk normalization and rational indices over coprime odd extensions', () => {
  // Geck Prop. 3.4 uses the iterated Frobenius structure. Degrees 3 and 5
  // both enter the large-field range and are coprime; the proof also needs
  // the same component labels and preferred extension, not just substitution.
  const symbol = a.ClassicalSymbol.fromBipartition([[], []], 5);
  const uc = a.unipotentClasses(a.rootdatum('sp', 6), 0);
  const label = rationalLabel(3, [4, 2], 0);
  const values = a.unipotentCharacterValues(a.rootdatum('sp', 12), involution(3, label, 3, label));
  expect(canonicalPolynomial(values.almost[symbolIndex(values, symbol)])).toEqual([[5, '1', '0']]);
  const classes = uc.rationalClassesAt(3);
  const names = uc.rationalClassNamesAt(3);
  for (const degree of [1, 3, 5]) {
    const fieldSize = 3 ** degree;
    expect(uc.rationalClassesAt(fieldSize)).toEqual(classes);
    expect(uc.rationalClassNamesAt(fieldSize)).toEqual(names);
    expect(String(specializedAlmost(values, symbol, fieldSize))).toBe(
      String(3n ** BigInt(5 * degree)),
    );
  }
});

it('pins both defect-five induced rows, including the off-diagonal q-squared coefficient', () => {
  const { series } = oracle(4, 1);
  expect(series.columnNames).toEqual(['11', '2']);
  expect(series.dimBu).toEqual([4, 1]);
  expect(series.scalar[0][1]).toEqual([[2, '1', '0']]);
  const rows = [
    { pair: [[1], []] as const, character: '2' },
    { pair: [[], [1]] as const, character: '11' },
  ];
  for (const partition of [
    [4, 2, 1, 1],
    [6, 2],
  ]) {
    for (const component of [0, 2]) {
      const values = a.unipotentCharacterValues(
        a.rootdatum('sp', 14),
        involution(4, rationalLabel(4, partition, component), 3, rationalLabel(3, [4, 2], 1)),
      );
      for (const { pair, character } of rows) {
        const symbol = a.ClassicalSymbol.fromBipartition(pair, 5);
        const expected = oracleTrace(4, 2, partition, component, character)
          .mul(oracleTrace(3, 2, [4, 2], 1, 'Id'))
          .shift(5);
        expect(canonicalPolynomial(values.almost[symbolIndex(values, symbol)])).toEqual(
          canonicalPolynomial(expected),
        );
        expect(String(specializedAlmost(values, symbol, 3))).toBe(String(expected.evaluate(3)));
      }
    }
  }
}, 60000);

// A return cycle doubles in length. At defect five the two B1 rows
// lift by p2 = s2 - s11 in their own alphabets and vanish on (1).(1).
it('uses a single stored Sp8 ICC trace over q squared on induced exchanged factors', () => {
  for (const partition of [
    [4, 2, 1, 1],
    [6, 2],
  ]) {
    for (const component of [0, 2]) {
      const choice = involutionBlock({
        rank: 4,
        unipotentLabel: rationalLabel(4, partition, component),
      });
      for (const [pair, name, sign] of [
        [[[2], []], '2', 1],
        [[[1, 1], []], '2', -1],
        [[[1], [1]], '2', 0],
        [[[], [2]], '11', 1],
        [[[], [1, 1]], '11', -1],
      ] as const) {
        const symbol = a.ClassicalSymbol.fromBipartition(pair, 5);
        const local = oracleTrace(4, 2, partition, component, name);
        const expected = local.coefficients.reduce(
          (sum, c, i) => sum.add(a.q.pow(5 + 2 * (i + local.valuation)).mul(c * BigInt(sign))),
          a.q.mul(0),
        );
        expect(canonicalPolynomial(localizedExchangedAlmost(symbol, 4, choice))).toEqual(
          canonicalPolynomial(expected),
        );
      }
    }
  }
});

it('normalizes the defect-seven seed using the stored Sp12 ICC block without a rank-12 sweep', () => {
  const symbol = a.ClassicalSymbol.fromBipartition([[], []], 7);
  const { series } = oracle(6, 0);
  expect(symbol.rank).toBe(12);
  expect(series.dimBu).toEqual([4]);
  expect(series.rowNames).toEqual(['642^(11,2,11)']);
  expect(series.scalar).toEqual([[[[0, '1', '0']]]]);
  for (let component = 0; component < 8; component++) {
    const left = involutionBlock({
      rank: 6,
      unipotentLabel: rationalLabel(6, [6, 4, 2], component),
    });
    const right = involutionBlock({
      rank: 6,
      unipotentLabel: rationalLabel(6, [6, 4, 2], 0),
    });
    const expected = oracleTrace(6, 3, [6, 4, 2], component, 'Id')
      .mul(oracleTrace(6, 3, [6, 4, 2], 0, 'Id'))
      .shift(14);
    expect(canonicalPolynomial(localizedInvolutionAlmost(symbol, left, right))).toEqual(
      canonicalPolynomial(expected),
    );
    const returned = oracleTrace(6, 3, [6, 4, 2], component, 'Id').shift(14);
    expect(canonicalPolynomial(localizedExchangedAlmost(symbol, 6, left))).toEqual(
      canonicalPolynomial(returned),
    );
  }
}, 60000);

it('vanishes outside the higher-defect local support and below its seed rank', () => {
  const symbol = a.ClassicalSymbol.fromBipartition([[], []], 5);
  const seed = involutionBlock({ rank: 3, unipotentLabel: rationalLabel(3, [4, 2], 0) });
  const regular = involutionBlock({ rank: 3, unipotentLabel: rationalLabel(3, [6], 0) });
  const small = involutionBlock({ rank: 2, unipotentLabel: rationalLabel(2, [4], 0) });
  expect(localizedInvolutionAlmost(symbol, seed, regular).isZero).toBe(true);
  expect(localizedInvolutionAlmost(symbol, small, seed).isZero).toBe(true);
});
