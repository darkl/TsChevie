import { it, expect } from 'vitest';
import {
  loadOrdinaryCharacterSelector as open,
  type OrdinaryOrthogonalGroup,
} from '../src/ordinary/index.js';
import {
  formatOrdinaryLabel as format,
  parseOrdinaryLabel as parse,
} from '../src/ordinary/notation/index.js';

for (const group of ['SO', 'O', 'GSO', 'GO', 'PSO', 'PGO', 'PSO-image', 'PO-image'] as const) {
  for (const [q, dimension, form] of [
    [3, 4, 'split'],
    [4, 4, 'nonsplit'],
    [5, 4, 'nonsplit'],
    [3, 5, 'split'],
  ] as const) {
    it(
      'enumerates ' + group + ' ' + form + ' ' + dimension + ' over ' + q,
      async () => {
        let options: OrdinaryOrthogonalGroup = {
          kind: 'orthogonal',
          dimension,
          group,
          form,
          characteristic: 2,
        };
        if (q !== 4) {
          options = {
            kind: 'orthogonal',
            dimension,
            group,
            form,
            characteristic: 0,
            qMod4: (q % 4) as 1 | 3,
          };
        }
        const s = await open(options);
        for (const f of [
          ...s.classes({ limit: 400 }).items,
          ...s.characters({ limit: 400 }).items,
        ]) {
          const page = s.points(f.id, q, { limit: 1000 });
          expect(page.nextOffset).toBeNull();
          expect(String(page.items.length), f.label).toBe(s.multiplicity(f.id, q));
          expect(new Set(page.items.map((p) => p.key)).size).toBe(page.items.length);
          for (const item of page.items) {
            expect(s.replay(item.key)).toEqual(item);
            expect(parse(s, f.side, format(s, f.id, { point: item.point })).point?.key).toBe(
              item.key,
            );
          }
        }
      },
      60000,
    );
  }
}
