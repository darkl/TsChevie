import { expect, it } from 'vitest';
import * as a from '../src/index.js';
import oracle from './fixtures/oracles/even-symplectic-ordinary.json' with { type: 'json' };

function cyclotomic(coefficients: readonly number[], conductor: number): a.CyclotomicNumber {
  return coefficients.reduce(
    (sum, coefficient, power) =>
      sum.add(a.CyclotomicNumber.rootOfUnity(conductor, power).mul(coefficient)),
    a.CyclotomicNumber.of(0),
  );
}
function point(rank: number, label: string, mixed: boolean): a.SymplecticSemisimpleCycleParameter {
  const cycles: a.SymplecticSemisimpleCycleParameter['cycles'][number][] = [];
  if (mixed) {
    cycles.push({
      length: 1,
      sign: -1,
      multiplicity: 1,
      element: a.symbolicElement('a', { fieldDegree: 2, norm: a.symbolicConstant(1) }),
    });
  }
  return {
    kind: 'symplectic',
    stratum: 'semisimple-cycles',
    cycles,
    selfDualBlocks: [
      { rank, element: a.symbolicConstant(1), unipotentClass: { label, characteristic: 2 } },
    ],
  };
}
it('matches all twelve unipotent and six nonunipotent rows on the Sp6(2) mixed section', () => {
  const group = a.rootdatum('sp', 6);
  const characters: readonly a.SymplecticJordanCharacter[] = [
    ...Array.from({ length: 12 }, (_, characterIndex) => ({
      residual: { rank: 3, characterIndex },
      factors: [],
    })),
    ...Array.from({ length: 6 }, (_, characterIndex) => ({
      residual: { rank: 2, characterIndex },
      factors: [{ degree: 1, sign: -1 as const, partition: [1], character: 'eta' }],
    })),
  ];
  const points = [
    ...['111111', '21111', '(22)11', '2211', '222'].map((label) => point(3, label, false)),
    ...['1111', '22', '(22)', '211', '4(11)', '4(2)'].map((label) => point(2, label, true)),
  ];
  const table = oracle.tables[1];
  const columns = [0, 1, 2, 3, 4, 5, 6, 8, 7, 9, 10];
  expect(columns.slice(5).map((i) => table.cube[i])).toEqual([1, 4, 3, 2, 10, 11]);
  const used = new Set<number>();
  for (const character of characters) {
    const actual = points.map(
      (parameter) =>
        a.symplecticCharacterExpression(group, character, parameter).specialize({
          fieldSize: 2,
          eigenvalues: { a: new a.Rational(1, 3) },
          character: character.factors.map(() => 1),
        }).value,
    );
    const matches = table.values
      .map((row, index) => ({
        index,
        values: columns.map((c) => cyclotomic(row[c], table.conductor)),
      }))
      .filter((row) => actual.slice(0, 5).every((value, i) => value.equals(row.values[i])));
    // Degrees and four involutions identify one ordinary row, before any mixed comparison.
    expect(matches).toHaveLength(1);
    used.add(matches[0].index);
    expect(actual.every((value, i) => value.equals(matches[0].values[i]))).toBe(true);
  }
  expect(used.size).toBe(18);
});
it('checks the Sp4(4) quadratic phases against GAP3 with one shared class alignment', () => {
  const table = oracle.tables[2],
    group = a.rootdatum('sp', 4);
  const columns = [0, 1, 5, 6]; // GAP classes 9,10,16,17.
  expect(columns.map((i) => table.centralizers[i])).toEqual([300, 300, 20, 20]);
  expect(columns.map((i) => table.fifth[i])).toEqual([1, 1, 2, 2]);
  expect(table.cube[0]).toBe(table.columns[1]);
  expect(table.cube[5]).toBe(table.columns[6]);
  for (const residual of [0, 1]) {
    const character: a.SymplecticJordanCharacter = {
      residual: { rank: 1, characterIndex: residual },
      factors: [{ degree: 1, sign: -1, partition: [1], character: 'eta' }],
    };
    const degrees = [204, 51];
    const expected = table.values
      .filter((_, i) => table.degrees[i] === degrees[residual])
      .map((row) => columns.map((c) => cyclotomic(row[c], 5)));
    for (const exponent of [1, 2]) {
      const actual = [
        ['11', 2],
        ['11', 1],
        ['2', 2],
        ['2', 1],
      ].map(
        ([label, power]) =>
          a
            .symplecticCharacterExpression(group, character, point(1, String(label), true))
            .specialize({
              fieldSize: 4,
              eigenvalues: { a: new a.Rational(Number(power), 5) },
              character: [exponent],
            }).value,
      );
      expect(expected.filter((row) => actual.every((v, i) => v.equals(row[i])))).toHaveLength(1);
    }
  }
});
