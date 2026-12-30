import { it, expect } from 'vitest';
import {
  loadOrdinaryCharacterSelector as open,
  type OrdinaryCharacterSelector,
} from '../src/ordinary/index.js';
import {
  ordinaryClassRepresentative as representative,
  ordinarySpinMatrix,
} from '../src/ordinary/representatives/index.js';
import { fields, type Field } from '../src/ordinary/representatives/Field.js';
import { identity, table, matrices, type Matrix } from '../src/ordinary/representatives/Matrix.js';
import { eliminate } from './ordinary-matrix-kernel.js';

function signature(K: Field, m: Matrix) {
  const [[a, b], [c, d]] = m;
  const det = K.add(K.mul(a, d), K.neg(K.mul(b, c)));
  expect(det).not.toBe(0);
  return [det, K.add(a, d), Number(a === d && b === 0 && c === 0)].join();
}

for (const [q, form] of [
  [3, 'split'],
  [3, 'nonsplit'],
  [5, 'split'],
  [5, 'nonsplit'],
] as const) {
  it(
    'recovers both general linear factors of regular Spin4 ' + form + ' at ' + q,
    async () => {
      const qMod8 = (q % 8) as 1 | 3 | 5;
      const s = await open({ kind: 'regular-spin', dimension: 4, form, qMod8 });
      const K = fields(q, false).over(form === 'split' ? 1 : 2);
      const seen = new Set<string>();
      for (const f of s.classes({ limit: 500 }).items) {
        for (const p of s.points(f.id, q, { limit: 500 }).items) {
          const x = representative(s, f.id, q, { key: p.key });
          const { field, matrix } = ordinarySpinMatrix(x);
          expect(field.order).toBe(K.size);
          const even = signature(
            K,
            table(2, (i, j) => matrix[3 * i][3 * j]),
          );
          const odd = signature(
            K,
            table(2, (i, j) => matrix[1 + i][1 + j]),
          );
          const key = form === 'split' ? even + '|' + odd : even;
          if (form === 'nonsplit') {
            expect(odd).toBe(
              even
                .split(',')
                .map((t) => K.pow(Number(t), q))
                .join(),
            );
          }
          if (seen.has(key)) {
            throw new Error('Duplicate GL2 pair ' + key + ' at ' + f.label);
          }
          seen.add(key);
        }
      }
      expect(seen.size).toBe(form === 'split' ? (q * q - 1) ** 2 : q ** 4 - 1);
    },
    120000,
  );
}

/** The invariant pairing on the exterior algebra is the top
 * coefficient of reverse(x) wedge y, restricted to one parity. */
function checkHalf(b: Field, g: Matrix, volume: number) {
  const subsets = Array.from({ length: 16 }, (_, i) => i).filter(
    (i) => (i.toString(2).split('1').length - 1) % 2 === volume,
  );
  const form = table(8, (i, j) => {
    if (subsets[i] + subsets[j] !== 15) {
      return 0;
    }
    let x = 1;
    for (const bit of [2, 8]) {
      if ((subsets[i] & bit) !== 0) {
        x = b.neg(x);
      }
    }
    return x;
  });
  matrices(b).checkForm(g, form);
}

function invariants(b: Field, m: Matrix) {
  const a = matrices(b);
  const trace = (x: Matrix) => x.reduce((s, r, i) => b.add(s, r[i]), 0);
  const result: number[] = [];
  for (const sign of [1, b.neg(1)]) {
    const d = m.map((r, i) => r.map((t, j) => b.add(t, sign * Number(i === j))));
    let u = d;
    for (let k = 0; k < 8; k++) {
      result.push(eliminate(b, u).rank);
      u = a.times(d, u);
    }
  }
  let u = identity(8);
  for (let i = 0; i < 8; i++) {
    u = a.times(u, m);
    result.push(trace(u));
  }
  expect(a.solve(m).determinant).toBe(1);
  return result.join();
}

it('matches the split SO8 Jordan class distribution in both half-spin quotients by triality', async () => {
  const b = fields(3, false).base;
  function census(s: OrdinaryCharacterSelector) {
    const list: string[] = [];
    for (const f of s.classes({ limit: 4000 }).items) {
      for (const p of s.points(f.id, 3, { limit: 400 }).items) {
        const x = representative(s, f.id, 3, { key: p.key });
        let g = x.matrix;
        if (s.group.kind === 'half-spin') {
          const y = ordinarySpinMatrix(x);
          expect(y.field.order).toBe(3);
          expect(y.matrix.flat().every((t) => t < 3)).toBe(true);
          g = y.matrix;
          checkHalf(b, g, x.clifford!.volumeIndex!);
        }
        const centralizer = f.centralizerOrder!.terms.reduce(
          (s, t) => s + Number(t.coefficient.coefficients[0]) * 3 ** (t.twicePower / 2),
          0,
        );
        expect(Number.isInteger(centralizer)).toBe(true);
        list.push(centralizer + '|' + invariants(b, g));
      }
    }
    return list.sort();
  }
  const target = census(
    await open({
      kind: 'orthogonal',
      dimension: 8,
      form: 'split',
      group: 'SO',
      characteristic: 0,
      qMod4: 3,
    }),
  );
  for (const quotient of [0, 1] as const) {
    const actual = census(
      await open({ kind: 'half-spin', quotient, dimension: 8, form: 'split', qMod8: 3 }),
    );
    expect(actual).toEqual(target);
  }
}, 120000);
for (const q of [3, 5, 7, 9]) {
  it(
    'normalizes negative Frobenius and graph returns at ' + q,
    async () => {
      const qMod8 = (q % 8) as 1 | 3 | 5 | 7;
      const K = fields(q, false).over(2);
      for (const form of ['split', 'nonsplit'] as const) {
        const s = await open({ kind: 'regular-spin', form, dimension: 6, qMod8 });
        let count = 0;
        const done = new Set<string>();
        for (const f of s.classes({ limit: 3000 }).items) {
          const d = f.domain;
          if (
            d.kind !== 'four-sets' ||
            d.regularSpin?.kind !== 'outer' ||
            s.multiplicity(f.id, q) === '0'
          ) {
            continue;
          }
          const local = d.regularSpin;
          const key = [
            local.fixed?.partition.join(),
            local.fixed?.signs.join(),
            local.orientation,
            local.returns.map((t) => t.sign * t.degree),
          ].join('|');
          if (done.has(key)) {
            continue;
          }
          done.add(key);
          const x = representative(s, f.id, q);
          const y = ordinarySpinMatrix(x);
          expect(y.field.order).toBe(form === 'split' ? q : K.size);
          const tr = [0, 0];
          y.matrix.forEach((row, i) => {
            const j = (i.toString(2).split('1').length - 1) % 2;
            tr[j] = K.add(tr[j], row[i]);
          });
          if (form === 'nonsplit') {
            expect(K.pow(tr[0], q)).toBe(tr[1]);
          }
          count++;
        }
        expect(count).toBeGreaterThan(4);
      }
    },
    90000,
  );
}
for (const quotient of [0, 1] as const) {
  it(
    'preserves twisted half-spin volume and rational eigenspaces in quotient ' + quotient,
    async () => {
      for (const q of [5, 9]) {
        const qMod8 = (q % 8) as 1 | 5;
        const s = await open({
          kind: 'half-spin',
          volume: 1,
          quotient,
          dimension: 8,
          form: 'split',
          qMod8,
        });
        const b = fields(q, false).base;
        let count = 0;
        for (const f of s.classes({ limit: 3000 }).items) {
          const d = f.domain;
          if (
            d.kind !== 'four-sets' ||
            d.nonlifting === undefined ||
            s.multiplicity(f.id, q) === '0'
          ) {
            continue;
          }
          if (q === 9 && d.nonlifting.returns.some((t) => t.degree > 2)) {
            continue;
          }
          const x = representative(s, f.id, q);
          expect(x.multiplier).toBe(b.generator);
          expect(x.clifford?.norm).toBe(1);
          const y = ordinarySpinMatrix(x);
          checkHalf(b, y.matrix, x.clifford!.volumeIndex!);
          expect(matrices(b).solve(y.matrix).determinant).toBe(1);
          expect(y.matrix.flat().every((t) => t < q)).toBe(true);
          count++;
        }
        expect(count).toBeGreaterThan(40);
      }
    },
    120000,
  );
}
