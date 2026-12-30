import { it, expect } from 'vitest';
import {
  loadOrdinaryCharacterSelector as open,
  type OrdinaryE6Group,
} from '../src/ordinary/index.js';
import {
  formatOrdinaryLabel as format,
  parseOrdinaryLabel as parse,
} from '../src/ordinary/notation/index.js';

const branches: [OrdinaryE6Group, number, string[]][] = [
  [
    { kind: 'e6', form: 'twisted', isogeny: 'adjoint', characteristic: 2, qMod3: 2 },
    2,
    ['D4(a1):(123)', 'D4(a1):(12)', 'D4:+', 'E6:+', 'E6:-'],
  ],
  [
    { kind: 'e6', form: 'split', isogeny: 'adjoint', characteristic: 0, qMod3: 0 },
    3,
    ['D4(a1):(12)', 'D4(a1):(123)', 'D4', 'E6 reg(1)', 'E6 reg(2)'],
  ],
  [
    { kind: 'e6', form: 'split', isogeny: 'adjoint', characteristic: 0, qMod3: 2 },
    5,
    ['D4(a1):(12)', 'D4(a1):(123)', 'D4', 'E6(a1)', 'E6'],
  ],
];
it('uses Bala–Carter names and retains numbered E6 column aliases on every prime branch', async () => {
  for (const [g, q, fixture] of branches) {
    const s = await open(g);
    const pure = s
      .classes({ limit: 1000 })
      .items.filter(
        (f) => f.domain.kind === 'exceptional-centre' && f.domain.centralizerType === 'E6',
      );
    const names = pure.map((f) => format(s, f.id));
    expect(new Set(names).size).toBe(pure.length);
    expect(names.slice(0, 4)).toEqual(['A0', 'A1', '2A1', '3A1']);
    expect([names[13], names[14], names[16], ...names.slice(-2)]).toEqual(fixture);
    for (const [i, name] of names.entries()) {
      const f = pure[i],
        mark = f.marks.find((t) => t.kind === 'e6-column');
      let old = f.label;
      if (mark?.regular !== undefined) {
        old += ' reg(' + mark.regular + ')';
      }
      expect(parse(s, 'class', old).canonical).toBe(name);
      expect(parse(s, 'class', name).family.id).toBe(f.id);
      const p = s.points(f.id, q).items[0];
      expect(parse(s, 'class', format(s, f.id, { point: p.point })).point?.key).toBe(p.key);
    }
  }
}, 120000);

it('preserves local systems and scalar lifts in the odd E7 catalogue', async () => {
  const s = await open({ kind: 'e7', characteristic: 0, qMod12: 3, isogeny: 'regular' });
  const seen = new Set<string>();
  let offset: number | null = 0;
  while (offset !== null) {
    const page = s.classes({ offset, limit: 256 });
    offset = page.nextOffset;
    for (const f of page.items) {
      const d = f.domain;
      if (d.kind !== 'exceptional-centre' || d.centralizerType !== 'E7') {
        continue;
      }
      const name = format(s, f.id);
      expect(name).not.toMatch(/ #|:[012]\b| l\(0\)/);
      expect(parse(s, 'class', name).family.id).toBe(f.id);
      expect(parse(s, 'class', name.replace(name.split(' ')[0], f.label + ' l(0)')).family.id).toBe(
        f.id,
      );
      seen.add(name.split(' ')[0]);
    }
  }
  expect(seen.size).toBe(64);
  expect(seen.has('E7(a5):[123]')).toBe(true);
  expect(seen.has('E7:z3(2)')).toBe(true);
}, 180000);
it('translates the even E7 subsystem names and signed origins without losing previous links', async () => {
  const s = await open({ kind: 'e7', characteristic: 2, qMod3: 2, isogeny: 'adjoint' });
  const seen = new Set<string>();
  let offset: number | null = 0;
  while (offset !== null) {
    const page = s.classes({ limit: 256, offset });
    offset = page.nextOffset;
    for (const f of page.items) {
      if (f.domain.kind !== 'exceptional-centre' || f.domain.centralizerType !== 'E7') {
        continue;
      }
      const name = format(s, f.id);
      expect(name).not.toMatch(/ #[0-9]|:1$|:y/);
      expect(parse(s, 'class', f.label).family.id).toBe(f.id);
      expect(parse(s, 'class', name).family.id).toBe(f.id);
      const p = s.points(f.id, 2).items[0];
      expect(parse(s, 'class', format(s, f.id, { point: p.point })).point?.key).toBe(p.key);
      seen.add(name);
    }
  }
  expect(seen.size).toBe(72);
  for (const name of [
    'A0',
    'A1',
    'D4:+',
    'D4:-',
    'A6:-',
    'E6(a3):+',
    'E7(a4)',
    'E7(a5):[123]',
    'E7:z4(2)',
  ]) {
    expect(seen.has(name), name).toBe(true);
  }
}, 180000);
