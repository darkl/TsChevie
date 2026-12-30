import { expect, it } from 'vitest';
import { loadOrdinaryCharacterSelector as open } from '../src/ordinary/index.js';
import { ordinaryClassRepresentative as matrix } from '../src/ordinary/representatives/index.js';
import {
  formatOrdinaryLabel as format,
  parseOrdinaryLabel as parse,
} from '../src/ordinary/notation/index.js';

type Matrix = readonly (readonly number[])[];

/** Independent binary and quaternary vector action. Generate full O
 * by symmetries, and SO by products with a fixed symmetry. */
function audit(n: number, q: number, split: boolean, full: boolean) {
  const r = n / 2,
    bits = q / 2,
    L = q ** n;
  function mul(x: number, y: number) {
    return (x * (y & 1)) ^ ((((x & 1) * 2) ^ ((x >> 1) * 3)) * (y >> 1));
  }
  function at(x: number, i: number) {
    return (x >> (bits * i)) & (q - 1);
  }
  function pair(x: number, y: number) {
    let z = 0;
    for (let i = 0; i < r; i++) {
      z ^= mul(at(x, i), at(y, n - 1 - i));
    }
    return z;
  }
  function Q(x: number) {
    let z = pair(x, x);
    if (!split) {
      const v = at(x, r - 1),
        w = at(x, r);
      z ^= mul(v, v) ^ mul(q / 2, mul(w, w));
    }
    return z;
  }
  function scale(x: number, c: number) {
    let z = 0;
    for (let i = 0; i < n; i++) {
      z ^= mul(at(x, i), c) << (bits * i);
    }
    return z;
  }
  const basis = Array.from({ length: n }, (_, i) => q ** i);
  const vectors = Array.from({ length: L }, (_, x) => x);
  const reflections = vectors
    .filter((v) => Q(v) === 1)
    .map((v) => vectors.map((x) => x ^ scale(v, pair(x, v) ^ pair(v, x))));
  const generators = reflections.map((t) => {
    const a = t.map((x) => reflections[0][x]),
      b = reflections[0].map((x) => t[x]);
    if (full) {
      return [t, t];
    }
    return [a, b];
  });
  if (n === 4 && q === 2 && split) {
    // In O4+(2) the symmetries alone miss the tensor transvection.
    const t = vectors.map((x) => x ^ (x >> 2));
    generators.push([t, t]);
  }
  function apply(m: number[], v: number) {
    let z = 0;
    for (let i = 0; i < n; i++) {
      z ^= scale(m[i], at(v, i));
    }
    return z;
  }
  function code(m: number[]) {
    return m.reduce((u, x) => L * u + x, 0);
  }
  const seen = new Set<number>();
  return {
    check(g: Matrix, label: string) {
      const m = basis.map((_, j) => g.reduce((v, row, i) => v ^ (row[j] << (bits * i)), 0));
      expect(
        vectors.every((x) => Q(x) === Q(apply(m, x))),
        label,
      ).toBe(true);
      expect(seen.has(code(m)), label).toBe(false);
      const todo = [m];
      seen.add(code(m));
      for (const u of todo) {
        for (const [a, b] of generators) {
          const v = basis.map((e) => a[apply(u, b[e])]);
          const k = code(v);
          if (!seen.has(k)) {
            todo.push(v);
            seen.add(k);
          }
        }
      }
    },
    finish() {
      let order = (1 + Number(full)) * q ** (r * (r - 1)) * (q ** r + 1 - 2 * Number(split));
      for (let i = 1; i < r; i++) {
        order *= q ** (2 * i) - 1;
      }
      expect(seen.size).toBe(order);
    },
  };
}

for (const [dimension, q] of [
  [4, 2],
  [4, 4],
  [6, 2],
] as const) {
  for (const form of ['split', 'nonsplit'] as const) {
    for (const group of ['SO', 'O'] as const) {
      it(
        'exhausts the rational classes of ' + group + dimension + ' ' + form + ' at ' + q,
        async () => {
          const s = await open({ kind: 'orthogonal', dimension, characteristic: 2, group, form });
          const test = audit(dimension, q, form === 'split', group === 'O');
          for (const f of s.classes({ limit: 400 }).items) {
            for (const p of s.points(f.id, q, { limit: 100 }).items) {
              const a = matrix(s, f.id, q, { key: p.key });
              expect(a.quadratic).toHaveLength(dimension);
              expect(a.determinant).toBe(1);
              const text = format(s, f.id, { point: p.point });
              expect(parse(s, 'class', text).point?.key).toBe(a.point.key);
              test.check(a.matrix, f.label);
            }
          }
          test.finish();
        },
        60000,
      );
    }
  }
}
