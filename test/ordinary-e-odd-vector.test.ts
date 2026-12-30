import { expect, it } from 'vitest';
import { fields } from '../src/ordinary/representatives/Field.js';
import {
  equal,
  matrices,
  identity,
  table,
  reversal,
} from '../src/ordinary/representatives/Matrix.js';
import { oddVector } from '../src/ordinary/representatives/minuscule/OddVector.js';
import { eliminate } from './ordinary-matrix-kernel.js';

for (const q of [3, 5, 7, 9] as const) {
  it('distinguishes the two D4 primitive planes on every graph return at ' + q, () => {
    const tower = fields(q, false),
      b = tower.base;
    for (const [order, phi] of [
      [1, [0, 1, 2, 3]],
      [2, [1, 0, 2, 3]],
      [3, [1, 3, 2, 0]],
    ] as const) {
      const E = tower.over(order),
        a = matrices(E);
      const h = identity(8);
      if (order === 2) {
        const z = E.pow(E.generator, (E.size - 1) / (2 * (q - 1)));
        h[3][4] = z;
        h[4][3] = 1;
        h[4][4] = E.neg(z);
      }
      const B = a.times(a.star(h), a.times(reversal(8), h));
      for (const label of ['3311(11)', '3311(2)']) {
        const { vector } = oddVector(E, q, [...phi], order, label);
        const U = a.conjugate(a.solve(h).inverse, vector);
        expect(U.flat().every((x) => x < q)).toBe(true);
        const N = table(8, (i, j) => b.add(U[i][j], b.neg(Number(i === j))));
        const C = a.times(B, a.times(N, N));
        expect(equal(C, a.star(C))).toBe(true);
        expect(eliminate(b, C).rank).toBe(2);
        // Any nonsingular coordinate minor measures the length-three
        // primitive plane. It is fixed by the shortest-chain twist.
        let discriminant = 0;
        for (let i = 0; i < 8; i++) {
          for (let j = 0; j < i; j++) {
            const d = b.add(b.mul(C[i][j], C[i][j]), b.neg(b.mul(C[i][i], C[j][j])));
            if (d !== 0) {
              discriminant = b.pow(d, (q - 1) / 2);
            }
          }
        }
        expect(discriminant).toBe(label === '3311(11)' ? 1 : b.neg(1));
      }
    }
  });
  it('recovers the very-even fork from the positive half of the chains at ' + q, () => {
    const b = fields(q, false).base,
      a = matrices(b);
    for (const [r, part] of [
      [4, '2222'],
      [4, '44'],
      [6, '222222'],
      [6, '4422'],
      [6, '66'],
    ] as const) {
      for (const mark of ['+', '-']) {
        const { vector } = oddVector(
          b,
          q,
          Array.from({ length: r }, (_, i) => i),
          1,
          part + mark,
        );
        const N = table(2 * r, (i, j) => b.add(vector[i][j], b.neg(Number(i === j))));
        const lines: number[][] = [];
        for (let j = 1; j <= r; j++) {
          const power = a.power(N, BigInt(j));
          for (const v of eliminate(b, a.times(power, power)).kernel) {
            lines.push(power.map((row) => row.reduce((s, x, k) => b.add(s, b.mul(x, v[k])), 0)));
          }
        }
        expect(eliminate(b, lines).rank).toBe(r);
        const codim = eliminate(b, [...lines, ...identity(2 * r).slice(0, r)]).rank - r;
        expect(codim % 2, part + mark).toBe(Number(mark === '-'));
      }
    }
  });
}
