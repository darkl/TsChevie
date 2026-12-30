import { it, expect } from 'vitest';
import { loadOrdinaryCharacterSelector as open } from '../src/ordinary/index.js';
import { ordinaryClassRepresentative as matrix } from '../src/ordinary/representatives/index.js';
import { oddE7Green } from '../src/unipotent/class-functions/irreducible/e7/odd/Green.js';
import { fixedBorels } from './ordinary-e6-flags.js';
for (const q of [3, 5] as const) {
  it(
    'checks every adjoint E7 unipotent class at ' + q,
    async () => {
      const s = await open({ kind: 'e7', characteristic: 0, qMod12: q, isogeny: 'adjoint' });
      const table = oddE7Green({ qMod12: q });
      const row = table.green[table.torusOrders.findIndex((t) => t.evaluate(2).toBigInt() === 1n)];
      const seen = new Set<string>();
      let offset: number | null = 0,
        counts = 0;
      while (offset !== null) {
        const page = s.classes({ limit: 256, offset });
        offset = page.nextOffset;
        for (const f of page.items) {
          const d = f.domain;
          if (
            d.kind !== 'exceptional-centre' ||
            d.centralizerType !== 'E7' ||
            s.multiplicity(f.id, q) === '0'
          ) {
            continue;
          }
          const x = matrix(s, f.id, q);
          seen.add(JSON.stringify(x.unipotent));
          const [name, j] = f.label.split(':');
          if (q === 3 && (name === 'E6' || name === 'E7')) {
            expect(x.minuscule?.roots?.descent?.power ?? 0).toBe(Number(j));
          }
          if (name === 'E7(a3)' || (q === 3 && name === 'E7(a4)')) {
            const index = table.marks.findIndex((t) => t.label === f.label);
            expect(BigInt(fixedBorels(q, 'split', x.unipotent)), f.label).toBe(
              row[index].evaluate(q).toBigInt(),
            );
            counts++;
          }
        }
      }
      expect(counts).toBe(q === 3 ? 4 : 2);
      expect(seen.size).toBe(q === 3 ? 64 : 60);
    },
    240000,
  );
}
