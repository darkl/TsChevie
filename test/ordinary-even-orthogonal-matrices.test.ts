import { expect, it } from 'vitest';
import { loadOrdinaryCharacterSelector as open } from '../src/ordinary/index.js';
import { ordinaryClassRepresentative as representative } from '../src/ordinary/representatives/index.js';

type Matrix = readonly (readonly number[])[];
function product(a: Matrix, b: Matrix) {
  return a.map((row) => row.map((_, j) => row.reduce((s, x, i) => s + x * b[i][j], 0) % 3));
}
function transpose(a: Matrix) {
  return a.map((_, i) => a.map((row) => row[i]));
}

for (const form of ['split', 'nonsplit'] as const) {
  const split = form === 'split';
  const gram = split
    ? [
        [0, 0, 0, 1],
        [0, 0, 1, 0],
        [0, 1, 0, 0],
        [1, 0, 0, 0],
      ]
    : [
        [0, 0, 0, 1],
        [0, 1, 0, 0],
        [0, 0, 1, 0],
        [1, 0, 0, 0],
      ];
  const reflections: Matrix[] = [];
  for (let i = 1; i < 81; i++) {
    const v = Array.from({ length: 4 }, (_, j) => Math.floor(i / 3 ** j) % 3);
    if (v.find((x) => x !== 0) !== 1) {
      continue;
    }
    const dual = gram.map((row) => row.reduce((s, x, j) => s + x * v[j], 0) % 3);
    const norm = v.reduce((t, x, j) => t + x * dual[j], 0) % 3;
    if (norm !== 0) {
      reflections.push(v.map((x, j) => dual.map((y, k) => (Number(j === k) + x * norm * y) % 3)));
    }
  }
  for (const group of ['SO', 'O', 'GO', 'GSO', 'PSO', 'PGO', 'PO-image', 'PSO-image'] as const) {
    it(
      'partitions ' + group + '4(3) ' + form + ' into exact rational classes',
      async () => {
        const s = await open({
          kind: 'orthogonal',
          group,
          dimension: 4,
          form,
          characteristic: 0,
          qMod4: 3,
        });
        const full = ['O', 'GO', 'PGO', 'PO-image'].includes(group);
        const sim = ['GO', 'GSO', 'PSO', 'PGO'].includes(group);
        const projective = group.startsWith('P');
        const generators = reflections.map((t) =>
          full ? [t, t] : [product(t, reflections[0]), product(reflections[0], t)],
        );
        if (sim) {
          const t = split
            ? [
                [1, 0, 0, 0],
                [0, 1, 0, 0],
                [0, 0, 2, 0],
                [0, 0, 0, 2],
              ]
            : [
                [1, 0, 0, 0],
                [0, 1, 1, 0],
                [0, 2, 1, 0],
                [0, 0, 0, 2],
              ];
          const inverse = product(gram, product(transpose(t), gram)).map((row) =>
            row.map((x) => (x * 2) % 3),
          );
          generators.push([t, inverse]);
        }
        function key(x: Matrix) {
          const v = x.flat();
          if (projective && v.find((z) => z !== 0) === 2) {
            return v.map((z) => (z * 2) % 3).join('');
          }
          return v.join('');
        }
        const seen = new Set<string>();
        for (const f of s.classes({ limit: 200 }).items) {
          for (const p of s.points(f.id, 3, { limit: 200 }).items) {
            const a = representative(s, f.id, 3, { key: p.key });
            expect(a.gram).toEqual(gram);
            expect(product(transpose(a.matrix), product(gram, a.matrix))).toEqual(
              gram.map((r) => r.map((x) => (x * (a.multiplier ?? 1)) % 3)),
            );
            expect(seen.has(key(a.matrix)), f.label).toBe(false);
            const queue: Matrix[] = [a.matrix];
            seen.add(key(a.matrix));
            for (const x of queue) {
              for (const [t, u] of generators) {
                const y = product(t, product(x, u)),
                  k = key(y);
                if (!seen.has(k)) {
                  seen.add(k);
                  queue.push(y);
                }
              }
            }
          }
        }
        expect(seen.size).toBe(
          ((split ? 576 : 720) * (1 + Number(full)) * (1 + Number(sim))) / (1 + Number(projective)),
        );
      },
      60000,
    );
  }
}
it('pins the two split SO4 tensor rulings by the upper plane', async () => {
  const s = await open({
    kind: 'orthogonal',
    group: 'SO',
    dimension: 4,
    form: 'split',
    characteristic: 0,
    qMod4: 1,
  });
  const lengths: number[] = [];
  for (const f of s.classes({ limit: 200 }).items) {
    const d = f.domain;
    if (d.kind !== 'orthogonal-class' || d.plusOne?.partition.join() !== '2,2') {
      continue;
    }
    const u = representative(s, f.id, 5).unipotent;
    let count = 0;
    for (let i = 0; i < 25; i++) {
      const x = i % 5,
        y = Math.floor(i / 5);
      if (u.every((r, j) => (r[0] * x + r[1] * y + 5 - [x, y, 0, 0][j]) % 5 === 0)) {
        count++;
      }
    }
    lengths.push(count);
  }
  expect(lengths).toHaveLength(2);
  expect(lengths[0]).toBe(5);
  expect([1, 25]).toContain(lengths[1]);
});

for (const form of ['split', 'nonsplit'] as const) {
  for (const [dimension, q] of [
    [6, 3],
    [4, 9],
  ] as const) {
    it(
      'checks all proper similitude families in dimension ' + dimension + ' ' + form + ' q=' + q,
      async () => {
        const s = await open({
          kind: 'orthogonal',
          group: 'GSO',
          dimension,
          form,
          characteristic: 0,
          qMod4: (q % 4) as 1 | 3,
        });
        const classes = s.classes({ limit: 1000 });
        expect(classes.nextOffset).toBeNull();
        for (const f of classes.items) {
          const item = s.points(f.id, q, { limit: 1 }).items[0];
          if (item !== undefined) {
            const result = representative(s, f.id, q, { point: item.point });
            expect(result.matrix).toHaveLength(dimension);
            expect(result.point.key).toBe(item.key);
            if (form === 'nonsplit') {
              expect(result.gram![dimension / 2 - 1][dimension / 2 - 1]).toBe(1);
              expect(result.gram![dimension / 2 - 1][dimension / 2]).toBe(0);
            }
          }
        }
      },
      60000,
    );
  }
}
