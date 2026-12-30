import { it, expect } from 'vitest';
import { fields } from '../src/ordinary/representatives/Field.js';
import { loadOrdinaryCharacterSelector as open } from '../src/ordinary/index.js';
import { ordinaryClassRepresentative as matrix } from '../src/ordinary/representatives/index.js';
import { matrices, identity, equal } from '../src/ordinary/representatives/Matrix.js';

it('retains the compatible primitive polynomial without aliasing data between constructions', () => {
  const expected = [2, 0, 1, 1, 0, 2, 0, 0, 0, 0, 0, 0, 1];
  const a = fields(3, false).over(12),
    b = fields(3, false).over(12);
  expect(a.data.tower[0].polynomial).toEqual(expected);
  expect(a.data).toEqual(b.data);
  expect(a.data.tower[0].polynomial).not.toBe(b.data.tower[0].polynomial);
  // Different entry-field frames with the same cardinality.
  const x = fields(4, true).over(2),
    y = fields(16, false).over(2);
  expect(x.size).toBe(y.size);
  expect(x.data.tower.length).toBe(3);
  expect(y.data.tower.length).toBe(2);
  for (const [q, unitary, E] of [
    [4, true, x],
    [16, false, y],
  ] as const) {
    const f = fields(q, unitary);
    expect(E.pow(E.generator, 17)).toBe(f.base.generator);
    expect(f.over(2).data).toEqual(E.data);
  }
});

it('constructs the fifty distinct Coxeter-torus classes of F4(5) in the same field frame', async () => {
  const s = await open({ kind: 'f4', qMod12: 5 });
  const f = s.classes({ limit: 500 }).items.find((f) => f.series === 'T:s0s1s2s3')!;
  const points = s.points(f.id, 5, { limit: 100 }).items;
  expect(points.length).toBe(50);
  const seen = new Set<string>(),
    a = matrices(fields(5, false).base);
  for (const p of points) {
    const x = matrix(s, f.id, 5, { key: p.key });
    expect(equal(a.power(x.matrix, 601n), identity(26))).toBe(true);
    seen.add(x.natural!.steinberg!.join());
  }
  expect(seen.size).toBe(50);
  // Compare with the first compatible polynomial from the full search.
  expect(fields(5, false).over(12).data.tower[0].polynomial).toEqual([
    2, 4, 2, 2, 4, 0, 4, 3, 0, 0, 0, 0, 1,
  ]);
}, 120000);
