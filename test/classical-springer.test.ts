import { expect, it } from 'vitest';
import { classicalSpringerData } from '../src/unipotent/classical/springer/ClassicalSpringer.js';
it('recovers the B2 and C2 Springer correspondences with connected center', () => {
  const b = classicalSpringerData('B', 2),
    c = classicalSpringerData('C', 2);
  expect(b.classes.map((x) => x.name)).toEqual(['11111', '311', '221', '5']);
  expect(c.classes.map((x) => x.name)).toEqual(['22', '1111', '211', '4']);
  expect(b.series[0].localSystems).toEqual([
    [1, 0],
    [1, 1],
    [0, 0],
    [3, 0],
    [2, 0],
  ]);
  expect(c.series[0].localSystems).toEqual([
    [2, 0],
    [0, 1],
    [1, 0],
    [3, 0],
    [0, 0],
  ]);
});
it('keeps the nonprincipal generalized Springer series in B4', () => {
  const b = classicalSpringerData('B', 4);
  expect(b.series.map((x) => x.relativeRank)).toEqual([4, 0]);
  expect(b.series[1].localSystems).toEqual([[7, 1]]);
  expect(b.classes[7].componentGroupOrder).toBe(4);
});
