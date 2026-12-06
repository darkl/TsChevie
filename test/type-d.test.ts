import {requiredFixture} from './fixtures/FixtureIO.ts';
import { readFixture } from './fixtures/FixtureIO.ts';
// Type D conventions follow MIT Chevie.jl weyld.jl and Symbols.jl.
// (C) Jean Michel, Frank Luebeck, Goetz Pfeiffer 1994-2001.
import { expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { typeDSpringerData } from '../src/unipotent/type-d/TypeDSpringer.js';
import { rootdatum, greenTable, unipotentValues, torus, ClassicalSymbol } from '../src/index.js';
import {
  evenSignedCharacterData,
  evenSignedParameters,
} from '../src/unipotent/type-d/EvenSignedCharacters.js';
import {
  typeDSymbols,
  classicalFourier,
} from '../src/unipotent/classical/characters/ClassicalSymbols.js';
import { Rational } from '../src/algebra/Rational.js';

it.each([
  [4, 13, 14],
  [5, 18, 20],
  [6, 37, 42],
  [7, 55, 65],
  [8, 100, 120],
])(
  'enumerates type D rank %s parameters and exact character orthogonality',
  (rank, count, symbols) => {
    const d = evenSignedCharacterData(rank);
    expect(d.characters).toHaveLength(count);
    expect(d.classSizes.reduce((s, x) => s + x, 0n)).toBe(d.order);
    for (let i = 0; i < count; i++)
      for (let j = 0; j < count; j++)
        expect(
          d.characters[i].reduce((s, x, k) => s + x * d.characters[j][k] * d.classSizes[k], 0n),
        ).toBe(i === j ? d.order : 0n);
    const s = typeDSymbols(rank);
    expect(s).toHaveLength(symbols);
    expect(new Set(s.map(String)).size).toBe(symbols);
    expect(s.every((x) => x.rank === rank && x.defect % 4 === 0)).toBe(true);
    const f = classicalFourier(s);
    for (let i = 0; i < f.length; i++)
      for (let j = 0; j < f.length; j++)
        expect(
          f[i]
            .reduce((v, x, k) => (x.numerator === 0n ? v : v.add(x.mul(f[j][k]))), new Rational(0))
            .equals(i === j ? 1 : 0),
        ).toBe(true);
  },
  30000,
);
it('keeps both degenerate symbols distinct after beta-set normalization', () => {
  const a = new ClassicalSymbol(
      [
        [0, 2],
        [0, 2],
      ],
      0,
    ),
    b = new ClassicalSymbol([[1], [1]], 1);
  expect(a.rows).toEqual(b.rows);
  expect(a.equals(b)).toBe(false);
  expect(a.equals(new ClassicalSymbol([[1], [1]], 0))).toBe(true);
  expect(a.degeneracy).toBe(0);
  expect(b.degeneracy).toBe(1);
  expect(() => new ClassicalSymbol([[1], [2]], 0)).toThrow(/equal/);
  expect(() => evenSignedParameters(-1)).toThrow(/rank/i);
});
it('keeps D4 very-even class labels and split torus labels distinct', () => {
  const G = rootdatum('pso', 8),
    g = greenTable(G, 3),
    u = unipotentValues(G, 3);
  expect(g.scalar).toHaveLength(13);
  expect(u.scalar).toHaveLength(14);
  expect(g.columnNames).toContain('2222+');
  expect(g.columnNames).toContain('2222-');
  expect(new Set(g.rowNames).size).toBe(g.scalar.length);
  expect(g.rowDegeneracies?.filter((x) => x !== null)).toHaveLength(4);
  expect(u.rowSymbols?.filter((x) => x.degeneracy !== undefined)).toHaveLength(4);
  expect(g.cardClass.reduce((s, x) => s + x, 0n)).toBe(3n ** 24n);
  expect(greenTable(rootdatum('cso', 8), 3).scalar).toEqual(g.scalar);
  expect(greenTable(G.product(torus(1)), 3).scalar).toEqual(g.scalar);
});
it('selects characteristic-two D data and retains the distinct odd SO and Spin centers', () => {
  expect(greenTable(rootdatum('pso', 8), 4).characteristic).toBe(2);
  const so = greenTable(rootdatum('so', 8), 3);
  expect(so.columnNames).toHaveLength(18);
  expect(so.scalar).toHaveLength(18);
  const spin = greenTable(rootdatum('spin', 8), 3);
  const regular = spin.uc.classes.findIndex((c) => c.dimBu === 0);
  expect(spin.scalar).toHaveLength(28);
  expect(spin.uc.classes[regular].componentGroupInvariantFactors).toEqual([2, 2]);
  expect(spin.classes.filter(([c]) => c === regular)).toHaveLength(4);
});

const fixture = readFixture('classical-d.json', new URL('./fixtures/oracles/classical-d.json', import.meta.url));
it.each([4, 5, 6, 7, 8])('matches the full checked Springer correspondence in rank %s', (rank) => {
  const e = requiredFixture(fixture.cases.find(
    (c: { family: string; dimension: number; fieldSize: string }) =>
      c.family === 'pso' && c.dimension === 2 * rank && c.fieldSize === 'symbolic',
  ));
  expect(typeDSpringerData(rank).series).toEqual(e.springerSeries);
});
it('checks independent D8 identities and its nonprincipal Springer row', () => {
  const G = rootdatum('pso', 16),
    g = greenTable(G, 3),
    u = unipotentValues(G, 3);
  const identity = g.classes.findIndex(([c]) => g.uc.classes[c].partition.every((x) => x === 1));
  expect(g.scalar).toHaveLength(101);
  expect(u.scalar).toHaveLength(120);
  expect(g.rowNames.at(-1)).toBe('B0:|');
  expect(g.cardClass.every((x) => x > 0n)).toBe(true);
  expect(g.cardClass.reduce((s, x) => s + x, 0n)).toBe(3n ** 112n);
  expect(u.scalar.some((row) => row.every((x) => x === 1n))).toBe(true);
  expect(u.scalar.some((row) => row.every((x, j) => x === (j === identity ? 3n ** 56n : 0n)))).toBe(
    true,
  );
  let flags = (3n ** 8n - 1n) / 2n;
  for (let i = 1; i < 8; i++) flags *= (3n ** BigInt(2 * i) - 1n) / 2n;
  expect(g.scalar[0][identity]).toBe(flags);
}, 120000);
