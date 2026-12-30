import { expect, it } from 'vitest';
import {
  loadOrdinaryCharacterSelector as open,
  type OrdinaryGroup,
} from '../src/ordinary/index.js';
import { formatOrdinaryLabel, parseOrdinaryLabel } from '../src/ordinary/notation/index.js';
const cases: readonly [OrdinaryGroup, number][] = [
  [{ kind: 'plane', group: 'SO', form: 'split' }, 7],
  [{ kind: 'suzuki' }, 8],
  [{ kind: 'ree-g2', mParity: 0 }, 3],
  [{ kind: 'ree-f4', mParity: 0 }, 2],
  [{ kind: 'g2', characteristic: 0, qMod3: 2 }, 5],
  [{ kind: 'tits' }, 2],
];
for (const [group, q] of cases) {
  it(
    'quotients every ' + group.kind + ' torus at ' + q,
    async () => {
      const s = await open(group);
      for (const f of [...s.classes({ limit: 500 }).items, ...s.characters({ limit: 500 }).items]) {
        const page = s.points(f.id, q, { limit: 300 });
        expect(page.nextOffset).toBeNull();
        expect(String(page.items.length), f.series + '/' + f.label).toBe(s.multiplicity(f.id, q));
        for (const x of page.items) {
          expect(s.replay(x.key)).toEqual(x);
          const text = formatOrdinaryLabel(s, f.id, { point: x.point });
          expect(parseOrdinaryLabel(s, f.side, text).point).toEqual(x);
        }
      }
    },
    60000,
  );
}
it('allows F4 normalizers to exchange charts and preserves chart selection in URLs', async () => {
  const s = await open({ kind: 'f4', qMod12: 5 });
  const f = s
    .classes({ limit: 500 })
    .items.find(
      (c) =>
        c.domain.kind === 'smith' &&
        c.domain.centralizerType === 'A2+~A2' &&
        c.domain.charts.length === 2,
    )!;
  const page = s.points(f.id, 5);
  expect(page.items).toHaveLength(1);
  expect(s.fromParameters(f.id, 5, { values: [], chart: 1 })).toEqual(page.items[0]);
  const label = formatOrdinaryLabel(s, f.id, { point: page.items[0].point });
  expect(parseOrdinaryLabel(s, 'class', label).point).toEqual(page.items[0]);
}, 60000);
