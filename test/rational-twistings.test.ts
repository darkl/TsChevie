import { expect, it } from 'vitest';
import * as api from '../src/rootdata/index.js';
import { matrixPower, identity } from '../src/algebra/Matrix.js';

it('classifies a large repeated Levi through its tiny normalizer quotient', async () => {
  const G = api.rootdatum('gl', 20),
    roots = [
      ...Array.from({ length: 9 }, (_, i) => i),
      ...Array.from({ length: 9 }, (_, i) => i + 10),
    ],
    T = await api.rationalTwistings(G, roots);
  expect(T.size).toBe(2n);
  expect(T.quotientOrder).toBe(2n);
  expect(T.convention).toBe('normalizer-shortlex');
  expect([...T.entries()].reduce((sum, c) => sum + c.classSize, 0n)).toBe(2n);
  expect([...T.entries()].map((c) => c.subcoset.order)).toEqual([1, 2]);
});
it('transports a moved unitary Levi and rejects a nonconjugate triality type', async () => {
  const U = await api.rationalTwistings(api.rootdatum('u', 4), [0, 1]);
  expect(U.size).toBe(1n);
  expect(U.entry(0).word.length).toBeGreaterThan(0);
  expect(U.classOf(U.entry(0).word)).toBe(0n);
  const D = await api.rationalTwistings(api.rootdatum('3D4'), [0, 1, 2]);
  expect(D.size).toBe(0n);
  expect(D.transporter).toBeUndefined();
});
it('uses native torus axes and materializes an order beyond the old search cap', async () => {
  const G = api.rootdatum('sl', 29),
    T = await api.rationalTwistings(G, []);
  const parts = [9, 8, 7, 5],
    word: number[] = [];
  let offset = 0;
  for (const d of parts) {
    word.push(...Array.from({ length: d - 1 }, (_, i) => offset + i));
    offset += d;
  }
  const entry = T.entry(T.classOf(word));
  expect(T.convention).toBe('ambient-native-coset');
  expect(entry.order).toBe(2520n);
  expect(entry.subcoset.orderBigInt).toBe(2520n);
  expect(entry.subcoset.order).toBe(2520);
  expect(matrixPower(entry.subcoset.F, 2520n)).toEqual(identity(G.rank));
}, 30000);
