import { expect, it } from 'vitest';
import {
  loadOrdinaryCharacterSelector as open,
  type OrdinaryGroup,
} from '../src/ordinary/index.js';
import {
  formatOrdinaryLabel as format,
  parseOrdinaryLabel as parse,
  ordinaryPair,
} from '../src/ordinary/notation/index.js';
const group = { kind: 'gsp', rank: 2, characteristic: 0, qMod4: 1 } as const;
it('expresses the negative regular block by rho alone and derives the square multiplier', async () => {
  const s = await open(group);
  const f = s.classes().items.find((c) => c.label === 'square minus 4(11)')!;
  expect(s.parameters(f.id)).toMatchObject({
    kind: 'similitude',
    free: [1],
    names: ['rho'],
    multiplier: { power: 2, step: 1, choice: 'root' },
  });
  expect(format(s, f.id)).toBe('(1,[4],-rho,+)');
  expect(parse(s, 'class', '(1,[4],-rho,+)').family.id).toEqual(f.id);
  expect(parse(s, 'class', 'gsp/square minus 4(11) #17 {x1,x2}').family.id).toBe(f.id);
  expect(parse(s, 'class', '(1,[4],-\\rho,+)').canonical).toBe('(1,[4],-rho,+)');
  expect(parse(s, 'class', '(1,[4],-ρ,+)').canonical).toBe('(1,[4],-rho,+)');
  const c = parse(s, 'class', '(1,[4],-rho,+) {1} q=5');
  expect(c.point?.point.eigenvalues).toEqual({ mu: '1/2', rho: '1/4' });
  expect(s.fromPoint(f.id, c.point!.point)).toEqual(c.point);
  expect(s.points(f.id, 5).items.map((x) => x.point.eigenvalues)).toEqual([
    { mu: '0', rho: '0' },
    { mu: '1/2', rho: '1/4' },
  ]);
  const row = s.characters().items.find((r) => r.label === '(0 | ) +1[1,1]')!;
  const r = parse(s, 'character', format(s, row.id, { point: s.points(row.id, 5).items[0].point }));
  const pair = ordinaryPair(r, c);
  expect(s.specialize(pair.selection, pair.point!).a.coefficients).toEqual(['0']);
  expect(() => s.fromPoint(f.id, { fieldSize: 5, eigenvalues: { mu: 0, rho: '1/4' } })).toThrow();
  expect(() => s.fromPoint(f.id, { fieldSize: 5, eigenvalues: { mu: 0, rho: '1/2' } })).toThrow();
  expect(() => parse(s, 'class', '(1,[4],-rho,+) {2} q=5')).toThrow();
  expect(() => parse(s, 'class', '(1,[4],-rho,-)')).toThrow();
}, 30000);
for (const kind of ['gsp', 'pgsp', 'psp'] as const) {
  for (const q of [3, 4, 5]) {
    it(
      'recovers both sides of every ' + kind + '4(' + q + ') family from independent points',
      async () => {
        let branch: OrdinaryGroup = { kind, rank: 2, characteristic: 2 };
        if (q !== 4) {
          branch = { kind, rank: 2, characteristic: 0, qMod4: (q % 4) as 1 | 3 };
        }
        const s = await open(branch);
        for (const f of [
          ...s.characters({ limit: 200 }).items,
          ...s.classes({ limit: 200 }).items,
        ]) {
          const page = s.points(f.id, q, { limit: 500 });
          expect(page.nextOffset).toBeNull();
          expect(String(page.items.length), f.label).toBe(s.multiplicity(f.id, q));
          expect(new Set(page.items.map((x) => x.key)).size).toBe(page.items.length);
          expect(format(s, f.id)).not.toContain('#');
          for (const x of page.items) {
            expect(s.replay(x.key)).toEqual(x);
            expect(s.fromParameters(f.id, q, x.parameters)).toEqual(x);
            const label = format(s, f.id, { point: x.point });
            expect(parse(s, f.side, label).point?.key).toEqual(x.key);
          }
        }
      },
      60000,
    );
  }
}
