import { it, expect } from 'vitest';
import { loadOrdinaryCharacterSelector as open } from '../src/ordinary/index.js';
import { ordinaryClassRepresentative as matrix } from '../src/ordinary/representatives/index.js';

const cases: readonly [number[][], number, number][] = [
  [[], 0, 1],
  [
    [
      [1, 0],
      [0, 1],
    ],
    2,
    4,
  ],
  [
    [
      [0, 1],
      [1, 0],
    ],
    2,
    8,
  ],
  [
    [
      [-1, 1],
      [0, 1],
    ],
    3,
    8,
  ],
  [
    [
      [0, -1],
      [1, -1],
    ],
    3,
    13,
  ],
  [
    [
      [0, -1],
      [1, 0],
    ],
    4,
    10,
  ],
];
for (const [frobenius, degree, count] of cases) {
  it(
    'represents the torus in the coordinate-weight orbits of ' + JSON.stringify(frobenius),
    async () => {
      const s = await open({ kind: 'torus', frobenius });
      const f = s.classes().items[0];
      const points = s.points(f.id, 3, { limit: 200 }).items;
      const values = points.map((p) => matrix(s, f.id, 3, { key: p.key }));
      expect(new Set(values.map((v) => JSON.stringify(v.matrix))).size).toBe(count);
      for (const a of values) {
        expect(a.matrix).toHaveLength(degree);
        expect(a.matrix).toEqual(a.semisimple);
        if (count === 13) {
          expect(a.determinant).toBe(1);
        }
        for (const b of values) {
          const left = a.point.point.classCoordinates!,
            right = b.point.point.classCoordinates!;
          const ab = matrix(s, f.id, 3, {
            point: {
              fieldSize: 3,
              classCoordinates: left.map((x, i) => Number(x) + Number(right[i])),
            },
          });
          expect(ab.matrix).toEqual(
            a.matrix.map((row) =>
              row.map((_, j) => row.reduce((v, x, k) => v + x * b.matrix[k][j], 0) % 3),
            ),
          );
        }
      }
    },
  );
}
it('keeps a repeated scalar on one quadratic return block', async () => {
  const s = await open({
    kind: 'torus',
    frobenius: [
      [0, 1],
      [1, 0],
    ],
  });
  const a = matrix(s, s.classes().items[0].id, 4, {
    point: { fieldSize: 4, classCoordinates: [1, 1] },
  });
  expect(a.torus?.turns).toEqual(['1/3', '1/3']);
  expect(a.torus?.orbits).toEqual([{ slot: 0, degree: 2 }]);
  expect(a.primary).toEqual([{ turn: '1/3', degree: 1, partition: [1, 1] }]);
  expect(a.matrix).toEqual([
    [2, 0],
    [0, 2],
  ]);
});
