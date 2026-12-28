import { expect, it } from 'vitest';
import {
  Coxeter,
  HeckeAlgebra,
  allwords,
  MultivariateLaurentPolynomial as P,
} from '../src/index.js';
const a = P.variable('a'),
  b = P.variable('b'),
  c = P.variable('c'),
  d = P.variable('d');
it('matches standard multiplication on every G2 trace pairing over independent and singular roots', () => {
  for (const pairs of [
    [
      [a, b],
      [c, d],
    ],
    [
      [a.add(1), b],
      [0, d],
    ],
    [
      [0, 0],
      [0, 0],
    ],
  ] as const) {
    const H = new HeckeAlgebra(new Coxeter('G', 2), pairs),
      words = allwords(H.group);
    for (const x of words) {
      for (const y of words) {
        const left = H.basis(x),
          right = H.basis(y);
        expect(H.tracePairing(left, right)).toEqual(left.mul(right).coefficient([]));
        expect(H.tracePairing(left, right)).toEqual(H.tracePairing(right, left));
      }
    }
    const h = H.T([0, 0, 1]).add(a),
      g = H.T([1, 1]).scale(b);
    expect(H.tracePairing(h, g)).toEqual(H.trace(h.mul(g)));
    expect(H.tracePairing(h.scale(c), g)).toEqual(H.tracePairing(h, g).mul(c));
    const K = new HeckeAlgebra(H.group, pairs);
    expect(() => H.trace(K.one)).toThrow(/parent/);
    expect(() => H.tracePairing(H.one, K.one)).toThrow(/parent/);
    expect(() => H.tracePairing(K.one, H.one)).toThrow(/parent/);
  }
});
