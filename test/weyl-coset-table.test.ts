import { expect, it } from 'vitest';
import { Coxeter, longestperm } from '../src/coxeter/Coxeter.js';
import { spets } from '../src/rootdata/RootDatumCoset.js';
import { Rational } from '../src/algebra/Rational.js';
import { weylCosetTable } from '../src/hecke/weyl/index.js';
import { twistedDCharacterData } from '../src/unipotent/type-d/TwistedDCharacters.js';
import { trialityCharacterData } from '../src/unipotent/type-d/triality/TrialityCharacters.js';

it('keeps the native 2A2 class words and simultaneous partition labels', async () => {
  const W = new Coxeter('A', 2),
    T = await weylCosetTable(spets(W.datum, [1, 0]));
  expect(T.size).toBe(3n);
  expect([...T.columns()].map((c) => c.word)).toEqual([[0, 1, 0], [], [1]]);
  expect([...T.columns()].map((c) => c.label)).toEqual(['111', '21', '3']);
  expect([...T.columns()].map((c) => c.order)).toEqual([2n, 2n, 6n]);
  expect([...T.rows()].map((r) => r.ordinaryIndex)).toEqual([0n, 1n, 2n]);
  expect([...T.rows()].map((r) => [...T.columns()].map((c) => T.value(r.index, c.index)))).toEqual([
    [-1n, 1n, -1n],
    [-2n, 0n, 1n],
    [1n, 1n, 1n],
  ]);
});

it.each([4, 5, 6])('matches both native 2D%i axes and every preferred value', async (n) => {
  const W = new Coxeter('D', n),
    T = await weylCosetTable(spets(W.datum, [1, 0, ...W.rank.slice(2)]));
  const expected = twistedDCharacterData(n);
  expect(T.size).toBe(BigInt(expected.characterParameters.length));
  for (const [i, p] of expected.characterParameters.entries()) {
    expect(T.row(i).parameter).toEqual({ family: '2D', bipartition: p });
    for (let j = 0; j < expected.classParameters.length; j++) {
      expect(T.value(i, j)).toBe(expected.characters[i][j]);
    }
  }
  for (const [j, p] of expected.classParameters.entries()) {
    expect(T.column(j).parameter).toEqual({ family: '2D', bipartition: p });
  }
});

it('matches native triality row restrictions, words and all ordered values', async () => {
  const T = await weylCosetTable(spets(new Coxeter('D', 4).datum, [1, 3, 2, 0]));
  expect([...T.rows()].map((r) => r.ordinaryIndex)).toEqual([12n, 3n, 9n, 4n, 10n, 2n, 5n]);
  expect([...T.columns()].map((c) => c.word)).toEqual([
    [0],
    [],
    [0, 1, 2, 0, 1, 2],
    [2],
    [0, 2],
    [0, 1, 2, 0, 1, 3, 2, 1],
    [0, 1, 2, 1],
  ]);
  expect([...T.columns()].map((c) => c.classSize)).toEqual([48n, 16n, 16n, 48n, 48n, 8n, 8n]);
  expect([...T.rows()].map((r) => [...T.columns()].map((c) => T.value(r.index, c.index)))).toEqual(
    trialityCharacterData().characters,
  );
});

it.each([
  ['A', 3, [2, 1, 0]],
  ['D', 4, [3, 1, 2, 0]],
  ['D', 4, [1, 3, 2, 0]],
  ['D', 4, [3, 0, 2, 1]],
  ['E', 6, undefined],
] as const)(
  'checks native class mass, round trips and orthogonality in %s%i',
  async (type, n, action) => {
    const W = new Coxeter(type, n),
      diagram =
        action ??
        longestperm(W)
          .slice(0, n)
          .map((r) => r - W.N);
    const T = await weylCosetTable(spets(W.datum, diagram));
    expect([...T.columns()].reduce((sum, c) => sum + c.classSize, 0n)).toBe(T.groupOrder);
    for (const row of T.rows()) {
      expect(T.rowIndex(row.parameter)).toBe(row.index);
    }
    for (const c of T.columns()) {
      expect(T.classOf(c.word)).toBe(c.index);
      expect(T.classIndex(c.parameter)).toBe(c.index);
      expect(c.classSize * c.centralizer).toBe(T.groupOrder);
      for (const s of W.rank) {
        const conjugate = [s, ...c.word, T.characters.diagram.indexOf(s)];
        expect(T.classOf(conjugate)).toBe(c.index);
      }
    }
    for (let i = 0n; i < T.size; i++) {
      for (let j = 0n; j <= i; j++) {
        const sum = [...T.columns()].reduce(
          (s, c) => s.add(new Rational(T.value(i, c.index) * T.value(j, c.index), c.centralizer)),
          Rational.of(0),
        );
        expect(sum.equals(Number(i === j))).toBe(true);
      }
    }
  },
);
