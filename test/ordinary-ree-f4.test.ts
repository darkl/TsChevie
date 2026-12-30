import { it, expect } from 'vitest';
import { loadOrdinaryCharacterSelector as open } from '../src/ordinary/index.js';
import {
  formatOrdinaryLabel as fmt,
  parseOrdinaryLabel as parse,
} from '../src/ordinary/notation/index.js';
import { ordinaryClassRepresentative as matrix } from '../src/ordinary/representatives/index.js';
import { fields } from '../src/ordinary/representatives/Field.js';
import { matrices, identity, equal, type Matrix } from '../src/ordinary/representatives/Matrix.js';

for (const q of [2, 8]) {
  it(
    'separates every Ree semisimple orbit and checks all Jordan parts over ' + q,
    async () => {
      const s = await open({ kind: 'ree-f4', mParity: q === 2 ? 0 : 1 }),
        b = fields(q, false).base,
        a = matrices(b);
      const seen = new Set<string>();
      function traces(g: Matrix) {
        let x = 0,
          y = 0;
        for (const [i, row] of g.entries()) {
          for (let j = 0; j < i; j++) {
            y = b.add(y, b.add(b.mul(row[j], g[j][i]), b.mul(row[i], g[j][j])));
          }
          x = b.add(x, row[i]);
        }
        return [x, y].join();
      }
      let count = 0;
      for (const f of s.classes({ limit: 60 }).items) {
        if (f.domain.kind !== 'root-torus' || f.domain.ree === undefined) {
          throw new Error('Missing Ree type');
        }
        const part = f.domain.ree;
        const points = s.points(f.id, q, { limit: 200 }).items;
        expect(points.length).toBe(Number(s.multiplicity(f.id, q)));
        for (const item of points) {
          const x = matrix(s, f.id, q, { key: item.key });
          const label = fmt(s, f.id, { point: item.point });
          expect(parse(s, 'class', label).point?.key).toBe(item.key);
          expect(x.determinant).toBe(1);
          expect(x.matrix.length).toBe(26);
          a.checkForm(x.matrix, x.gram!);
          expect(equal(x.matrix, a.times(x.unipotent, x.semisimple))).toBe(true);
          expect(equal(x.matrix, a.times(x.semisimple, x.unipotent))).toBe(true);
          expect(equal(a.power(x.unipotent, 16n), identity(26))).toBe(true);
          const key = traces(x.semisimple);
          if (f.label === '1') {
            expect(seen.has(key), label).toBe(false);
            seen.add(key);
            expect(equal(x.unipotent, identity(26))).toBe(true);
          } else {
            expect(seen.has(key), label).toBe(true);
            expect(equal(x.unipotent, identity(26))).toBe(false);
            if (part.type !== 1) {
              const involution = ['regular', 'transvection', 'involution'].includes(f.label);
              expect(equal(a.power(x.unipotent, 2n), identity(26))).toBe(involution);
              expect(equal(a.power(x.unipotent, 4n), identity(26))).toBe(true);
            }
          }
          count++;
        }
      }
      expect(seen.size).toBe(q * q);
      expect(count).toBe(q * q + 4 * q + 17);
    },
    120000,
  );
}

it('replays a degree-twelve torus over 32 outside the safe-integer splitting field range', async () => {
  const s = await open({ kind: 'ree-f4', mParity: 0 }),
    b = fields(32, false).base,
    a = matrices(b);
  for (const [k, n] of [
    [17, 793],
    [18, 1321],
  ]) {
    const f = s
      .classes({ limit: 60 })
      .items.find((f) => f.domain.kind === 'root-torus' && f.domain.ree?.type === k)!;
    const x = matrix(s, f.id, 32);
    expect(equal(a.power(x.matrix, BigInt(n)), identity(26))).toBe(true);
    expect(equal(x.matrix, identity(26))).toBe(false);
    expect(matrix(s, f.id, 32, { key: x.point.key }).matrix).toEqual(x.matrix);
  }
}, 60000);
