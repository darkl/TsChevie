import { expect, it } from 'vitest';
import * as a from '../src/index.js';
import odd from './fixtures/oracles/odd-symplectic-small-fields.json' with { type: 'json' };
import even from './fixtures/oracles/even-symplectic-ordinary.json' with { type: 'json' };
import { sp4EvenClasses, sp6EvenMixedClasses } from './fixtures/SymplecticJordanCases.ts';

function oddPoint(left: string, right: string): a.SymplecticSemisimpleCycleParameter {
  return {
    kind: 'symplectic',
    stratum: 'semisimple-cycles',
    cycles: [],
    selfDualBlocks: [
      {
        rank: 1,
        element: a.symbolicConstant(1),
        unipotentClass: { characteristic: 0, label: left },
      },
      {
        rank: 2,
        element: a.symbolicConstant(-1),
        unipotentClass: { characteristic: 0, label: right },
      },
    ],
  };
}

it('descends every Sp6(3) mixed section to the exact PSp6 finite-image quotient', () => {
  const quotient = odd.quotient;
  expect(quotient.table).toBe('S6(3)');
  expect(quotient.group).toBe('PSp6(3)');
  expect(quotient.columns).toHaveLength(21);
  expect(quotient.rows).toHaveLength(12);
  for (const [row, values] of odd.values.entries()) {
    for (const [column, value] of values.entries()) {
      const target = quotient.columns.indexOf(quotient.coverFusion[column]);
      expect(target).toBeGreaterThanOrEqual(0);
      expect(quotient.values[row][target]).toBe(value);
      expect(quotient.centralizers[target] * 2).toBe(odd.centralizers[column]);
    }
  }
  const left = a.unipotentClasses(a.rootdatum('sp', 2), 0).rationalClassNames;
  const right = a.unipotentClasses(a.rootdatum('sp', 4), 0).rationalClassNames;
  const group = a.rootdatum('psp', 6);
  const actual = left.flatMap((x) =>
    right.map((y) => {
      const value = a.unipotentCharacterValues(group, oddPoint(x, y));
      const scalar = value.specialize({ fieldSize: 3, eigenvalues: {} }).scalar;
      const vector = Array<string>(12);
      for (const [i, character] of value.characters.entries()) {
        const row = odd.degrees.indexOf(Number(character.degree.evaluate(3).toBigInt()));
        expect(row).toBeGreaterThanOrEqual(0);
        vector[row] = String(scalar[i]);
      }
      expect(value.group).toBe(group);
      return vector.join('|');
    }),
  );
  const expected = quotient.columns.map((_, column) =>
    quotient.values.map((row) => String(row[column])).join('|'),
  );
  expect(actual.sort()).toEqual(expected.sort());
});

type EvenTable = (typeof even.tables)[number];

function cyclotomic(coefficients: readonly number[], conductor: number): a.CyclotomicNumber {
  return coefficients.reduce(
    (sum, coefficient, power) =>
      sum.add(a.CyclotomicNumber.rootOfUnity(conductor, power).mul(coefficient)),
    a.CyclotomicNumber.of(0),
  );
}
function characterKey(character: a.UnipotentCharacter): string {
  if (character.parameter.kind !== 'symbol') {
    throw new Error('The rank-two and rank-three controls require symbol records');
  }
  return JSON.stringify(character.parameter.symbol.rows);
}

/** Calibrate solely on known unipotent inputs before testing any mixed value. */
function referenceRows(
  rank: number,
  points: readonly a.SymplecticSemisimpleCycleParameter[],
  count: number,
  table: EvenTable,
  columns: readonly number[],
): readonly number[] {
  const input = a.unipotentValues(a.unipotentClasses(a.rootdatum('sp', 2 * rank), 2));
  const selected = points.slice(0, count).map((point) => {
    const label = point.selfDualBlocks?.[0].unipotentClass?.label;
    if (label === undefined) {
      throw new Error('Calibration requires a named unipotent input');
    }
    const column = input.columnNames.indexOf(label);
    expect(column).toBeGreaterThanOrEqual(0);
    return column;
  });
  return input.scalar.map((row) => {
    const known = selected.map((column) => row[column].evaluate(2).toBigInt());
    const matches = table.values.flatMap((candidate, i) =>
      known.every((value, j) => cyclotomic(candidate[columns[j]], table.conductor).equals(value))
        ? [i]
        : [],
    );
    expect(matches).toHaveLength(1);
    return matches[0];
  });
}

for (const family of ['sp', 'psp', 'csp'] as const) {
  for (const rank of [2, 3]) {
    it(
      family +
        ' in p=2 preserves calibrated rational classes and every unipotent row, rank ' +
        rank,
      () => {
        let points = sp4EvenClasses();
        let table = even.tables[0];
        let count = 6;
        let columns: readonly number[] = [0, 1, 6, 7, 4, 8, 3, 10, 2, 9, 5];
        if (rank === 3) {
          points = sp6EvenMixedClasses();
          table = even.tables[1];
          count = 5;
          columns = [0, 1, 2, 3, 4, 5, 6, 8, 7, 9, 10];
        }
        const rows = referenceRows(rank, points, count, table, columns);
        const source = a.unipotentCharacters(a.rootdatum('sp', 2 * rank)).characters;
        const group = a.rootdatum(family, 2 * rank);
        for (const [column, point] of points.entries()) {
          const values = a.unipotentCharacterValues(group, point, { characteristic: 2 });
          const actual = values.specialize({
            fieldSize: 2,
            eigenvalues: { a: new a.Rational(1, 3), b: new a.Rational(1, 5) },
          });
          expect(values.group).toBe(group);
          expect(values.characteristic).toBe(2);
          expect(values.characters).toEqual(a.unipotentCharacters(group).characters);
          for (const [i, character] of values.characters.entries()) {
            const index = source.findIndex(
              (record) => characterKey(record) === characterKey(character),
            );
            expect(index).toBeGreaterThanOrEqual(0);
            const expected = cyclotomic(
              table.values[rows[index]][columns[column]],
              table.conductor,
            );
            expect(expected.equals(actual.scalar[i])).toBe(true);
          }
        }
      },
    );
  }
}
