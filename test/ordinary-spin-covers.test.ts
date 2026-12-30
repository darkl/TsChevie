import { it, expect } from 'vitest';
import {
  loadOrdinaryCharacterSelector as open,
  type OrdinaryGroup,
} from '../src/ordinary/index.js';
import {
  ordinaryClassRepresentative as representative,
  ordinarySpinMatrix,
} from '../src/ordinary/representatives/index.js';
import { fields } from '../src/ordinary/representatives/Field.js';
import { identity, matrices, type Matrix } from '../src/ordinary/representatives/Matrix.js';
import {
  spinorNorm,
  spinCayleyClass,
  spinJordanTransport,
  spinCliffordTransport,
} from '../src/index.js';
import { eliminate } from './ordinary-matrix-kernel.js';

function product(x: Matrix, y: Matrix) {
  return x.map((r) => r.map((_, j) => r.reduce((t, v, i) => t + v * y[i][j], 0) % 3));
}

it('partitions Sp4(3) by the exterior matrices of Spin5(3)', async () => {
  const s = await open({ kind: 'spin', dimension: 5, qMod8: 3, form: 'split' });
  // Reversion followed by the top exterior coefficient.
  const gram = [
    [0, 0, 0, 1],
    [0, 0, 1, 0],
    [0, 2, 0, 0],
    [2, 0, 0, 0],
  ];
  const a = matrices(fields(3, false).base);
  const generators = [...identity(4), [1, 1, 0, 0]].map((v) => {
    const w = product([v], gram)[0];
    const g = v.map((x, i) => v.map((_, j) => (Number(i === j) + x * w[j]) % 3));
    return [g, a.solve(g).inverse];
  });
  const seen = new Set<string>();
  for (const f of s.classes({ limit: 500 }).items) {
    for (const p of s.points(f.id, 3, { limit: 100 }).items) {
      const x = representative(s, f.id, 3, { key: p.key });
      const { matrix: m } = ordinarySpinMatrix(x);
      a.checkForm(m, gram);
      expect(seen.has(m.join()), f.label).toBe(false);
      seen.add(m.join());
      const todo: Matrix[] = [m];
      for (const h of todo) {
        for (const [g, inverse] of generators) {
          const z = product(g, product(h, inverse));
          if (!seen.has(z.join())) {
            todo.push(z);
            seen.add(z.join());
          }
        }
      }
    }
  }
  expect(seen.size).toBe(51840);
}, 60000);

const groups: OrdinaryGroup[] = [
  { kind: 'spin', dimension: 6, form: 'split', qMod8: 3 },
  { kind: 'spin', dimension: 6, form: 'nonsplit', qMod8: 3 },
  { kind: 'gspin', dimension: 6, form: 'nonsplit', qMod8: 3 },
  { kind: 'omega', dimension: 7, form: 'split', qMod8: 3 },
  { kind: 'pomega', dimension: 6, form: 'nonsplit', qMod8: 3 },
  { kind: 'spin', dimension: 8, form: 'split', qMod8: 3 },
  { kind: 'spin', dimension: 8, form: 'nonsplit', qMod8: 3 },
  { kind: 'half-spin-image', dimension: 8, form: 'split', qMod8: 3, quotient: 0 },
  { kind: 'half-spin', dimension: 8, form: 'split', qMod8: 3, quotient: 1, volume: 0 },
];
for (const group of groups) {
  if (!('dimension' in group) || !('form' in group)) {
    continue;
  }
  it(
    'checks each rational projection and norm in ' +
      group.kind +
      group.dimension +
      ' ' +
      group.form,
    async () => {
      const s = await open(group),
        q = 3;
      let offset: number | null = 0,
        count = 0,
        expected = 0;
      const a = matrices(fields(q, false).base);
      while (offset !== null) {
        const page = s.classes({ offset, limit: 1000 });
        for (const f of page.items) {
          expected += Number(s.multiplicity(f.id, q));
          for (const t of s.points(f.id, q, { limit: 200 }).items) {
            const x = representative(s, f.id, q, { key: t.key });
            const c = x.clifford!;
            expect(spinorNorm({ fieldSize: q, gram: x.gram!, matrix: x.matrix }), f.label).toBe(
              c.norm === 1 ? 1 : -1,
            );
            if (group.kind !== 'gspin') {
              expect(c.norm).toBe(1);
            }
            const u = x.unipotent.map((row, i) => row.map((v, j) => (v + 2 * Number(i === j)) % 3));
            let power = identity(group.dimension);
            const part = x.primary.flatMap((p) =>
              Array.from(
                { length: p.degree * (1 + Number(p.sign !== undefined)) },
                () => p.partition,
              ).flat(),
            );
            for (let i = 1; i <= Math.max(...part); i++) {
              power = a.times(power, u);
              expect(eliminate(fields(q, false).base, power).rank).toBe(
                part.reduce((s, k) => s + Math.max(k - i, 0), 0),
              );
            }
            if (c.volumeIndex !== undefined) {
              const { matrix } = ordinarySpinMatrix(x);
              expect(matrix).toHaveLength(8);
              expect(a.solve(matrix).determinant).toBe(1);
            }
            count++;
          }
        }
        offset = page.nextOffset;
      }
      expect(expected).toBeGreaterThan(0);
      expect(count).toBe(expected);
      if (group.kind === 'pomega') {
        expect(count).toBe(20);
      }
    },
    90000,
  );
}

for (const dimension of [7, 8]) {
  it(
    'recovers the ordered primitive and both transport marks on Spin' + dimension,
    async () => {
      const s = await open({ kind: 'spin', dimension, qMod8: 3, form: 'split' });
      let offset: number | null = 0,
        checked = 0;
      const references = new Map<string, ReturnType<typeof representative>>();
      while (offset !== null) {
        const page = s.classes({ offset, limit: 1000 });
        for (const f of page.items) {
          const lift = f.marks.find((m) => m.kind === 'lift'),
            m = f.marks.find((m) => m.kind === 'cayley');
          if (
            !lift ||
            !m ||
            m.eigenvalue !== 1 ||
            m.partition.reduce((s, n) => s + n, 0) !== dimension
          ) {
            continue;
          }
          const x = representative(s, f.id, 3);
          const gram = x.gram!;
          const cayley = spinCayleyClass({
            fieldSize: 3,
            gram: gram.map((row) => row.map((v) => (2 * v) % 3)),
            unipotent: x.unipotent,
          });
          expect(cayley).toEqual({ partition: m.partition, signs: m.signs });
          const name = JSON.stringify([m, lift.orientation]);
          if (lift.spinor === 1 && lift.lift === 1) {
            references.set(name, x);
          }
          const y = references.get(name)!;
          // On nonsplit restrictions both transporter signs can occur.
          // The chosen positive reference uses the identity.
          const h =
            lift.spinor === 1
              ? { fieldSize: 3, gram, matrix: identity(dimension) }
              : spinJordanTransport({
                  fieldSize: 3,
                  gram,
                  reference: { unipotent: y.unipotent },
                  actual: { unipotent: x.unipotent },
                });
          const pair = spinCliffordTransport({ ...h, reference: y.clifford!, actual: x.clifford! });
          expect(pair.lift).toBe(lift.lift);
          if (lift.spinor === -1) {
            expect(pair.spinor).toBe(-1);
            checked++;
          }
        }
        offset = page.nextOffset;
      }
      expect(checked).toBeGreaterThan(0);
    },
    90000,
  );
}
for (const [dimension, form, q] of [
  [6, 'split', 5],
  [6, 'nonsplit', 3],
  [8, 'split', 9],
] as const) {
  it(
    'represents both central volume translates in Spin' + dimension + ' ' + form + ' over ' + q,
    async () => {
      const s = await open({ kind: 'spin', dimension, form, qMod8: (q % 8) as 1 | 3 | 5 | 7 });
      const E = fields(q, false).over(form === 'split' ? 1 : 2);
      const a = matrices(E),
        r = dimension / 2;
      let offset: number | null = 0,
        count = 0;
      while (offset !== null) {
        const page = s.classes({ offset, limit: 1000 });
        for (const f of page.items) {
          if (!f.marks.some((m) => m.kind === 'cayley' && m.partition.length === dimension)) {
            continue;
          }
          const l = f.marks.find((m) => m.kind === 'lift')!;
          const x = representative(s, f.id, q);
          const spin = ordinarySpinMatrix(x);
          const z = E.pow(E.generator, (E.size - 1) / 4);
          const expected = identity(2 ** r).map((row, i) => {
            const degree = i.toString(2).split('1').length - 1;
            let scalar = 1;
            if (l.side === 1) {
              scalar = E.pow(z, r);
              if ((r - degree) % 2 !== 0) {
                scalar = E.neg(scalar);
              }
            }
            if (l.lift === -1) {
              scalar = E.neg(scalar);
            }
            return row.map((k) => scalar * k);
          });
          expect(spin.matrix).toEqual(expected);
          expect(a.solve(spin.matrix).determinant).toBe(1);
          expect(() => ordinarySpinMatrix(x, 2)).toThrow(/dimension limit/);
          count++;
        }
        offset = page.nextOffset;
      }
      expect(count).toBe(4);
    },
    60000,
  );
}
