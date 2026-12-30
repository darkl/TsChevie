import { it, expect } from 'vitest';
import {
  loadOrdinaryCharacterSelector as open,
  type OrdinaryGroup,
} from '../src/ordinary/index.js';
import {
  ordinaryLabelNodes,
  formatOrdinaryLabel as format,
  parseOrdinaryLabel as parse,
} from '../src/ordinary/notation/index.js';
const spin = { dimension: 5, form: 'split', qMod8: 3 } as const;
const half = { dimension: 8, form: 'split', qMod8: 3, quotient: 0 } as const;
const cases: OrdinaryGroup[] = [
  { kind: 'spin', ...spin },
  { kind: 'omega', ...spin },
  { kind: 'pomega', ...spin },
  { kind: 'gspin', ...spin },
  { kind: 'regular-spin', dimension: 6, form: 'nonsplit', qMod8: 3 },
  { kind: 'half-spin-image', ...half },
  { kind: 'half-spin', ...half, volume: 1, coveringSign: -1 },
  { kind: 'spin', ...spin, qMod8: 5 },
  { kind: 'pomega', ...spin, dimension: 6, qMod8: 5 },
];
for (const group of cases) {
  const q = 'qMod8' in group && group.qMod8 === 5 ? 5 : 3;
  it(
    'enumerates ' + group.kind + ' over ' + q,
    async () => {
      const s = await open(group);
      for (const f of [
        ...s.classes({ limit: 1000 }).items,
        ...s.characters({ limit: 1000 }).items,
      ]) {
        if (
          f.marks.some(
            (m) => m.kind === 'restriction' && 'residual' in m.row && m.row.residual !== undefined,
          )
        ) {
          expect(ordinaryLabelNodes(s, f.id).some((n) => n.kind === 'symbol')).toBe(true);
        }
        if (f.domain.kind === 'four-sets' && f.domain.nonlifting?.fixed !== undefined) {
          expect(
            ordinaryLabelNodes(s, f.id).some((n) => n.kind === 'fixed' && n.root === '~1'),
          ).toBe(true);
        }
        const page = s.points(f.id, q, { limit: 1000 });
        expect(page.nextOffset).toBeNull();
        expect(String(page.items.length), f.label).toBe(s.multiplicity(f.id, q));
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
