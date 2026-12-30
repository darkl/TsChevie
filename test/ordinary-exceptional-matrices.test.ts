import { expect, it } from 'vitest';
import { loadOrdinaryCharacterSelector as open } from '../src/ordinary/index.js';
import { ordinaryClassRepresentative as matrix } from '../src/ordinary/representatives/index.js';

it('uses the seven natural G2 weights and the long and short root strings', async () => {
  const s = await open({ kind: 'g2', characteristic: 0, qMod3: 2 });
  const classes = s.classes({ limit: 100 }).items;
  const get = (series: string, label: string) =>
    matrix(s, classes.find((f) => f.series === series && f.label === label)!.id, 11);
  const long = get('G2', 'A1'),
    short = get('G2', '~A1');
  expect(long.matrix[1][2]).toBe(1);
  expect(long.matrix[4][5]).toBe(1);
  expect(short.matrix[2].slice(2, 5)).toEqual([1, 1, 1]);
  expect(short.matrix[3].slice(2, 5)).toEqual([0, 1, 2]);
  const regularUnipotent = get('G2', 'G2');
  expect(regularUnipotent.natural?.word).toEqual([0, 1]);
  expect(regularUnipotent.gram?.[3][3]).toBe(5);
  expect(get('involution', '2,11').natural?.word).toEqual([0]);
  const regular = get('T:A0', '1');
  expect(regular.matrix.length).toBe(7);
  expect(regular.matrix[3][3]).toBe(1);
  expect(regular.determinant).toBe(1);
  const mixed = get('long-split', '2');
  expect(mixed.semisimple[1][1]).toBe(mixed.semisimple[2][2]);
  expect(mixed.matrix[1][2]).toBe(mixed.semisimple[1][1]);
  expect(get('G2', 'G2(a1)_(3)').natural?.g2?.roots[0]).toEqual({ root: 'beta', parameter: 1 });
}, 30000);

it('constructs split F4 in the 26-dimensional model with two central zero weights', async () => {
  const s = await open({ kind: 'f4', qMod12: 1 });
  const classes = s.classes({ limit: 600 }).items;
  const get = (label: string) =>
    matrix(
      s,
      classes.find(
        (f) => f.domain.kind === 'smith' && f.domain.centralizerType === 'F4' && f.label === label,
      )!.id,
      13,
    );
  const root = get('A1');
  expect(root.matrix).toHaveLength(26);
  expect(root.matrix.flat().filter((x) => x !== 0)).toHaveLength(32);
  for (const series of ['0:1', '2:1']) {
    const mixed = classes.find((c) => c.series === series && c.label === '2')!;
    const point = s.points(mixed.id, 13, { limit: 1 }).items[0];
    expect(matrix(s, mixed.id, 13, { key: point.key }).natural?.word).toEqual([Number(series[0])]);
  }
  const f = classes.find((c) => c.series === 'T:1')!;
  const regular = matrix(s, f.id, 13, { parameters: { values: [1, 1, 1, 1], chart: 0 } });
  expect(regular.determinant).toBe(1);
  expect(regular.matrix[12][12]).toBe(1);
  expect(regular.matrix[13][13]).toBe(1);
  expect(regular.matrix.map((r, i) => (r[i] * regular.matrix[25 - i][25 - i]) % 13)).toEqual(
    Array<number>(26).fill(1),
  );
}, 60000);
