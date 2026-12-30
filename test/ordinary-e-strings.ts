import {
  type OrdinaryFamily,
  type OrdinaryE6Group,
  type OrdinaryE7Group,
} from '../src/ordinary/index.js';
import { type OrdinaryMatrixRepresentative } from '../src/ordinary/representatives/index.js';
import { fields, splittingField, type Field } from '../src/ordinary/representatives/Field.js';
import {
  equal,
  identity,
  matrices,
  table,
  type Matrix,
} from '../src/ordinary/representatives/Matrix.js';
import { minuscule } from '../src/ordinary/representatives/minuscule/Module.js';
import { action, arrows } from '../src/ordinary/representatives/minuscule/Roots.js';
import { factors } from '../src/ordinary/representatives/minuscule/Local.js';
import { expect } from 'vitest';
export function rank(b: Field, u: Matrix) {
  const v = u.map((r) => r.slice());
  let k = 0;
  for (let i = 0; i < v.length; i++) {
    const j = v.findIndex((row, l) => l >= k && row[i] !== 0);
    if (j < 0) {
      continue;
    }
    [v[k], v[j]] = [v[j], v[k]];
    for (let l = k + 1; l < v.length; l++) {
      const t = b.neg(b.mul(v[l][i], b.inverse(v[k][i])));
      v[l] = v[l].map((x, h) => b.add(x, b.mul(t, v[k][h])));
    }
    k++;
  }
  return k;
}

/** Undo the common descent, then read the successive ranks on
 * a natural weight string for each available local A factor. */
export function verifyChains(
  g: OrdinaryE6Group | OrdinaryE7Group,
  q: number,
  f: OrdinaryFamily,
  x: OrdinaryMatrixRepresentative,
) {
  const roots = x.minuscule?.roots;
  if (roots?.rotation === undefined) {
    return 0;
  }
  const { field, conjugator } = roots.rotation;
  const b = fields(q, g.kind === 'e6' && g.form === 'twisted').base;
  let degree = 1;
  while (b.size ** degree < field.order) {
    degree++;
  }
  const E = splittingField(b, degree),
    m = minuscule(g.kind === 'e6' ? 6 : 7);
  const a = matrices(E),
    R = arrows(m);
  const X = action(m, E).word(roots.word);
  const H = a.solve(conjugator).inverse;
  expect(equal(X, a.conjugate(H, x.unipotent))).toBe(true);
  const L = a.conjugate(H, x.semisimple);
  expect(L.every((row, i) => row.every((c, j) => c === 0 || i === j))).toBe(true);
  let count = 0;
  for (const [i, { cycle }] of factors(m, g, f).entries()) {
    const parts = f.label.split(',')[i].split('').map(Number);
    for (const nodes of cycle) {
      const n = nodes.length + 1;
      const path = R[nodes[0]].map(({ high }) => [high]);
      for (const r of nodes) {
        for (const row of path) {
          const edge = R[r].find((e) => e.high === row.at(-1));
          if (edge !== undefined) {
            row.push(edge.low);
          }
        }
      }
      const line = path.find((row) => row.length === n);
      if (line === undefined) {
        continue;
      }
      const v = table(n, (j, k) => E.add(X[line[j]][line[k]], E.neg(Number(j === k))));
      let h = identity(n);
      for (let k = 1; k <= Math.max(...parts); k++) {
        h = a.times(h, v);
        expect(rank(E, h), f.label + ' at power ' + k).toBe(
          parts.reduce((s, d) => s + Math.max(0, d - k), 0),
        );
      }
      count++;
    }
  }
  return count;
}
