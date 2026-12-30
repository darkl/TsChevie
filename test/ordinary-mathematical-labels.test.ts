import { it, expect } from 'vitest';
import {
  loadOrdinaryCharacterSelector as open,
  type OrdinaryGroup,
} from '../src/ordinary/index.js';
import {
  formatOrdinaryLabel as format,
  parseOrdinaryLabel as parse,
  ordinaryLabelNodes,
} from '../src/ordinary/notation/index.js';

const spin = { dimension: 5, form: 'split', qMod8: 3 } as const;
const half = { dimension: 8, form: 'split', qMod8: 3, quotient: 0 } as const;
const cases: OrdinaryGroup[] = [
  { kind: 'sp', rank: 2, characteristic: 2 },
  { kind: 'so-odd', rank: 2 },
  {
    kind: 'torus',
    frobenius: [
      [0, 1],
      [1, 0],
    ],
  },
  { kind: 'plane', group: 'O', form: 'split', qMod4: 1 },
  { kind: 'suzuki' },
  { kind: 'ree-g2', mParity: 0 },
  { kind: 'ree-f4', mParity: 0 },
  { kind: 'tits' },
  { kind: 'triality', isogeny: 'adjoint', characteristic: 0 },
  { kind: 'g2', characteristic: 0, qMod3: 1 },
  { kind: 'f4', qMod12: 1 },
  { kind: 'e6', form: 'twisted', isogeny: 'adjoint', characteristic: 2, qMod3: 2 },
  { kind: 'e7', isogeny: 'simply-connected', characteristic: 2, qMod3: 2 },
  { kind: 'e8', qMod15: 2 },
  { kind: 'spin', ...spin },
  { kind: 'omega', ...spin },
  { kind: 'pomega', ...spin },
  { kind: 'gspin', ...spin },
  { kind: 'regular-spin', dimension: 6, form: 'nonsplit', qMod8: 3 },
  { kind: 'half-spin-image', ...half },
  { kind: 'half-spin', ...half, volume: 1, coveringSign: -1 },
];
for (const group of ['SO', 'O', 'GSO', 'GO', 'PSO', 'PGO', 'PSO-image', 'PO-image'] as const) {
  cases.push({
    kind: 'orthogonal',
    group,
    dimension: 4,
    form: 'split',
    characteristic: 0,
    qMod4: 1,
  });
}
for (const group of cases) {
  it(
    'parses the mathematical atoms for ' + group.kind + ('group' in group ? ' ' + group.group : ''),
    async () => {
      const s = await open(group);
      let limit = 80;
      if (['e6', 'e7', 'e8', 'half-spin', 'half-spin-image', 'regular-spin'].includes(group.kind)) {
        limit = 5;
      }
      for (const read of [s.classes, s.characters]) {
        const seen = new Set<string>();
        for (const f of read({ limit }).items) {
          const text = format(s, f.id);
          expect(seen.has(text), text).toBe(false);
          seen.add(text);
          const parsed = parse(s, f.side, text);
          expect(parsed.family.id).toBe(f.id);
          expect(parsed.nodes).toEqual(ordinaryLabelNodes(s, f.id));
          expect(parsed.canonical).toBe(text);
          expect(text).not.toMatch(/ #\d+/);
        }
      }
    },
    120000,
  );
}

it('spells the Weyl labels of the E8 identity series without chamber numbers', async () => {
  const s = await open({ kind: 'e8', qMod15: 2 });
  const rows = s.characters({ limit: 112 }).items;
  const names = rows.map((f) => format(s, f.id));
  expect(names.slice(0, 4)).toEqual(['phi1,0', 'phi1,120', 'phi28,8', 'phi28,68']);
  expect(names.every((n) => /^phi\d+,\d+$/.test(n))).toBe(true);
  expect(new Set(names).size).toBe(112);
  for (const [i, n] of names.entries()) {
    expect(parse(s, 'character', n).family.id).toBe(rows[i].id);
  }
  expect(format(s, s.classes().items[0].id)).toBe('A0:1');
}, 60000);

it('uses a Weyl return word in a regular F4 torus spelling', async () => {
  const s = await open({ kind: 'f4', qMod12: 5 });
  const f = s.classes().items[0];
  expect(format(s, f.id)).toBe('T(1) {x1,x2,x3,x4}');
  expect(parse(s, 'class', 'T(1) {x1,x2,x3,x4}').family.id).toBe(f.id);
}, 60000);
