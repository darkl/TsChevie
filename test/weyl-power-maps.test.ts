import { expect, it } from 'vitest';
import { Coxeter } from '../src/coxeter/Coxeter.js';
import { blockDiagonal } from '../src/algebra/Matrix.js';
import { gcd } from '../src/algebra/Rational.js';
import { weylCharacterTable } from '../src/hecke/weyl/index.js';

import {
  rootConjugacyClasses,
  permutationPower as power,
  permutationKey as key,
} from './fixtures/WeylConjugacy.ts';

/** Independent root-permutation conjugation, bounded to groups of order at most 1152. */
it.each([
  ['A', 3],
  ['B', 3],
  ['C', 3],
  ['D', 4],
  ['G', 2],
  ['F', 4],
] as const)(
  'matches native %s%d power labels and sizes against actual conjugacy orbits',
  async (family, rank) => {
    const W = new Coxeter(family, rank),
      T = await weylCharacterTable(W);
    const classes = rootConjugacyClasses(W, T.columns());
    for (const c of T.columns()) {
      const p = W.wordtoperm(c.word);
      for (let k = 0; k <= 2 * Number(c.order); k++) {
        expect(T.power(c.index, k)).toBe(classes.get(key(power(p, k))));
      }
      expect(T.power(c.index, -1)).toBe(c.index);
      expect(T.rowIndex(T.row(c.index).parameter)).toBe(c.index);
      expect(T.classIndex(c.parameter)).toBe(c.index);
    }
  },
);

it.each([
  ['G', 2],
  ['F', 4],
  ['E', 6],
  ['E', 7],
  ['E', 8],
] as const)(
  'checks orders, power composition and Frobenius–Schur indicators in %s%d',
  async (family, rank) => {
    const T = await weylCharacterTable(new Coxeter(family, rank)),
      square = T.powerMap(2);
    let degreeSquares = 0n,
      classTotal = 0n;
    for (const c of T.columns()) {
      classTotal += c.classSize;
      for (const a of [-103n, 0n, 2n, 3n, 5n, 7n, 11n, 2n ** 80n + 1n]) {
        const image = T.power(c.index, a);
        expect(T.column(image).order).toBe(c.order / gcd(c.order, a));
        expect(T.power(image, 7)).toBe(T.power(c.index, a * 7n));
      }
    }
    for (const r of T.rows()) {
      expect(T.value(r.index, 0)).toBe(r.degree);
      degreeSquares += r.degree ** 2n;
      let indicator = 0n,
        norm = 0n;
      for (const c of T.columns()) {
        indicator += c.classSize * T.value(r.index, square[Number(c.index)]);
        norm += c.classSize * T.value(r.index, c.index) ** 2n;
      }
      expect(indicator).toBe(T.order);
      expect(norm).toBe(T.order);
    }
    expect(classTotal).toBe(T.order);
    expect(degreeSquares).toBe(T.order);
  },
  20000,
);

it('retains transported native generator frames and factor powers', async () => {
  const factors = [new Coxeter('D', 4), new Coxeter('G', 2), new Coxeter('A', 2)];
  const cartan = factors
    .map((f) => f.cartan)
    .reduce((a, b) => blockDiagonal(a, b), [] as number[][]);
  const order = [5, 0, 6, 2, 4, 3, 7, 1];
  const W = new Coxeter(order.map((i) => order.map((j) => cartan[i][j])));
  const T = await weylCharacterTable(W);
  const locals = await Promise.all(factors.map(weylCharacterTable));
  // Resolve factor types from the actual cartantype order rather than assuming input blocks.
  const byType = new Map(locals.map((t) => [t.group.cartantype[0][0], t]));
  for (const c of T.columns()) {
    expect(BigInt(new Set(W.wordtoperm(c.word)).size)).toBe(BigInt(2 * W.N));
    const parameter = c.parameter;
    expect(parameter.family).toBe('product');
    if (parameter.family !== 'product') {
      throw new Error('Expected a product');
    }
    const target = parameter.indices.map((i, k) => byType.get(W.cartantype[k][0])!.power(i, 6));
    expect(T.power(c.index, 6)).toBe(T.classIndex(T.column(target).parameter));
  }
});
