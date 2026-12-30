import { expect, it } from 'vitest';
import {
  loadOrdinaryCharacterSelector as open,
  type OrdinaryFamily,
} from '../src/ordinary/index.js';
import { ordinaryClassRepresentative as matrix } from '../src/ordinary/representatives/index.js';
import { g2Root } from '../src/ordinary/representatives/G2.js';
import { models } from '../src/ordinary/representatives/Exceptional.js';
import { fields } from '../src/ordinary/representatives/Field.js';
import { naturalStrings } from '../src/ordinary/representatives/NaturalStrings.js';
import { identity, matrices, type Matrix } from '../src/ordinary/representatives/Matrix.js';
import { rootMark } from '../src/unipotent/class-functions/irreducible/g2/RootCoordinates.js';
import type { SplitG2Field } from '../src/unipotent/class-functions/irreducible/g2/Parameters.js';

function centralizer(f: OrdinaryFamily, q: number) {
  return f.centralizerOrder!.terms.reduce(
    (s, t) => s + Number(t.coefficient.coefficients[0]) * q ** (t.twicePower / 2),
    0,
  );
}

function encode(x: Matrix) {
  return String.fromCharCode(...x.flat());
}

/** Direct Cayley graph or conjugation orbit under the four elementary generators. */
function generate(q: 2 | 3, start: Matrix, conjugacy: boolean, max: number) {
  const b = fields(q, false).base;
  const { root } = naturalStrings(models.g2, b);
  const { times } = matrices(b);
  const moves = [0, 1].flatMap((i) =>
    [1, -1].map((sign) => {
      const j = sign === 1 ? 1 : -1;
      const g = root(i, 1, j),
        h = root(i, b.neg(1), j);
      return (x: Matrix) => (conjugacy ? times(times(g, x), h) : times(g, x));
    }),
  );
  const rows = new Set([encode(start)]);
  for (const key of rows) {
    const x = identity(7).map((r, i) => r.map((_, j) => key.charCodeAt(7 * i + j)));
    for (const move of moves) {
      rows.add(encode(move(x)));
    }
    if (rows.size > max) {
      throw new Error('Exceeded orbit size ' + max);
    }
  }
  return rows;
}

it('partitions the full group G2(2) by the computed rational conjugacy classes', async () => {
  const s = await open({ kind: 'g2', characteristic: 2, qMod3: 2 });
  const order = 12096;
  const group = generate(2, identity(7), false, order);
  expect(group.size).toBe(order);
  for (const f of s.classes({ limit: 100 }).items) {
    for (const p of s.points(f.id, 2, { limit: 40 }).items) {
      const x = matrix(s, f.id, 2, { key: p.key });
      const size = order / centralizer(f, 2);
      const orbit = generate(2, x.matrix, true, order);
      expect(orbit.size, f.series + ' ' + f.label).toBe(size);
      for (const k of orbit) {
        if (!group.delete(k)) {
          throw new Error('Duplicate or foreign element in ' + f.series + ' ' + f.label);
        }
      }
    }
  }
  expect(group.size).toBe(0);
}, 30000);

it('separates both short orbits and the long orbit by conjugation in G2(3)', async () => {
  const s = await open({ kind: 'g2', characteristic: 3 });
  const seen = new Set<string>();
  for (const f of s
    .classes({ limit: 100 })
    .items.filter((f) => f.series === 'G2' && ['~A1', '(~A1)_3', 'A1'].includes(f.label))) {
    const x = matrix(s, f.id, 3);
    const orbit = generate(3, x.matrix, true, 6000);
    expect(orbit.size, f.label).toBe(4245696 / centralizer(f, 3));
    expect(seen.has(encode(x.matrix))).toBe(false);
    for (const k of orbit) {
      seen.add(k);
    }
  }
  expect(seen.size).toBe(728 * 2 + 5824);
}, 30000);

it('uses the divided powers of the chosen short simple string, including at bad primes', () => {
  for (const q of [4, 5, 9]) {
    const b = fields(q, false).base,
      a = matrices(b);
    const { root } = naturalStrings(models.g2, b);
    const t = b.generator;
    const actual = a.conjugate(root(1, t, 1), root(0, 1, 1));
    const expected = identity(7);
    for (const [i, name] of (['beta', 'gamma1', 'gamma2', 'gamma3'] as const).entries()) {
      const e = g2Root(models.g2, b, { root: name, parameter: 1 });
      // Recover the linear term by deleting the two known quadratic entries.
      e[1][5] = e[0][6] = 0;
      for (const [j, row] of e.entries()) {
        for (const [k, x] of row.entries()) {
          if (k !== j) {
            expected[j][k] = b.add(expected[j][k], b.mul(b.pow(t, i), x));
          }
        }
      }
    }
    expect(actual).toEqual(expected);
  }
});

const branches: [number, SplitG2Field][] = [
  [2, { characteristic: 2, qMod3: 2 }],
  [4, { characteristic: 2, qMod3: 1 }],
  [8, { characteristic: 2, qMod3: 2 }],
  [3, { characteristic: 3 }],
  [9, { characteristic: 3 }],
  [27, { characteristic: 3 }],
  [5, { characteristic: 0, qMod3: 2 }],
  [7, { characteristic: 0, qMod3: 1 }],
  [25, { characteristic: 0, qMod3: 1 }],
];
for (const [q, field] of branches) {
  it(
    'recovers the G2 root marks over F' + q,
    async () => {
      const s = await open({ kind: 'g2', ...field });
      const tower = fields(q, false);
      const b = tower.base;
      const a = matrices(b);
      for (const f of s.classes({ limit: 100 }).items) {
        if (!['G2', 'involution', 'order3'].includes(f.series)) {
          continue;
        }
        const x = matrix(s, f.id, q);
        expect(x.matrix).toEqual(a.times(x.unipotent, x.semisimple));
        expect(x.matrix.flat().every((t) => t >= 0 && t < q)).toBe(true);
        const mark = f.marks[0];
        const chart = x.natural?.g2;
        const local = chart?.conjugator === undefined ? b : tower.over(2);
        const get = (name: string) => chart!.roots.find((r) => r.root === name)?.parameter ?? 0;
        const adapter = {
          zero: 0,
          one: 1,
          add: local.add,
          multiply: local.mul,
          equal: (x: number, y: number) => x === y,
        };
        if (mark?.kind === 'regular') {
          const n = a.times(x.unipotent, naturalStrings(models.g2, b).root(1, b.neg(1), 1));
          const Z = n[0][2],
            P = b.data.characteristic === 2 ? n[2][5] : n[0][4];
          expect([Z, P]).toEqual([get('gamma1'), get('gamma' + b.data.characteristic)]);
          expect(rootMark(field, q, adapter, { kind: mark.kind, Z, P })).toEqual(mark);
        } else if (mark?.kind === 'involution' || mark?.kind === 'subregular') {
          expect(
            rootMark(field, q, adapter, {
              kind: mark.kind,
              A: x.unipotent[1][2],
              B: x.unipotent[2][5],
            }),
          ).toEqual(mark);
        } else if (mark?.kind === 'order3') {
          const m = matrices(local);
          const g = chart!.conjugator ?? identity(7);
          const inverse = m.solve(g).inverse;
          const u = m.conjugate(inverse, x.unipotent);
          const v = m.conjugate(inverse, x.semisimple);
          // Read the natural long-A2 summand from the actual matrices.
          const A = u[1][2],
            B = local.neg(u[2][6]),
            lambda = v[1][1];
          expect([A, B]).toEqual([get('beta'), get('gamma3')]);
          expect(rootMark(field, q, adapter, { kind: mark.kind, A, B, lambda })).toEqual(mark);
          if (q % 3 === 2) {
            const L = local.neg(u[1][6]);
            expect(local.add(L, local.pow(L, q))).toBe(local.mul(A, B));
          }
        } else if (f.label.startsWith('G2(a1)')) {
          const a = x.unipotent[1][2],
            c = x.unipotent[0][4],
            v = x.unipotent[0][2],
            w = x.unipotent[2][5];
          expect([a, v, w, c]).toEqual(['beta', 'gamma1', 'gamma2', 'gamma3'].map(get));
          const three = b.add(1, b.add(1, 1));
          let points = Number(a === 0);
          for (let t = 0; t < q; t++) {
            let value = a;
            for (const y of [b.mul(three, v), b.mul(three, w), c]) {
              value = b.add(b.mul(value, t), y);
            }
            if (value === 0) {
              points++;
            }
          }
          expect(points).toBe(f.label.endsWith('_(3)') ? 0 : f.label.endsWith('_(21)') ? 1 : 3);
        }
      }
    },
    30000,
  );
}
