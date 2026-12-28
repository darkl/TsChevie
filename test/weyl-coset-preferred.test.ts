import { expect, it } from 'vitest';
import { Coxeter, longestperm } from '../src/coxeter/Coxeter.js';
import { multiply } from '../src/algebra/Matrix.js';
import { spets } from '../src/rootdata/RootDatumCoset.js';
import { weylCosetCharacters } from '../src/hecke/weyl/index.js';
import { twistedDCharacterData } from '../src/unipotent/type-d/TwistedDCharacters.js';
import { typeBClassWord } from '../src/hecke/characters/NativeClassical.js';
import { comparePartitions } from '../src/unipotent/classical/characters/ClassicalSymbols.js';

it.each([2, 3, 5])('uses the native type-A preferred sign in rank %i', async (n) => {
  const W = new Coxeter('A', n),
    sigma = W.rank.map((i) => n - 1 - i),
    F = spets(W.datum, sigma);
  const C = await weylCosetCharacters(F),
    w0 = W.permtoword(longestperm(W));
  for (const row of C.ordinary.rows()) {
    expect(C.isInvariant(row.index)).toBe(true);
    if (row.parameter.family !== 'A') {
      throw Error('A parameter');
    }
    const b = row.parameter.partition.reduce((s, p, i) => s + BigInt(i) * BigInt(p), 0n);
    for (const word of [[], [0], [0, 1], [1, 0, 1]]) {
      const expected =
        C.ordinary.value(row.index, C.ordinary.classOf([...word, ...w0])) *
        (b % 2n === 0n ? 1n : -1n);
      expect(C.extension(row.index).trace(word)).toBe(expected);
    }
  }
  const standard = C.ordinary.rowIndex({ family: 'A', partition: [n, 1] });
  for (const word of [[], [0], [0, 1], [1, 0, 1]]) {
    const action = multiply(W.wordtomat(word), F.F);
    expect(C.extension(standard).trace(word)).toBe(BigInt(action.reduce((s, r, i) => s + r[i], 0)));
  }
});

it.each([4, 5, 6])('matches every native preferred 2D%i coset value', async (n) => {
  const W = new Coxeter('D', n),
    sigma = [1, 0, ...W.rank.slice(2)],
    C = await weylCosetCharacters(spets(W.datum, sigma));
  const reference = twistedDCharacterData(n);
  for (const [i, pair] of reference.characterParameters.entries()) {
    let native = pair;
    if (comparePartitions(...pair) > 0) {
      native = [pair[1], pair[0]];
    }
    const row = C.ordinary.rowIndex({ family: 'D', bipartition: native }),
      E = C.extension(row);
    expect(C.isInvariant(row)).toBe(true);
    for (const [j, cycle] of reference.classParameters.entries()) {
      const b = typeBClassWord(cycle, W.rank),
        word: number[] = [];
      let m = 1;
      for (const s of b) {
        if (s === 0) {
          m = 1 - m;
        } else if (s === 1) {
          word.push(1 - m);
        } else {
          word.push(s);
        }
      }
      expect(E.trace(word)).toBe(reference.characters[i][j]);
    }
  }
});

it('exchanges both split D constituents and rejects a noninvariant extension', async () => {
  const W = new Coxeter('D', 4),
    C = await weylCosetCharacters(spets(W.datum, [1, 0, 2, 3]));
  const parameter = { family: 'D' as const, bipartition: [[2], [2]] as const };
  const a = C.ordinary.rowIndex({ ...parameter, degeneracy: 0 }),
    b = C.ordinary.rowIndex({ ...parameter, degeneracy: 1 });
  expect(C.rowImage(a)).toBe(b);
  expect(C.rowImage(b)).toBe(a);
  expect(C.isInvariant(a)).toBe(false);
  expect(() => C.extension(a)).toThrow(/invariant/);
  const split = await weylCosetCharacters(spets(W.datum));
  expect(split.extension(a).trace([])).toBe(split.ordinary.row(a).degree);
  expect(split.extension(b).trace([])).toBe(split.ordinary.row(b).degree);
});

it('retains the preferred residual sign in a higher-rank faithful D row', async () => {
  const W = new Coxeter('D', 12),
    C = await weylCosetCharacters(spets(W.datum, [1, 0, ...W.rank.slice(2)]));
  const row = C.ordinary.rowIndex({
    family: 'D',
    bipartition: [
      [3, 2],
      [6, 1],
    ],
  });
  expect(C.ordinary.row(row).degree).toBe(23760n);
  expect(C.extension(row).trace([])).toBe(-3960n);
});
