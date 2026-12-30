import { expect, it } from 'vitest';
import {
  loadOrdinaryCharacterSelector as open,
  type OrdinaryFamily,
  type OrdinaryGroup,
} from '../src/ordinary/index.js';

function split(f: OrdinaryFamily) {
  return f.domain.kind === 'determinant' && f.domain.order === 1 && f.domain.slots.length === 2;
}

it('distinguishes the SL2 ratio from the compatible restricted lift', async () => {
  const sl = await open({ kind: 'sl', dimension: 2, fieldIndex: 4 });
  const r = sl.characters().items.find(split)!;
  const c = sl.classes().items.find(split)!;
  expect(sl.parameters(r.id)).toMatchObject({
    kind: 'determinant',
    method: 'common-twist',
    pivot: 1,
    free: [0],
    interchangeable: [[0, 1]],
    excludePowers: [2],
    inversion: true,
  });
  expect(sl.parameters(c.id)).toMatchObject({
    method: 'determinant',
    free: [0],
    target: { exponent: 0 },
    excludePowers: [4],
  });
  const point = sl.fromParameters(r.id, 5, { values: [1] });
  expect(point.point).toMatchObject({ character: ['0', '3'], central: { extension: 1 } });
  expect(sl.fromPoint(r.id, { fieldSize: 5, character: [0, 3] })).toEqual(point);
  expect(() => sl.fromPoint(r.id, { fieldSize: 5, character: [1, 0] })).toThrow(/extension/);
  expect(sl.fromParameters(r.id, 5, { values: [3] })).toEqual(point);
  expect(sl.fromParameters(c.id, 13, { values: [1] }).point.classCoordinates).toEqual(['1', '11']);
  expect(() => sl.fromParameters(r.id, 5, { values: [2] })).toThrow(/stabilizer/);
  const jordan = sl.classes().items.find((f) => f.label.startsWith('1:[2]'))!;
  const selection = { characterId: r.id, classId: jordan.id };
  expect(
    sl.specialize(selection, { ...point.point, classCoordinates: [0] }).a.coefficients,
  ).toEqual(['1']);
  expect(() =>
    sl.specialize(selection, { fieldSize: 5, character: [1, 0], classCoordinates: [0] }),
  ).toThrow(/extension/);
});

it('expands every compressed slot and keeps the same root and signed Frobenius', async () => {
  const sl = await open({ kind: 'sl', dimension: 2, fieldIndex: 4 });
  const c = sl
    .classes()
    .items.find(
      (f) =>
        f.domain.kind === 'determinant' && f.domain.order === 2 && f.domain.slots[0].residue === 0,
    )!;
  const r = sl.characters().items.find(split)!;
  const plan = sl.parameters(c.id);
  expect(plan).toMatchObject({
    kind: 'determinant',
    sign: -1,
    free: [],
    expansion: [
      { name: 'x1', slot: 0, copy: 0, shift: '0', step: 1 },
      { name: 'x2', slot: 0, copy: 1, shift: '1/2', step: 1 },
    ],
  });
  expect(sl.fromParameters(c.id, 5, { values: [] }).point.classCoordinates).toEqual(['2']);
  const { value } = sl.expression({ characterId: r.id, classId: c.id });
  if (value.kind !== 'generic' || plan.kind !== 'determinant') {
    throw new Error('Expected a determinant sum');
  }
  expect(
    value.terms.items.map(
      (t) =>
        t.phase.kind === 'determinant' &&
        t.phase.arguments.map((x) => x.kind === 'eigenvalue' && x.name),
    ),
  ).toEqual([
    ['x1', 'x2'],
    ['x2', 'x1'],
  ]);
  const su = await open({ kind: 'su', dimension: 3, fieldIndex: 6 });
  const mixed = su.characters().items.find((f) => f.label.startsWith('1:[1]@0 | 2:'))!;
  expect(su.parameters(mixed.id)).toMatchObject({
    pivot: 0,
    free: [1],
    expansion: [{ step: -1 }, { step: -1, period: 2 }],
  });
  const cubic = su
    .characters()
    .items.find((f) => f.domain.kind === 'determinant' && f.domain.slots.length === 3)!;
  expect(su.parameters(cubic.id)).toMatchObject({ free: [0, 1] });
});

it('pages and reopens both central extensions over F3, including the sign on a nonlifting class', async () => {
  const group = {
    kind: 'type-a',
    form: 'linear',
    dimension: 4,
    kernelOrder: 2,
    fieldIndex: 2,
  } as const;
  const t = await open(group);
  const r = t.characters({ limit: 100 }).items.find((f) => f.label === '1:[4]@0 constituent 0/1')!;
  const c = t
    .classes({ limit: 100 })
    .items.find((f) => f.label === '1:[1]@0 | 1:[1]@0 | 2:[1]@0 obstruction 1 mark 0/1')!;
  expect(t.parameters(c.id)).toMatchObject({ target: { exponent: 2, obstruction: 1 } });
  const col = t.fromPoint(c.id, { fieldSize: 3, classCoordinates: [0, 1, 1] });
  const rows = t.points(r.id, 3).items.filter((x) => x.point.character?.join() === '0');
  expect(rows.map((x) => x.point.central?.extension)).toEqual([0, 1]);
  const reopened = await open(group);
  expect(rows.map((x) => reopened.replay(x.key))).toEqual(rows);
  expect(
    rows.map(
      (x) =>
        t.specialize(
          { characterId: r.id, classId: c.id },
          { ...x.point, classCoordinates: col.point.classCoordinates! },
        ).a.coefficients,
    ),
  ).toEqual([['1'], ['-1']]);
  expect(() => t.fromPoint(r.id, { fieldSize: 3, character: [0] })).toThrow(/extension/);
  expect(() => t.fromParameters(r.id, 3, { values: [], central: { extension: 0 } })).toThrow(
    /root/,
  );
});

const samples: readonly [OrdinaryGroup, number][] = [
  [{ kind: 'gl', dimension: 4 }, 3],
  [{ kind: 'gu', dimension: 4 }, 3],
  [{ kind: 'sp', rank: 2, characteristic: 0 }, 5],
  [{ kind: 'so-odd', rank: 2 }, 3],
  [{ kind: 'sp', rank: 2, characteristic: 2 }, 4],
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
  [{ kind: 'sl', dimension: 3, fieldIndex: 6 }, 7],
  [{ kind: 'su', dimension: 3, fieldIndex: 6 }, 5],
  [{ kind: 'psl', dimension: 3, fieldIndex: 3 }, 4],
  [{ kind: 'psu', dimension: 3, fieldIndex: 6 }, 5],
  [{ kind: 'pgl', dimension: 3, fieldIndex: 3 }, 4],
  [{ kind: 'pgu', dimension: 3, fieldIndex: 6 }, 5],
  [{ kind: 'type-a', dimension: 4, form: 'linear', kernelOrder: 2, fieldIndex: 2 }, 3],
  [
    {
      kind: 'type-a',
      dimension: 2,
      form: 'unitary',
      kernelOrder: 2,
      fieldIndex: 4,
      kernelCoordinates: [1],
      frobenius: [[-1]],
    },
    3,
  ],
];
for (const [group, q] of samples) {
  it(
    'round trips every ' + group.kind + ' family at ' + q,
    async () => {
      const s = await open(group);
      for (const f of [...s.classes({ limit: 500 }).items, ...s.characters({ limit: 500 }).items]) {
        const keys = new Set<string>();
        let offset: number | null = 0;
        do {
          const page = s.points(f.id, q, { offset, limit: 3 });
          for (const x of page.items) {
            expect(s.fromParameters(f.id, q, x.parameters)).toEqual(x);
            expect(s.fromPoint(f.id, x.point)).toEqual(x);
            keys.add(x.key);
          }
          offset = page.nextOffset;
        } while (offset !== null);
        expect(String(keys.size), f.label).toBe(s.multiplicity(f.id, q));
      }
    },
    30000,
  );
}
