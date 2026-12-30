import { it, expect } from 'vitest';
import { loadOrdinaryCharacterSelector as open } from '../src/ordinary/index.js';
import {
  ordinaryClassRepresentative as representative,
  ordinarySpinMatrix,
} from '../src/ordinary/representatives/index.js';
import {
  formatOrdinaryLabel as format,
  parseOrdinaryLabel as parse,
} from '../src/ordinary/notation/index.js';
import { fields, type Field } from '../src/ordinary/representatives/Field.js';
import { matrices, type Matrix } from '../src/ordinary/representatives/Matrix.js';

/** Direct SL2 or GL2 conjugacy orbits, using all elementary unipotents. */
function audit(b: Field, general: boolean) {
  const a = matrices(b),
    q = b.size;
  const gens: Matrix[] = [];
  for (let t = 1; t < q; t *= b.data.characteristic) {
    gens.push(
      [
        [1, t],
        [0, 1],
      ],
      [
        [1, 0],
        [t, 1],
      ],
    );
  }
  if (general) {
    gens.push([
      [b.generator, 0],
      [0, 1],
    ]);
  }
  const pairs = gens.map((x) => [x, a.solve(x).inverse]);
  const seen = new Map<string, number>();
  let index = 0;
  return {
    identify(m: Matrix) {
      const id = seen.get(m.join());
      if (id !== undefined) {
        return id;
      }
      const list = [m];
      index++;
      seen.set(m.join(), index);
      for (const x of list) {
        for (const [g, h] of pairs) {
          const y = a.times(g, a.times(x, h));
          if (!seen.has(y.join())) {
            list.push(y);
            seen.set(y.join(), index);
          }
        }
      }
      return index;
    },
    finish() {
      expect(seen.size).toBe(q * (q * q - 1) * (general ? q - 1 : 1));
    },
  };
}
for (const [dimension, form, q, kind] of [
  [3, 'split', 3, 'spin'],
  [3, 'split', 5, 'spin'],
  [3, 'split', 7, 'spin'],
  [3, 'split', 9, 'spin'],
  [3, 'split', 5, 'gspin'],
  [4, 'split', 3, 'spin'],
  [4, 'split', 5, 'spin'],
  [4, 'nonsplit', 3, 'spin'],
] as const) {
  it(
    'recovers the full rank-one factors of ' + kind + dimension + ' ' + form + ' at ' + q,
    async () => {
      const frame = { dimension, form, qMod8: (q % 8) as 1 | 3 | 5 | 7 };
      const s = await open(
        kind === 'spin' ? { ...frame, kind } : { kind, dimension: 3, form: 'split', qMod8: 5 },
      );
      const E = fields(q, false).over(form === 'split' ? 1 : 2),
        a = matrices(E);
      const first = audit(E, kind === 'gspin'),
        second = audit(E, false);
      const seen = new Set<string>();
      for (const f of s.classes({ limit: 500 }).items) {
        for (const p of s.points(f.id, q, { limit: 300 }).items) {
          const x = representative(s, f.id, q, { key: p.key });
          expect(x.determinant).toBe(1);
          if (kind === 'spin') {
            expect(x.clifford?.norm).toBe(1);
          }
          const { matrix: m, field } = ordinarySpinMatrix(x);
          expect(field.order).toBe(E.size);
          const text = format(s, f.id, { point: p.point });
          expect(parse(s, 'class', text).point?.key).toBe(p.key);
          let id: string;
          if (dimension === 3) {
            expect(a.solve(m).determinant).toBe(x.clifford!.norm);
            id = String(first.identify(m));
          } else {
            const blocks = [
              [0, 3],
              [1, 2],
            ].map((k) => k.map((i) => k.map((j) => m[i][j])));
            for (const v of blocks) {
              expect(a.solve(v).determinant).toBe(1);
            }
            id = String(first.identify(blocks[0]));
            if (form === 'split') {
              id += ':' + second.identify(blocks[1]);
            }
          }
          expect(seen.has(id), f.label).toBe(false);
          seen.add(id);
        }
      }
      first.finish();
      if (dimension === 4 && form === 'split') {
        second.finish();
      }
      if (dimension === 4 && form === 'split') {
        expect(seen.size).toBe((q + 4) ** 2);
      }
    },
    90000,
  );
}
