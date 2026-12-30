import { it, expect } from 'vitest';
import {
  loadOrdinaryCharacterSelector as open,
  type OrdinaryGroup,
} from '../src/ordinary/index.js';
import { ordinaryClassRepresentative as matrix } from '../src/ordinary/representatives/index.js';
import {
  parseOrdinaryLabel as parse,
  formatOrdinaryLabel as format,
} from '../src/ordinary/notation/index.js';
import { fields } from '../src/ordinary/representatives/Field.js';
import { identity, matrices, type Matrix } from '../src/ordinary/representatives/Matrix.js';
import { models } from '../src/ordinary/representatives/Exceptional.js';
import { naturalStrings } from '../src/ordinary/representatives/NaturalStrings.js';
import { eliminate } from './ordinary-matrix-kernel.js';

const groups: [OrdinaryGroup, number][] = [
  [{ kind: 'g2', characteristic: 0, qMod3: 2 }, 11],
  [{ kind: 'g2', characteristic: 2, qMod3: 1 }, 4],
  [{ kind: 'g2', characteristic: 3 }, 9],
  [{ kind: 'f4', qMod12: 2 }, 2],
  [{ kind: 'f4', qMod12: 3 }, 3],
  [{ kind: 'f4', qMod12: 5 }, 5],
];
for (const [group, q] of groups) {
  it(
    'matches rational regular classes in the natural module of ' + group.kind + ' at ' + q,
    async () => {
      const s = await open(group),
        b = fields(q, false).base,
        a = matrices(b);
      let count = 0;
      for (const f of s.classes({ limit: 600 }).items) {
        const torus = f.series.startsWith('T:');
        const rankOne =
          (f.series === 'long-nonsplit' ||
            f.series === 'short-nonsplit' ||
            (f.domain.kind === 'smith' &&
              (f.domain.centralizerType === 'A1' || f.domain.centralizerType === '~A1'))) &&
          f.label === '2';
        const semisimple = /^1+(,1+)*$/.test(f.label);
        if ((!semisimple && !rankOne) || s.multiplicity(f.id, q) === '0') {
          continue;
        }
        const p = s.points(f.id, q, { limit: 1 }).items[0];
        const x = matrix(s, f.id, q, { key: p.key });
        expect(parse(s, 'class', format(s, f.id, { point: p.point })).point?.key).toBe(x.point.key);
        expect(x.determinant).toBe(1);
        const n = x.matrix.length;
        expect(n).toBe(group.kind === 'g2' ? 7 : 26);
        const shift = x.unipotent.map((row, i) =>
          row.map((v, j) => b.add(v, b.neg(Number(i === j)))),
        );
        if (semisimple) {
          expect(x.unipotent).toEqual(identity(n));
          const minus = x.semisimple.map((row, i) =>
            row.map((v, j) => b.add(v, b.neg(Number(i === j)))),
          );
          if (torus) {
            expect(eliminate(b, minus).kernel).toHaveLength(n === 7 ? 1 : 2);
          }
        } else {
          const rank = eliminate(b, shift).rank;
          if (n === 7) {
            expect(rank).toBe(f.series.startsWith('long') ? 2 : 4 - Number(q === 4));
          } else {
            expect(rank).toBe(f.series.startsWith('0:') ? 6 : 10);
          }
          expect(a.times(a.times(shift, shift), shift).every((r) => r.every((t) => t === 0))).toBe(
            true,
          );
        }
        let power: Matrix = x.semisimple;
        let period = 0;
        for (let i = 1; i <= 12; i++) {
          let w = identity(n);
          for (let j = 0; j < q; j++) {
            w = a.times(w, power);
          }
          power = w;
          if (power.every((row, h) => row.every((t, k) => x.semisimple[h][k] === t))) {
            period = i;
            break;
          }
        }
        expect(period).toBeGreaterThan(0);
        expect(x.matrix).toEqual(a.times(x.unipotent, x.semisimple));
        count++;
      }
      expect(count).toBeGreaterThan(3);
    },
    120000,
  );
}

it('recovers the regular F4 unipotent from the ordered simple-root product', async () => {
  const s = await open({ kind: 'f4', qMod12: 5 });
  const f = s.classes({ limit: 600 }).items.find((f) => f.label === 'F4')!;
  const x = matrix(s, f.id, 5);
  expect(x.natural?.word).toEqual([0, 1, 2, 3]);
  const a = matrices(fields(5, false).base);
  let power: Matrix = x.matrix;
  for (let k = 0; k < 2; k++) {
    const y = a.times(power, power);
    power = a.times(power, a.times(y, y));
    expect(power.every((r, i) => r.every((v, j) => v === Number(i === j)))).toBe(k === 1);
  }
}, 30000);
for (const q of [4, 5, 9]) {
  it('satisfies the pinned rank-one and braid relations over F' + q, () => {
    const b = fields(q, false).base;
    const { times, checkForm } = matrices(b);
    for (const model of [models.f4, models.g2]) {
      const { root, adapt } = naturalStrings(model, b);
      const { weights, cartan } = model;
      const simple = cartan.map((_, i) =>
        times(root(i, 1, 1), times(root(i, b.neg(1), -1), root(i, 1, 1))),
      );
      for (const [i, r] of simple.entries()) {
        for (const [j, w] of weights.entries()) {
          const reflected = w.map((v, k) => v - w[i] * cartan[k][i]);
          for (const [h, row] of r.entries()) {
            if (row[j] !== 0) {
              expect(weights[h]).toEqual(reflected);
            }
          }
        }
        const t = b.generator;
        for (const sign of [1, -1] as const) {
          const u = root(i, t, sign);
          const { matrix, gram } = adapt(u);
          if (gram !== undefined) {
            checkForm(matrix, gram);
          }
          expect(times(u, root(i, 1, sign))).toEqual(root(i, b.add(t, 1), sign));
        }
        for (const [j, s] of simple.entries()) {
          if (j >= i) {
            continue;
          }
          const u = root(i, t, 1),
            v = root(j, t, -1);
          expect(times(u, v)).toEqual(times(v, u));
          const m = [2, 3, 4, 6][cartan[i][j] * cartan[j][i]];
          let a = identity(weights.length),
            c = identity(weights.length);
          for (let k = 0; k < m; k++) {
            [a, c] = [times(c, r), times(a, s)];
          }
          expect(a).toEqual(c);
        }
      }
    }
  });
}

it('gives the same local Jordan ranks as a regular Levi word for each rational return', async () => {
  const q = 5,
    s = await open({ kind: 'f4', qMod12: 5 });
  const b = fields(q, false).base,
    a = matrices(b);
  const { root } = naturalStrings(models.f4, b);
  const representatives = new Map<string, number[]>([
    ['A2/3', [0, 1]],
    ['~A2/3', [2, 3]],
    ['A1+~A1/2,2', [0, 3]],
    ['A2+~A1/3,2', [0, 1, 3]],
    ['A1+~A2/2,3', [0, 2, 3]],
    ['B2/4', [1, 2]],
    ['B3/7', [0, 1, 2]],
    ['C3/6', [1, 2, 3]],
  ]);
  function ranks(u: Matrix) {
    const d = u.map((r, i) => r.map((v, j) => b.add(v, b.neg(Number(i === j)))));
    const result: number[] = [];
    let power = d;
    while (result.length < 26) {
      const rank = eliminate(b, power).rank;
      result.push(rank);
      if (rank === 0) {
        return result;
      }
      power = a.times(power, d);
    }
    throw new Error('nonunipotent factor');
  }
  const seen = new Set<string>();
  for (const f of s.classes({ limit: 600 }).items) {
    if (f.domain.kind !== 'smith') {
      continue;
    }
    const key = f.domain.centralizerType + '/' + f.label;
    const nodes = representatives.get(key);
    if (nodes === undefined || s.multiplicity(f.id, q) === '0') {
      continue;
    }
    const x = matrix(s, f.id, q);
    const y = nodes.reduce((w, i) => a.times(w, root(i, 1, 1)), identity(26));
    expect(ranks(x.unipotent), f.series + ' ' + key).toEqual(ranks(y));
    seen.add(key);
  }
  expect(seen).toEqual(new Set(representatives.keys()));
}, 60000);
