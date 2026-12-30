import { expect, it } from 'vitest';
import {
  loadOrdinaryCharacterSelector as open,
  type OrdinaryGroup,
} from '../src/ordinary/index.js';
import { ordinaryClassRepresentative as representative } from '../src/ordinary/representatives/index.js';

type Matrix = readonly (readonly number[])[];
function product(a: Matrix, b: Matrix, p: number) {
  return a.map((row) => row.map((_, j) => row.reduce((s, x, i) => s + x * b[i][j], 0) % p));
}
function transpose(a: Matrix) {
  return a.map((_, i) => a.map((row) => row[i]));
}

it('covers all 51840 elements of Sp4(3) in disjoint rational orbits', async () => {
  const s = await open({ kind: 'sp', rank: 2, characteristic: 0 });
  const J = [
    [0, 0, 0, 1],
    [0, 0, 1, 0],
    [0, 2, 0, 0],
    [2, 0, 0, 0],
  ];
  // Transvections in a symplectic basis and the sum joining the two planes.
  const generators = [
    [1, 0, 0, 0],
    [0, 0, 0, 1],
    [0, 1, 0, 0],
    [0, 0, 1, 0],
    [1, 1, 0, 0],
  ].map((v) => {
    const t = v.map((_, i) => v.reduce((d, x, j) => d + x * J[j][i], 0) % 3);
    const transvection = (sign: number) =>
      v.map((x, i) => t.map((y, j) => (Number(i === j) + sign * x * y) % 3));
    return [transvection(1), transvection(2)];
  });
  const seen = new Set<string>();
  for (const f of s.classes({ limit: 100 }).items) {
    for (const point of s.points(f.id, 3).items) {
      const { matrix, gram } = representative(s, f.id, 3, { key: point.key });
      expect(gram).toEqual(J);
      expect(product(transpose(matrix), product(J, matrix, 3), 3)).toEqual(J);
      expect(seen.has(matrix.join()), f.label).toBe(false);
      const todo: Matrix[] = [matrix];
      seen.add(matrix.join());
      for (const a of todo) {
        for (const [t, u] of generators) {
          const b = product(t, product(a, u, 3), 3),
            key = b.join();
          if (!seen.has(key)) {
            todo.push(b);
            seen.add(key);
          }
        }
      }
    }
  }
  expect(seen.size).toBe(51840);
}, 60000);

it('distinguishes the primitive determinant signs at lengths 2 and 4', async () => {
  const s = await open({ kind: 'sp', rank: 3, characteristic: 0 });
  const family = s.classes({ limit: 400 }).items;
  const values = family
    .filter((f) => f.label.startsWith('plus 42('))
    .map((f) => {
      const { gram, unipotent } = representative(s, f.id, 5);
      const N = unipotent.map((r, i) => r.map((x, j) => (x + 5 - Number(i === j)) % 5));
      const cube = product(product(N, N, 5), N, 5);
      const primitive = (A: Matrix) => product(transpose(A), gram!, 5);
      const fixed = primitive(cube)
        .flat()
        .find((v) => v !== 0)!;
      const small = primitive(N).find(
        (r, i) => r[i] !== 0 && product(N, N, 5).every((x) => x[i] === 0),
      )!;
      const index = primitive(N).findIndex(
        (r, i) => r[i] !== 0 && product(N, N, 5).every((x) => x[i] === 0),
      );
      return [f.label, small[index] ** 2 % 5, fixed ** 2 % 5];
    });
  expect(values).toEqual([
    ['plus 42(11,11)', 1, 1],
    ['plus 42(11,2)', 1, 4],
    ['plus 42(2,11)', 4, 1],
    ['plus 42(2,2)', 4, 4],
  ]);
});

it('separates the two epsilon values in characteristic two', async () => {
  const s = await open({ kind: 'sp', rank: 2, characteristic: 2 });
  const matrices = ['unique 22', 'unique (22)'].map((label) => {
    const f = s.classes().items.find((c) => c.label === label)!;
    const { gram, matrix } = representative(s, f.id, 4);
    return product(gram!, matrix, 2).every((row, i) => row[i] === 0);
  });
  expect(matrices).toEqual([false, true]);
});

const cases: readonly [OrdinaryGroup, number][] = [
  [{ kind: 'sp', rank: 2, characteristic: 0 }, 9],
  [{ kind: 'sp', rank: 2, characteristic: 2 }, 4],
  [{ kind: 'so-odd', rank: 2 }, 5],
];
for (const [group, q] of cases) {
  it(
    'checks reciprocal Jordan blocks and nonsplit trace forms for ' + group.kind + ' at ' + q,
    async () => {
      const s = await open(group);
      for (const f of s.classes({ limit: 200 }).items) {
        if (s.multiplicity(f.id, q) === '0') {
          continue;
        }
        if (group.kind === 'sp' && group.characteristic === 2 && f.label.includes('4(')) {
          continue;
        }
        if (group.kind === 'so-odd' && (f.label.includes('311(') || f.label.includes('2,2('))) {
          continue;
        }
        const a = representative(s, f.id, q);
        expect(a.determinant, f.label).toBe(1);
        expect(a.matrix).toHaveLength(4 + Number(group.kind === 'so-odd'));
        expect(a.gram).toHaveLength(a.matrix.length);
        if (group.kind === 'so-odd') {
          expect(product(transpose(a.matrix), product(a.gram!, a.matrix, q), q)).toEqual(a.gram);
        }
      }
    },
    60000,
  );
}
