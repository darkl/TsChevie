import { harishChandra } from '../src/ordinary/notation/HarishChandra.js';
import { bipartitions } from '../src/unipotent/classical/characters/ClassicalSymbols.js';
import { it, expect } from 'vitest';
import { loadOrdinaryCharacterSelector as open } from '../src/ordinary/index.js';
import {
  formatOrdinaryLabel as format,
  parseOrdinaryLabel as parse,
} from '../src/ordinary/notation/index.js';

it('uses split E6 coordinates also in products and the relative B3 bipartitions of E7', () => {
  expect([26, 27, 28, 29, 30].map((n) => harishChandra('A2+E6', n))).toEqual([
    'D4[1]',
    'D4[eps]',
    'D4[r]',
    'E6[zeta3]',
    'E6[zeta3^2]',
  ]);
  const slots = [67, 66, 64, 61, 69, 65, 68, 62, 70, 63];
  expect(slots.map((n) => harishChandra('E7', n))).toEqual(
    bipartitions(3).map(([a, b]) => 'D4[' + a.join('') + '|' + b.join('') + ']'),
  );
  expect([71, 72, 73, 74, 75, 76].map((n) => harishChandra('E7', n))).toEqual([
    'E6[zeta3].1',
    'E6[zeta3].eps',
    'E6[zeta3^2].1',
    'E6[zeta3^2].eps',
    'E7[-i]',
    'E7[i]',
  ]);
});

it('uses the relative Hecke labels on all 166 ordinary E8 rows', async () => {
  const s = await open({ kind: 'e8', qMod15: 2 });
  const first = s.characters({ limit: 166 }).items;
  const names = first.map((f) => format(s, f.id));
  expect(names.slice(112, 117)).toEqual([
    'E7[-i].eps',
    'E7[-i].1',
    'E7[i].eps',
    'E7[i].1',
    'D4[phi1,0]',
  ]);
  expect(names[118]).toBe("D4[phi1,12'']");
  expect(names[141]).toBe('E6[zeta3].phi1,0');
  expect(names[151]).toBe('E6[zeta3].phi2,1');
  expect(names.slice(-4)).toEqual(['E8[zeta5]', 'E8[i]', 'E8^2[1]', 'E8[1]']);
  expect(new Set(names).size).toBe(166);
  for (const [i, name] of names.entries()) {
    expect(name).not.toMatch(/χ| #/);
    expect(parse(s, 'character', name).family.id).toBe(first[i].id);
    if (i >= 112) {
      expect(parse(s, 'character', first[i].label).canonical).toBe(name);
    }
  }
}, 120000);

it('retains rational Suzuki and SU3 marks on both large Ree branches', async () => {
  for (const mParity of [0, 1] as const) {
    const s = await open({ kind: 'ree-f4', mParity });
    const q = mParity === 0 ? 32 : 8;
    for (const read of [s.characters, s.classes]) {
      const { items } = read({ limit: 100 });
      const names = new Set<string>();
      for (const f of items) {
        const name = format(s, f.id);
        expect(name).not.toMatch(/^[0-9]+:| #|ambient/);
        names.add(name);
        expect(parse(s, f.side, name).family.id).toBe(f.id);
        if (s.multiplicity(f.id, q) !== '0') {
          const p = s.points(f.id, q, { limit: 1 }).items[0];
          expect(parse(s, f.side, format(s, f.id, { point: p.point })).point?.key).toBe(p.key);
        }
      }
      expect(names.size).toBe(51);
    }
    for (const [old, name] of [
      ['1:ambient.F4(a3)_(21)', 'F4(a3)_(21)'],
      ['4:torus.1 {x1,x2}', 'T(P1^2) {x1,x2}'],
      ['5:SU3.regular:1 z3(1)', 'SU3.regular z3(1)'],
      ['10:Suzuki.+ suzuki(+) {x1}', 'Sz[P4+].+ {x1}'],
      ['18:torus.1 {x1}', 'T(P12+) {x1}'],
    ]) {
      expect(parse(s, 'class', old).canonical).toBe(name);
    }
    expect(() => parse(s, 'class', 'F4 q=' + (mParity === 0 ? 8 : 32))).toThrow();
  }
}, 60000);

it('keeps parent orbits, starts and both kinds of Tits signs', async () => {
  const s = await open({ kind: 'tits' });
  for (const read of [s.characters, s.classes]) {
    const names = new Set<string>();
    for (const f of read().items) {
      const name = format(s, f.id);
      expect(name).not.toMatch(/\(\)|^\d+\.| #/);
      names.add(name);
      expect(parse(s, f.side, name).family.id).toBe(f.id);
      const p = s.points(f.id, 2).items[0];
      expect(parse(s, f.side, format(s, f.id, { point: p.point })).point?.key).toBe(p.key);
    }
    expect(names.size).toBe(22);
  }
  expect(parse(s, 'character', '1.phi1,0()/1.^2F4^3[-1]()').canonical).toBe('phi1,0/^2F4^3[-1]');
  expect(parse(s, 'class', '18.1(1) tits-lift(-)').canonical).toBe('T(P12+)(1) tits-lift(-)');
}, 60000);
