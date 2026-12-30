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

/** A binary nonsingular quotient of the kernel detects the Witt
 * type. Count the zeros over the base field, not the splitting field. */
function plane(q: number, kernel: Matrix) {
  const b = fields(q, false).base;
  expect(kernel).toHaveLength(4);
  let count = 0;
  for (let k = 0; k < q ** 4; k++) {
    let n = k;
    const w = Array<number>(8).fill(0);
    for (const row of kernel) {
      for (const [j, x] of row.entries()) {
        w[j] = b.add(w[j], b.mul(n % q, x));
      }
      n = Math.floor(n / q);
    }
    const value = w.slice(0, 4).reduce((t, x, i) => b.add(t, b.mul(x, w[7 - i])), 0);
    count += Number(value === 0);
  }
  return count / q ** 2;
}

function verify(E: Field, q: number, u: Matrix, index: number) {
  const a = matrices(E),
    even = q % 2 === 0;
  const N = u.map((row, i) => row.map((x, j) => E.add(x, E.neg(Number(i === j)))));
  const expected = even
    ? ['8', '68', '48', '468', '468', '2468', '245678', '245678']
    : ['8', '68', '478', '468', '468', '24678', '2345678'];
  let power = identity(8),
    ranks = '';
  for (let i = 1; i <= 8; i++) {
    power = a.times(power, N);
    const k = eliminate(E, power).kernel;
    ranks += k.length;
    if (i === 1 && (index === 3 || index === 4)) {
      expect(plane(q, k)).toBe(index === 3 ? 2 * q - 1 : 1);
    }
    if (i === 2 && even && index >= 6) {
      expect(plane(q, k)).toBe(index === 6 ? 2 * q - 1 : 1);
    }
    if (k.length === 8) {
      break;
    }
  }
  expect(ranks).toBe(expected[index]);
}

for (const q of [2, 3, 4, 5, 7, 8, 9]) {
  it(
    'recovers all triality unipotent marks and involution squares at ' + q,
    async () => {
      const s = await open({
        kind: 'triality',
        isogeny: 'simply-connected',
        characteristic: q % 2 === 0 ? 2 : 0,
      });
      const E = fields(q, false).over(3),
        a = matrices(E);
      let count = 0;
      for (const f of s.classes({ limit: 60 }).items) {
        const m = f.marks.find((m) => m.kind === 'triality')!;
        if (m.family > 2) {
          continue;
        }
        const x = matrix(s, f.id, q);
        const text = format(s, f.id, { point: x.point.point });
        expect(parse(s, 'class', text).point?.key).toBe(x.point.key);
        a.checkForm(x.matrix, x.gram!);
        if (m.family === 1) {
          verify(E, q, x.matrix, m.index);
        } else {
          verify(E, q, a.times(x.matrix, x.matrix), m.index);
        }
        count++;
      }
      expect(count).toBe(q % 2 === 0 ? 8 : 12);
    },
    60000,
  );
}

for (const orientation of ['forward', 'inverse'] as const) {
  it(
    'checks the standard triality torus, mixed centralizers and a nontrivial centre in ' +
      orientation +
      ' orientation',
    async () => {
      const s = await open({
          kind: 'triality',
          isogeny: 'regular',
          orientation,
          characteristic: 0,
        }),
        q = 7;
      const E = fields(q, false).over(3),
        a = matrices(E);
      let count = 0;
      for (const f of s.classes({ limit: 60 }).items) {
        const m = f.marks.find((m) => m.kind === 'triality')!;
        if (![3, 4, 5, 6].includes(m.family)) {
          continue;
        }
        const p = s.points(f.id, q, { limit: 2 }).items[1]!;
        const x = matrix(s, f.id, q, { key: p.key });
        expect(x.centralFactor?.turns).toEqual(p.point.central!.torus);
        expect(x.centralFactor?.turns.some((v) => v !== '0')).toBe(true);
        const t = x.semisimple.map((row, i) => row[i]);
        let roots = 0;
        for (let i = 0; i < 4; i++) {
          for (let j = i + 1; j < 4; j++) {
            roots += Number(t[i] === t[j]) + Number(E.mul(t[i], t[j]) === 1);
          }
        }
        expect(roots).toBe([3, 3, 1, 0][m.family - 3]);
        expect(a.times(x.semisimple, x.unipotent)).toEqual(a.times(x.unipotent, x.semisimple));
        const rank = eliminate(
          E,
          x.unipotent.map((row, i) => row.map((v, j) => E.add(v, E.neg(Number(i === j))))),
        ).rank;
        expect(rank).toBe(m.index === 0 ? 0 : m.family === 3 ? 4 : 2 * m.index);
        count++;
      }
      expect(count).toBe(8);
    },
    60000,
  );
}
