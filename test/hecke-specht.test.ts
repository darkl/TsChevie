import { expect, it } from 'vitest';
import {
  Coxeter,
  HeckeAlgebra,
  MultivariateLaurentPolynomial as P,
  spechtRepresentation,
  heckeCharacterTable,
  heckeRepresentation,
} from '../src/index.js';
import { indexedPartitions } from '../src/hecke/representation/type-a/Partitions.ts';
import { readFixture } from './fixtures/FixtureIO.ts';
import { checkGraphRelations } from './fixtures/HeckeGraphRelations.ts';

const a = P.variable('a'),
  b = P.variable('b');
const W = new Coxeter('A', 2);
const H = new HeckeAlgebra(
  W,
  W.rank.map(() => [a, b] as const),
);
const zero = P.of(0);
const one = P.of(1);
const fixture = readFixture(
  'hecke-type-a-characters.json',
  new URL('./fixtures/oracles/hecke-type-a-characters.json', import.meta.url),
);

it('keeps partition counts exact above the safe integer limit without listing the axis', () => {
  // p(400), OEIS A000041. The final two blocks have one partition each.
  const axis = indexedPartitions(400);
  expect(axis.size).toBe(6727090051741041926n);
  expect(axis.at(axis.size - 1n)).toEqual([400]);
  expect(axis.at(axis.size - 2n)).toEqual([399, 1]);
  expect(() => axis.at(axis.size)).toThrow(RangeError);
});

it('fixes the Murphy tableau orientation and polynomial scaling of both A2 generators', () => {
  const parts = [2, 1];
  const R = spechtRepresentation(H, parts);
  parts[0] = 1;
  expect(R.parameter).toEqual({ family: 'A', partition: [2, 1] });
  expect(R.label).toBe('21');
  expect(R.tableau(0)).toEqual([[1, 2], [3]]);
  expect(R.tableau(1)).toEqual([[1, 3], [2]]);
  // At b=-1 these are the transposes of the right-action arrays
  // in the indicated tableau order. The column violation gives -(e0+e1).
  expect(R.generator(0)).toEqual([
    [a, b.pow(2).neg()],
    [zero, b],
  ]);
  expect(R.generator(1)).toEqual([
    [zero, a.mul(b).neg()],
    [one, a.add(b)],
  ]);
  expect(R.trace([0, 1])).toEqual(a.mul(b));
  const element = H.T([0, 0, 1]).scale(a).add(H.one);
  expect(R.trace(element)).toEqual(R.trace([0, 0, 1]).mul(a).add(2));
  expect(R.column(element, 1)).toEqual(
    R.matrix(element).flatMap((row, i) => (row[1].isZero ? [] : [{ row: i, coefficient: row[1] }])),
  );
  expect(Object.isFrozen(R.tableau(1)[0])).toBe(true);
  for (const j of [-1, 2, NaN, 0.1]) {
    expect(() => R.tableau(j)).toThrow(RangeError);
    expect(() => R.column([], j)).toThrow(RangeError);
    expect(() => R.trace([j])).toThrow(RangeError);
  }
  for (const shape of [[3, 0], [1, 2], [1], [1.5, 1.5], []]) {
    expect(() => spechtRepresentation(H, shape)).toThrow(/partition/);
  }
  expect(() => spechtRepresentation(new HeckeAlgebra(new Coxeter('B', 2)), [3])).toThrow(/type A/);
});

it('matches independent ordered type A tables from the pinned Chevie.jl extraction', async () => {
  let count = 0;
  for (const c of fixture.cases) {
    if (
      ![
        'A1-q',
        'A2-q',
        'A3-q',
        'A4-q',
        'A5-q',
        'A6-q',
        'A9-q',
        'A2-general',
        'A4-general',
      ].includes(c.name)
    ) {
      continue;
    }
    const group = new Coxeter(c.cartan);
    let A = new HeckeAlgebra(group);
    if (c.name.endsWith('-general')) {
      A = new HeckeAlgebra(
        group,
        group.rank.map(() => [a, b] as const),
      );
    }
    for (const [i, shape] of c.rowPartitions.entries()) {
      if (c.name === 'A9-q' && shape.join(',') !== '5,5') {
        continue;
      }
      const R = await heckeRepresentation(A, i);
      expect(R.parameter).toEqual({ family: 'A', partition: shape });
      const ch = R.character();
      expect(ch.matrixColumns).toBeUndefined();
      expect(ch.constituents).toEqual([i]);
      expect(ch.values.map((x) => x.toCanonical(c.variables))).toEqual(c.values[i]);
      count += ch.values.length;
    }
  }
  expect(count).toBe(2 ** 2 + 3 ** 2 + 5 ** 2 + 7 ** 2 + 11 ** 2 + 15 ** 2 + 42 + 3 ** 2 + 7 ** 2);
}, 30000);

it('retains the generic index in nonunit, zero and coinciding root specializations', () => {
  const group = new Coxeter('A', 5);
  for (const pair of [
    [a, b],
    [a.add(1), b.sub(1)],
    [0, b],
    [a, 0],
    [0, 0],
    [b, b],
  ] as const) {
    const parent = new HeckeAlgebra(
      group,
      group.rank.map(() => pair),
    );
    const R = spechtRepresentation(parent, [3, 2, 1]);
    expect(R.dimension).toBe(16);
    checkGraphRelations(R, ['0,1', '1,2', '2,3', '3,4']);
    const table = heckeCharacterTable(parent);
    const i = table.rowLabels.indexOf('321');
    expect(R.character(table).constituents).toEqual([i]);
    expect(R.character(table).values).toEqual(table.values[i]);
    expect(R.trace([2, 3, 2, 3])).toEqual(R.trace(parent.T([2, 3, 2, 3])));
  }
});

it('checks the generators on all 42 tableaux of shape (5,5) independently of straightening', () => {
  const group = new Coxeter('A', 9);
  const R = spechtRepresentation(new HeckeAlgebra(group, P.variable('v').pow(2)), [5, 5]);
  expect(R.dimension).toBe(42);
  checkGraphRelations(R, ['0,1', '1,2', '2,3', '3,4', '4,5', '5,6', '6,7', '7,8']);
});

it('selects sparse basis columns above the array length bound by corner counts', async () => {
  const group = new Coxeter('A', 39);
  const R = spechtRepresentation(new HeckeAlgebra(group), [20, 20]);
  // p(40)=37338. The penultimate shape is the reflection representation.
  const reflection = await heckeRepresentation(R.algebra, 37336);
  expect(reflection.parameter).toEqual({ family: 'A', partition: [39, 1] });
  expect(reflection.dimension).toBe(39);
  await expect(heckeRepresentation(R.algebra, 37338)).rejects.toThrow(RangeError);
  expect(R.dimension).toBe(6564120420);
  expect(R.trace([])).toEqual(P.of(6564120420));
  const odd = Array.from({ length: 20 }, (_, i) => 2 * i + 1);
  expect(R.tableau(R.dimension - 1)[0]).toEqual(odd);
  expect(R.column([0], 0)).toEqual([{ row: 0, coefficient: P.variable('q') }]);
  const next = R.column([19], 0);
  expect(next).toHaveLength(1);
  expect(next[0].coefficient).toEqual(one);
  expect(R.tableau(next[0].row)[1][0]).toBe(20);
  expect(() => R.generator(0)).toThrow(/dense|array/i);
}, 20000);
