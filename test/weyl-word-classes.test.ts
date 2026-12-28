import { expect, it } from 'vitest';
import { Coxeter } from '../src/coxeter/Coxeter.js';
import { blockDiagonal } from '../src/algebra/Matrix.js';
import { weylCharacterTable } from '../src/hecke/weyl/index.js';

it.each([
  ['A', 4],
  ['B', 4],
  ['C', 3],
  ['D', 4],
  ['G', 2],
  ['F', 4],
  ['E', 6],
  ['E', 7],
  ['E', 8],
] as const)(
  'recognizes all native %s%d class words and their conjugates exactly',
  async (type, rank) => {
    const W = new Coxeter(type, rank),
      T = await weylCharacterTable(W);
    for (const c of T.columns()) {
      expect(T.classOf(c.word)).toBe(c.index);
      for (const s of W.rank) {
        expect(T.classOf([s, ...c.word, s])).toBe(c.index);
      }
    }
  },
  20000,
);

it('retains both split D classes under transported frames', async () => {
  const base = new Coxeter('D', 4),
    order = [2, 0, 3, 1];
  const T = await weylCharacterTable(
    new Coxeter(order.map((i) => order.map((j) => base.cartan[i][j]))),
  );
  const [frame] = T.group.cartantype.map((c) => c[1]);
  const plus = T.classOf([frame[0], frame[2], frame[3]]);
  const minus = T.classOf([frame[1], frame[2], frame[3]]);
  expect(T.column(plus).parameter).toEqual({ family: 'D', bipartition: [[4], []], degeneracy: 0 });
  expect(T.column(minus).parameter).toEqual({ family: 'D', bipartition: [[4], []], degeneracy: 1 });
});

it('recognizes interleaved product words and rejects every invalid generator before classification', async () => {
  const cartan = blockDiagonal(new Coxeter('D', 4).cartan, new Coxeter('G', 2).cartan);
  const order = [4, 2, 0, 5, 3, 1],
    W = new Coxeter(order.map((i) => order.map((j) => cartan[i][j])));
  const T = await weylCharacterTable(W);
  for (const c of T.columns()) {
    expect(T.classOf(c.word)).toBe(c.index);
  }
  for (const word of [[-1], [6], [0.5], Array<number>(1)]) {
    expect(() => T.classOf(word)).toThrow(RangeError);
  }
  const unit = await weylCharacterTable(new Coxeter([]));
  expect(unit.classOf([])).toBe(0n);
  expect(() => unit.classOf([0])).toThrow(RangeError);
});
