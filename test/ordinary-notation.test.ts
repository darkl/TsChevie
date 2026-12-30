import { it, expect } from 'vitest';
import {
  loadOrdinaryCharacterSelector as open,
  type OrdinaryGroup,
} from '../src/ordinary/index.js';
import {
  parseOrdinaryLabel as parse,
  formatOrdinaryLabel as format,
  ordinaryPair,
} from '../src/ordinary/notation/index.js';

it('parses Green tuples through both linear and unitary selectors, transposing only the row', async () => {
  for (const kind of ['gl', 'gu'] as const) {
    const s = await open({ kind, dimension: 3 });
    const r = parse(s, 'character', '(2, [1], \\theta), (1, [1], a)');
    expect(r.canonical).toBe('(1,[1],a),(2,[1],\\theta)');
    const a = parse(s, 'character', '(1,[3])');
    const b = parse(s, 'class', '(1,[3])');
    expect(a.family.label).toBe('1:[1,1,1]');
    expect(b.family.label).toBe('1:[3]');
    expect(s.expression(ordinaryPair(a, b).selection).degree.terms[0].twicePower).toBe(6);
    expect(() => parse(s, 'character', '(1,[3],\\href)')).toThrow();
    expect(() => parse(s, 'class', '(1,[1],a),(2,[1],a)')).toThrow();
    expect(() => parse(s, 'class', '(1,[1])')).toThrow();
  }
});

it('keeps ratios distinct from starts and rejects assignments to an eliminated slot', async () => {
  const s = await open({ kind: 'sl', dimension: 2, fieldIndex: 4 });
  const r = parse(s, 'character', '(1,[1],1),(1,[1]) q=5');
  expect(r.point?.point.character).toEqual(['0', '3']);
  expect(() => parse(s, 'character', '(1,[1],a),(1,[1],b)')).toThrow(/dependent/);
  const c = parse(s, 'class', '(1,[1]) h=2 r=0 q=5');
  const pair = ordinaryPair(r, c);
  expect(pair.point?.central?.extension).toBe(1);
  expect(s.specialize(pair.selection, pair.point!).a.coefficients).toEqual(['0']);
  expect(() => parse(s, 'class', '(1,[2]) j=0/2 q=5')).toThrow(/root/);
});

const examples: readonly [OrdinaryGroup, number?][] = [
  [{ kind: 'type-a', form: 'linear', dimension: 4, kernelOrder: 2, fieldIndex: 2 }, 3],
  [{ kind: 'psu', dimension: 3, fieldIndex: 6 }, 5],
  [
    {
      kind: 'type-a',
      form: 'unitary',
      dimension: 2,
      kernelOrder: 2,
      fieldIndex: 4,
      kernelCoordinates: [1],
      frobenius: [[-1]],
    },
    3,
  ],
  [{ kind: 'sp', rank: 2, characteristic: 0 }, 5],
  [
    {
      kind: 'torus',
      frobenius: [
        [0, -1],
        [1, -1],
      ],
    },
    3,
  ],
  [{ kind: 'gsp', rank: 2, characteristic: 0, qMod4: 1 }],
  [{ kind: 'orthogonal', group: 'SO', form: 'split', dimension: 4, characteristic: 0, qMod4: 1 }],
  [{ kind: 'g2', characteristic: 0, qMod3: 2 }],
  [{ kind: 'suzuki' }],
  [{ kind: 'spin', dimension: 5, form: 'split', qMod8: 3 }],
];
for (const [group, q] of examples) {
  it(
    'round trips ' + group.kind + ' on both sides including all available marks',
    async () => {
      const s = await open(group);
      for (const f of [...s.characters({ limit: 120 }).items, ...s.classes({ limit: 120 }).items]) {
        const name = format(s, f.id);
        const text = new URLSearchParams(new URLSearchParams({ name }).toString()).get('name')!;
        const read = parse(s, f.side, text);
        expect(read.family.id).toBe(f.id);
        expect(read.canonical).toBe(name);
        if (q === undefined) {
          continue;
        }
        for (const { point, key } of s.points(f.id, q, { limit: 3 }).items) {
          const label = format(s, f.id, { point });
          const parsed = parse(s, f.side, label);
          expect(parsed.point?.key).toBe(key);
          expect(parsed.canonical).toBe(label);
        }
      }
    },
    30000,
  );
}
