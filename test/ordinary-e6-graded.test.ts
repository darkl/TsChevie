import { it, expect } from 'vitest';
import { loadOrdinaryCharacterSelector as open } from '../src/ordinary/index.js';
import { ordinaryClassRepresentative as matrix } from '../src/ordinary/representatives/index.js';
import { fixedBorels, predictedFlags } from './ordinary-e6-flags.js';
for (const form of ['split', 'twisted'] as const) {
  it(
    'counts rational Borels on the ' + form + ' E6(a3) packet',
    async () => {
      for (const q of [2, 3, 5] as const) {
        const s = await open({
          kind: 'e6',
          form,
          isogeny: 'adjoint',
          ...(q === 2
            ? { characteristic: 2 as const, qMod3: 2 as const }
            : { characteristic: 0 as const, qMod3: q === 3 ? (0 as const) : (2 as const) }),
        });
        const slots = q === 2 ? [21, 22, 25] : [20, 21, 23];
        let n = 0,
          total = 0;
        for (const f of s.classes({ limit: 1600 }).items) {
          if (f.domain.kind !== 'exceptional-centre' || f.domain.centralizerType !== 'E6') {
            continue;
          }
          total++;
          const i = Number(f.label.slice(1));
          const u = matrix(s, f.id, q).matrix;
          if (!slots.includes(i)) {
            continue;
          }
          expect(fixedBorels(q, form, u), form + ' at ' + q + ', ' + i).toBe(
            predictedFlags(q, form, i),
          );
          n++;
        }
        expect(total).toBe(q === 2 ? 28 : q === 3 ? 27 : 25);
        expect(n).toBe(3);
      }
    },
    120000,
  );
}

it('retains each pure cubic class through the projection, central cover and regular embedding', async () => {
  for (const [form, q] of [
    ['split', 4],
    ['twisted', 2],
  ] as const) {
    for (const isogeny of ['simple', 'simply-connected', 'regular'] as const) {
      const s = await open({
        kind: 'e6',
        form,
        isogeny,
        characteristic: 2,
        qMod3: q === 4 ? 1 : 2,
      });
      const seen = new Set<string>(),
        labels = new Set<string>();
      let total = 0,
        offset: number | null = 0;
      while (offset !== null) {
        const page = s.classes({ limit: 256, offset });
        offset = page.nextOffset;
        for (const f of page.items) {
          if (f.domain.kind !== 'exceptional-centre' || f.domain.centralizerType !== 'E6') {
            continue;
          }
          labels.add(f.label);
          const points = s.points(f.id, q, { limit: 12 }).items;
          expect(points.length).toBe(Number(s.multiplicity(f.id, q)));
          for (const p of points) {
            const x = matrix(s, f.id, q, { key: p.key });
            const t = f.marks.find((m) => m.kind === 'e6-column');
            expect(x.minuscule?.roots?.translation ?? 0).toBe(t?.translation ?? 0);
            seen.add(JSON.stringify(x.matrix));
            total++;
          }
        }
      }
      expect(labels.size).toBe(28);
      expect(seen.size).toBe(total);
      expect(total).toBe(isogeny === 'regular' ? 84 : isogeny === 'simple' ? 44 : 132);
    }
  }
}, 180000);
