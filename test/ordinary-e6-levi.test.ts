import { it, expect } from 'vitest';
import {
  loadOrdinaryCharacterSelector as open,
  type OrdinaryE7Group,
} from '../src/ordinary/index.js';
import { ordinaryClassRepresentative as matrix } from '../src/ordinary/representatives/index.js';
import { fields } from '../src/ordinary/representatives/Field.js';
import { equal, identity, matrices } from '../src/ordinary/representatives/Matrix.js';
import { rank } from './ordinary-e-strings.js';

for (const [g, q] of [
  [{ kind: 'e7', isogeny: 'adjoint', characteristic: 2, qMod3: 2 }, 2],
  [{ kind: 'e7', isogeny: 'regular', characteristic: 0, qMod12: 3 }, 3],
] as const satisfies readonly (readonly [OrdinaryE7Group, number])[]) {
  it(
    'restricts the 56 to the 27, its dual and two lines at ' + q,
    async () => {
      const s = await open(g),
        b = fields(q, false).base,
        a = matrices(b);
      let offset: number | null = 0,
        count = 0;
      const regular = new Set<string>();
      while (offset !== null) {
        const page = s.classes({ limit: 256, offset });
        offset = page.nextOffset;
        for (const f of page.items) {
          const d = f.domain;
          if (d.kind !== 'exceptional-centre' || s.multiplicity(f.id, q) === '0') {
            continue;
          }
          if (d.centralizerType === 'E7' && q === 3 && /^E7:[012]$/.test(f.label)) {
            const x = matrix(s, f.id, q);
            expect(x.minuscule!.roots!.descent?.power ?? 0).toBe(Number(f.label.at(-1)));
            regular.add(JSON.stringify(x.matrix));
          }
          if (d.centralizerType !== 'E6' || f.label === 'u0' || d.componentOrder !== 1) {
            continue;
          }
          const x = matrix(s, f.id, q),
            L = x.minuscule!.levi!;
          const u = x.unipotent;
          expect(equal(a.power(u, q === 2 ? 16n : 27n), identity(56))).toBe(true);
          const h = fields(q, L.twisted).base;
          function defect(v: typeof u) {
            return v.map((row, i) => row.map((c, j) => h.add(c, h.neg(Number(i === j)))));
          }
          const v = defect(u),
            w = defect(L.matrix);
          const l = matrices(h);
          for (const k of [1n, 2n, 3n, 5n, 8n]) {
            expect(rank(b, a.power(v, k)), f.label + ' ^ ' + k).toBe(2 * rank(h, l.power(w, k)));
          }
          expect(equal(a.times(x.semisimple, u), x.matrix)).toBe(true);
          count++;
        }
      }
      if (q === 3) {
        expect(regular.size).toBe(3);
        expect(count).toBeGreaterThanOrEqual(26);
      } else {
        expect(count).toBe(27);
      }
    },
    240000,
  );
}
