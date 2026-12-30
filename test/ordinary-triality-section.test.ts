import { expect, it } from 'vitest';
import { loadOrdinaryCharacterSelector as open } from '../src/ordinary/index.js';
import { ordinaryClassRepresentative as matrix } from '../src/ordinary/representatives/index.js';
import {
  formatOrdinaryLabel as format,
  parseOrdinaryLabel as parse,
} from '../src/ordinary/notation/index.js';
import { fields, type Field } from '../src/ordinary/representatives/Field.js';
import { identity, matrices, type Matrix } from '../src/ordinary/representatives/Matrix.js';
import { eliminate } from './ordinary-matrix-kernel.js';

/** The invariant V x S+ x S- of Spin8 in the pinned D4 frame.
 * The 32 triples have total weight zero after cycling the three arms.
 * Killing the sum of the three simple raising operators in each
 * position determines their signs from T(0,4,7)=1. */
const support = [
  [0, 4, 7, 1],
  [0, 5, 6, -1],
  [0, 6, 5, 1],
  [0, 7, 3, -1],
  [1, 2, 7, -1],
  [1, 3, 6, -1],
  [1, 6, 4, 1],
  [1, 7, 2, 1],
  [2, 1, 7, 1],
  [2, 3, 5, -1],
  [2, 5, 4, 1],
  [2, 7, 1, -1],
  [3, 0, 7, -1],
  [3, 3, 3, -1],
  [3, 5, 2, -1],
  [3, 6, 1, -1],
  [4, 1, 6, 1],
  [4, 2, 5, 1],
  [4, 4, 4, 1],
  [4, 7, 0, 1],
  [5, 0, 6, 1],
  [5, 2, 3, -1],
  [5, 4, 2, 1],
  [5, 6, 0, -1],
  [6, 0, 5, -1],
  [6, 1, 3, -1],
  [6, 4, 1, 1],
  [6, 5, 0, 1],
  [7, 0, 4, 1],
  [7, 1, 2, -1],
  [7, 2, 1, 1],
  [7, 3, 0, -1],
];
function preserveTriality(E: Field, q: number, x: Matrix, inverse: boolean) {
  const b = x.map((row) => row.map((t) => E.pow(t, q))),
    c = b.map((row) => row.map((t) => E.pow(t, q)));
  const y = inverse ? c : b,
    z = inverse ? b : c;
  const expected = Array<number>(512).fill(0);
  const value = Array<number>(512).fill(0);
  for (const [i, j, k, s] of support) {
    const sign = s === 1 ? 1 : E.neg(1);
    expected[64 * i + 8 * j + k] = sign;
    for (const [r, a] of x[i].entries()) {
      if (a === 0) {
        continue;
      }
      for (const [t, d] of y[j].entries()) {
        if (d === 0) {
          continue;
        }
        const u = E.mul(sign, E.mul(a, d));
        for (const [v, h] of z[k].entries()) {
          if (h === 0) {
            continue;
          }
          const l = 64 * r + 8 * t + v;
          value[l] = E.add(value[l], E.mul(u, h));
        }
      }
    }
  }
  expect(value).toEqual(expected);
}

for (const [q, orientation] of [
  [2, 'forward'],
  [3, 'inverse'],
  [4, 'inverse'],
  [3, 'forward'],
] as const) {
  it(
    'realizes triality twists through all rational tori at ' + q + ' ' + orientation,
    async () => {
      const s = await open({
        kind: 'triality',
        isogeny: 'simply-connected',
        orientation,
        characteristic: q === 3 ? 0 : 2,
      });
      const E = fields(q, false).over(3),
        a = matrices(E);
      const seen = new Set<number>();
      const eigenvalues = new Map<number, Matrix>();
      for (const f of s.classes({ limit: 80 }).items) {
        const m = f.marks.find((m) => m.kind === 'triality')!;
        if (m.family < 7 || s.multiplicity(f.id, q) === '0') {
          continue;
        }
        const p = s.points(f.id, q, { limit: 1 }).items[0];
        const x = matrix(s, f.id, q, { key: p.key });
        const text = format(s, f.id, { point: p.point });
        expect(parse(s, 'class', text).point?.key).toBe(p.key);
        expect(x.field.order).toBe(q ** 3);
        expect(x.determinant).toBe(1);
        preserveTriality(E, q, x.matrix, orientation === 'inverse');
        a.checkForm(x.unipotent, x.gram!);
        a.checkForm(x.semisimple, x.gram!);
        const N = x.unipotent.map((row, i) => row.map((v, j) => E.add(v, E.neg(Number(i === j)))));
        const ranks = [eliminate(E, N).rank, eliminate(E, a.times(N, N)).rank];
        let target = [0, 0];
        if (m.index > 0) {
          target = m.family === 7 ? [4, Number(q === 3)] : m.index === 2 ? [4, 2] : [2, 0];
        }
        expect(ranks, 'local type ' + m.family + ',' + m.index).toEqual(target);
        if (m.index === 0) {
          eigenvalues.set(m.family, x.semisimple);
        } else {
          expect(x.semisimple).toEqual(eigenvalues.get(m.family));
        }
        const d = x.triality!.steinberg!;
        const { phi } = x.triality!;
        for (const [i, v] of d.parameters.entries()) {
          expect(E.pow(d.parameters[phi[i]], q)).toBe(v);
        }
        expect(a.times(x.unipotent, x.semisimple)).toEqual(x.matrix);
        let power: Matrix = x.semisimple;
        for (let i = 0; i < 12; i++) {
          let u = identity(8);
          for (let j = 0; j < q; j++) {
            u = a.times(power, u);
          }
          power = u;
        }
        expect(power).toEqual(x.semisimple);
        seen.add(m.family);
      }
      expect(seen.size).toBeGreaterThanOrEqual(q === 2 ? 5 : 9);
    },
    120000,
  );
}
