import { it, expect } from 'vitest';
import {
  loadOrdinaryCharacterSelector as open,
  type OrdinaryGroup,
} from '../src/ordinary/index.js';
import {
  formatOrdinaryLabel as format,
  parseOrdinaryLabel as parse,
  ordinaryPair,
} from '../src/ordinary/notation/index.js';

const cases: readonly [OrdinaryGroup, number][] = [
  [{ kind: 'e6', form: 'twisted', isogeny: 'adjoint', characteristic: 2, qMod3: 2 }, 2],
  [{ kind: 'e7', isogeny: 'regular', characteristic: 2, qMod3: 1 }, 4],
  [{ kind: 'e8', qMod15: 2 }, 2],
];
for (const [group, q] of cases) {
  it(
    'replays both sides of the first ' + group.kind + ' centres',
    async () => {
      const s = await open(group);
      const rows = s.characters({ limit: 100 }).items,
        classes = s.classes({ limit: 100 }).items;
      const seen = new Set<string>();
      for (const f of [...rows, ...classes]) {
        const key = f.side + '/' + f.series;
        if (seen.has(key)) {
          continue;
        }
        seen.add(key);
        const page = s.points(f.id, q, { limit: 1000 });
        expect(String(page.items.length), f.series).toBe(s.multiplicity(f.id, q));
        expect(new Set(page.items.map((x) => x.key)).size).toBe(page.items.length);
        for (const item of page.items.slice(0, 4)) {
          expect(s.replay(item.key)).toEqual(item);
          expect(parse(s, f.side, format(s, f.id, { point: item.point })).point?.key).toBe(
            item.key,
          );
        }
      }
      function show(read: typeof s.classes) {
        let offset: number | null = 0;
        while (offset !== null) {
          const page = read({ offset, limit: 100 });
          const chosen = page.items.find((x) => s.multiplicity(x.id, q) !== '0');
          if (chosen !== undefined) {
            const point = s.points(chosen.id, q, { limit: 1 }).items[0].point;
            return format(s, chosen.id, { point });
          }
          offset = page.nextOffset;
        }
        throw new Error('No rational family');
      }
      const pair = ordinaryPair(
        parse(s, 'character', show(s.characters)),
        parse(s, 'class', show(s.classes)),
      );
      expect(pair.point?.fieldSize).toBe(String(q));
      // Browsing the E8 identity series does not require the full Green table.
      if (group.kind !== 'e8') {
        expect(() => s.specialize(pair.selection, pair.point!)).not.toThrow();
      }
    },
    120000,
  );
}
