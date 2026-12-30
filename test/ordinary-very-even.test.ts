import { it, expect } from 'vitest';
import {
  loadOrdinaryCharacterSelector as open,
  type OrdinaryFamily,
} from '../src/ordinary/index.js';
import { ordinaryClassRepresentative as representative } from '../src/ordinary/representatives/index.js';
import {
  formatOrdinaryLabel as format,
  parseOrdinaryLabel as parse,
} from '../src/ordinary/notation/index.js';
import { fields, type Field } from '../src/ordinary/representatives/Field.js';
import { identity, matrices, type Matrix } from '../src/ordinary/representatives/Matrix.js';

function eliminate(b: Field, rows: Matrix) {
  const r = rows.map((row) => [...row]),
    pivots: number[] = [];
  const n = rows[0].length;
  for (let j = 0; j < n; j++) {
    const i = pivots.length,
      k = r.findIndex((v, l) => l >= i && v[j] !== 0);
    if (k === -1) {
      continue;
    }
    [r[i], r[k]] = [r[k], r[i]];
    const a = b.inverse(r[i][j]);
    r[i] = r[i].map((x) => b.mul(a, x));
    for (let l = 0; l < r.length; l++) {
      if (l !== i) {
        const t = b.neg(r[l][j]);
        r[l] = r[l].map((x, h) => b.add(x, b.mul(t, r[i][h])));
      }
    }
    pivots.push(j);
  }
  const kernel = identity(n)
    .filter((_, j) => !pivots.includes(j))
    .map((v) => {
      const j = v.indexOf(1);
      for (const [i, k] of pivots.entries()) {
        v[k] = b.neg(r[i][j]);
      }
      return v;
    });
  return { rank: pivots.length, kernel };
}

/** Compute the intrinsic positive filtration of the returned operator without
 * choosing Jordan chains. Its ruling relative to the coordinate half is
 * the parity of the rank of its projection onto the lower half. */
function ruling(b: Field, u: Matrix, partition: readonly number[]) {
  const n = u.length,
    a = matrices(b);
  const shift = u.map((r, i) => r.map((x, j) => b.add(x, b.neg(Number(i === j)))));
  let power = identity(n);
  const rows: number[][] = [];
  for (let i = 1; i <= Math.max(...partition); i++) {
    power = a.times(power, shift);
    expect(eliminate(b, power).rank).toBe(partition.reduce((s, d) => s + Math.max(d - i, 0), 0));
    for (const v of eliminate(b, a.times(power, power)).kernel) {
      rows.push(power.map((row) => row.reduce((s, x, k) => b.add(s, b.mul(x, v[k])), 0)));
    }
  }
  expect(eliminate(b, rows).rank).toBe(n / 2);
  return (
    eliminate(
      b,
      rows.map((row) => row.slice(n / 2)),
    ).rank % 2
  );
}

for (const [group, dimension, q] of [
  ['SO', 8, 5],
  ['GSO', 12, 9],
  ['PSO', 12, 3],
] as const) {
  it(
    'recovers the weighted D fork from the filtration on ' + group + dimension + ' at ' + q,
    async () => {
      const s = await open({
        kind: 'orthogonal',
        group,
        form: 'split',
        dimension,
        characteristic: 0,
        qMod4: (q % 4) as 1 | 3,
      });
      const field = fields(q, false).base;
      let offset: number | null = 0;
      const checked = new Set<string>();
      function check(f: OrdinaryFamily) {
        const d = f.domain;
        if (
          d.kind !== 'orthogonal-class' ||
          d.component !== 1 ||
          d.fused ||
          d.exchanged ||
          d.slots.length !== 0 ||
          d.orientation === 'unique' ||
          !d.plusOne
        ) {
          return;
        }
        const fixed = [d.plusOne, ...(d.minusOne === undefined ? [] : [d.minusOne])];
        const partition = fixed.flatMap((x) => [...x.partition]);
        if (partition.some((n) => n % 2 !== 0)) {
          return;
        }
        const x = representative(s, f.id, q);
        const text = format(s, f.id, { point: x.point.point });
        expect(parse(s, 'class', text).point?.key).toBe(x.point.key);
        // In D2 the first tensor label 11,2 has the second simple root.
        const d2 = fixed.filter((b) => b.rank === 2).length;
        expect(ruling(field, x.unipotent, partition), f.label).toBe(
          (d2 + Number(d.orientation === 'odd')) % 2,
        );
        checked.add(fixed.map((b) => b.partition.join('')).join('/') + d.orientation);
      }
      while (offset !== null) {
        const page = s.classes({ offset, limit: 300 });
        for (const f of page.items) {
          check(f);
        }
        offset = page.nextOffset;
      }
      let shapes = ['44', '2222', '22/22'];
      if (dimension === 12) {
        shapes = ['66', '4422', '222222', '22/44'];
      }
      for (const name of shapes) {
        for (const side of ['even', 'odd']) {
          expect(checked.has(name + side), name + side).toBe(true);
        }
      }
    },
    90000,
  );
}
