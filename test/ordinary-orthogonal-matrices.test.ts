import { expect, it } from 'vitest';
import { loadOrdinaryCharacterSelector as open } from '../src/ordinary/index.js';
import { ordinaryClassRepresentative as representative } from '../src/ordinary/representatives/index.js';
import { spinCayleyClass, spinCayleyColumn } from '../src/index.js';

type Matrix = readonly (readonly number[])[];
function product(a: Matrix, b: Matrix, p: number) {
  return a.map((row) => row.map((_, j) => row.reduce((s, x, i) => s + x * b[i][j], 0) % p));
}
for (const q of [3, 5, 7, 11] as const) {
  it(
    'recovers all SO9 unipotent component labels in ' + q,
    async () => {
      const s = await open({ kind: 'so-odd', rank: 4 });
      let seen = 0;
      for (const f of s.classes({ limit: 1000 }).items) {
        const mark = f.marks[0];
        if (f.inputs.length !== 0 || f.marks.length !== 1 || mark.kind !== 'block') {
          continue;
        }
        const { gram, unipotent } = representative(s, f.id, q);
        const actual = spinCayleyClass({ fieldSize: q, gram: gram!, unipotent });
        expect(actual.partition).toEqual(mark.partition);
        expect(spinCayleyColumn(actual, (q % 8) as 1 | 3 | 5 | 7).unipotentLabel).toBe(mark.label);
        if (mark.partition.join() === '5,3,1') {
          seen++;
        }
      }
      expect(seen).toBe(4);
    },
    60000,
  );
}
it('covers SO5(3) in disjoint conjugacy orbits using orthogonal reflections', async () => {
  const s = await open({ kind: 'so-odd', rank: 2 });
  const generators = [
    [0, 0, 1, 0, 0],
    [1, 0, 1, 0, 0],
    [0, 1, 1, 0, 0],
    [0, 0, 1, 1, 0],
    [0, 0, 1, 0, 1],
    [1, 0, 0, 0, 1],
  ].map((v) => {
    const dual = [...v].reverse(),
      norm = v.reduce((t, x, i) => t + x * dual[i], 0) % 3;
    return v.map((x, i) => dual.map((y, j) => (Number(i === j) + norm * x * y) % 3));
  });
  const seen = new Set<string>();
  for (const f of s.classes({ limit: 100 }).items) {
    for (const p of s.points(f.id, 3).items) {
      const { matrix } = representative(s, f.id, 3, { key: p.key });
      expect(seen.has(matrix.join()), f.label).toBe(false);
      const queue: Matrix[] = [matrix];
      seen.add(matrix.join());
      for (const x of queue) {
        for (const t of generators) {
          const y = product(t, product(x, t, 3), 3);
          const key = y.join();
          if (!seen.has(key)) {
            seen.add(key);
            queue.push(y);
          }
        }
      }
    }
  }
  expect(seen.size).toBe(51840);
}, 60000);
for (const group of ['SO', 'O', 'GO', 'GSO', 'PSO', 'PGO', 'PO-image', 'PSO-image'] as const) {
  it(
    'preserves the requested scalar on ' + group + '5',
    async () => {
      const s = await open({
        kind: 'orthogonal',
        group,
        dimension: 5,
        form: 'split',
        characteristic: 0,
        qMod4: 1,
      });
      for (const f of s.classes({ limit: 160 }).items) {
        for (const point of s.points(f.id, 5).items) {
          const { matrix, gram, multiplier, determinant } = representative(s, f.id, 5, {
            key: point.key,
          });
          const transpose = matrix.map((_, i) => matrix.map((r) => r[i]));
          const scale = multiplier ?? 1;
          expect(product(transpose, product(gram!, matrix, 5), 5)).toEqual(
            gram!.map((row) => row.map((x) => (x * scale) % 5)),
          );
          expect(determinant ** 2 % 5).toBe(scale);
          if (f.marks.some((m) => m.kind === 'central-scalar' && m.sign === -1)) {
            expect(determinant).toBe(4);
          }
        }
      }
    },
    60000,
  );
}
