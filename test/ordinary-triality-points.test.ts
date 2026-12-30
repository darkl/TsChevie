import { it, expect } from 'vitest';
import { loadOrdinaryCharacterSelector as open } from '../src/ordinary/index.js';
import {
  formatOrdinaryLabel as format,
  parseOrdinaryLabel as parse,
  ordinaryPair,
} from '../src/ordinary/notation/index.js';
for (const [isogeny, characteristic, orientation] of [
  ['regular', 2, 'forward'],
  ['adjoint', 0, 'forward'],
  ['simply-connected', 2, 'inverse'],
] as const) {
  it(
    'triality points ' + isogeny,
    async () => {
      const s = await open({ kind: 'triality', isogeny, characteristic, orientation });
      const q = characteristic === 2 ? 2 : 3;
      const classes = s.classes({ limit: 100 }).items,
        rows = s.characters({ limit: 100 }).items;
      for (const f of [...classes, ...rows]) {
        const page = s.points(f.id, q, { limit: 1000 });
        expect(page.nextOffset).toBeNull();
        expect(String(page.items.length), f.side + ' ' + f.series + ' ' + f.label).toBe(
          s.multiplicity(f.id, q),
        );
        expect(new Set(page.items.map((i) => i.key)).size).toBe(page.items.length);
        for (const item of page.items) {
          expect(s.replay(item.key)).toEqual(item);
          expect(parse(s, f.side, format(s, f.id, { point: item.point })).point?.key).toBe(
            item.key,
          );
        }
      }
      const column = classes[0],
        row = rows[0];
      const display = (id: string) =>
        format(s, id, { point: s.points(id, q, { limit: 1 }).items[0].point });
      const pair = ordinaryPair(
        parse(s, 'character', display(row.id)),
        parse(s, 'class', display(column.id)),
      );
      expect(() => s.specialize(pair.selection, pair.point!)).not.toThrow();
    },
    60000,
  );
}
