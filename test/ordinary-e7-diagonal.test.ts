import { it, expect } from 'vitest';
import { loadOrdinaryCharacterSelector as open } from '../src/ordinary/index.js';
import { ordinaryClassRepresentative as matrix } from '../src/ordinary/representatives/index.js';
import { oddE7Green } from '../src/unipotent/class-functions/irreducible/e7/odd/Green.js';
import { fixedBorels } from './ordinary-e6-flags.js';
import { fields } from '../src/ordinary/representatives/Field.js';
import { minuscule } from '../src/ordinary/representatives/minuscule/Module.js';

for (const [q, isogeny] of [
  [3, 'simply-connected'],
  [5, 'simple'],
  [9, 'simple'],
] as const) {
  it(
    'separates odd diagonal lifts from scalars at ' + q,
    async () => {
      const s = await open({ kind: 'e7', characteristic: 0, qMod12: q, isogeny });
      const b = fields(q, false).base,
        m = minuscule(7);
      const table = oddE7Green({ qMod12: q });
      const labels = new Set<string>(),
        matrices = new Set<string>();
      let offset: number | null = 0;
      while (offset !== null) {
        const page = s.classes({ limit: 256, offset });
        offset = page.nextOffset;
        for (const f of page.items) {
          if (f.domain.kind !== 'exceptional-centre' || f.domain.centralizerType !== 'E7') {
            continue;
          }
          const col = f.marks.find((t) => t.kind === 'e7-column')!;
          const name = f.label.split(':')[0];
          if (name === '4A1') {
            expect(() => matrix(s, f.id, q)).toThrow(/Borel/);
          }
          if (
            !["3A1''", 'E7', 'E7(a1)', 'E7(a2)'].includes(name) &&
            !(q === 3 && ['E7(a3)', 'E7(a4)', 'D6'].includes(name))
          ) {
            continue;
          }
          if (name === 'E7(a1)') {
            expect(() => matrix(s, f.id, q, undefined, { maxFixedBorels: q * 7 })).toThrow(/Borel/);
          }
          const points = s.points(f.id, q, { limit: 3 }).items;
          expect(points.length).toBe(q === 3 ? 2 : 1);
          const x = matrix(s, f.id, q, { key: points[0].key });
          const u = x.unipotent;
          const sign = 1 - 2 * col.lift;
          function seed(v: typeof u) {
            let a = 1;
            for (const i of [1, 4, 6]) {
              const { high, low } = m.pairs[i][0];
              a = b.mul(a, v[high][low]);
            }
            if (a === 0) {
              return 0;
            }
            return b.pow(a, (q - 1) / 2) === 1 ? 1 : -1;
          }
          if (name === "3A1''" || name === 'E7') {
            expect(seed(u)).toBe(sign);
            expect(x.minuscule!.roots!.translation).toBe(col.lift);
          } else if (name !== 'E7(a4)' || col.lift === 0) {
            let count = 0;
            fixedBorels(q, 'split', u, (v) => {
              count += seed(v);
            });
            const i = table.marks.findIndex((t) => t.label === f.label);
            expect(BigInt(count)).toBe(BigInt(sign) * table.triples[0][i].evaluate(q).toBigInt());
          }
          if (q === 3 && name === 'E7') {
            const y = matrix(s, f.id, q, { key: points[1].key });
            expect(y.unipotent).toEqual(u);
            expect(y.matrix).toEqual(x.matrix.map((r) => r.map(b.neg)));
          }
          labels.add(f.label + '@' + col.lift);
          matrices.add(JSON.stringify(u));
        }
      }
      expect(labels.size).toBe(q === 3 ? 22 : q === 5 ? 8 : 12);
      expect(matrices.size).toBe(labels.size);
    },
    240000,
  );
}
