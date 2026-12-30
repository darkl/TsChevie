import { expect, it } from 'vitest';
import { loadOrdinaryCharacterSelector as open } from '../src/ordinary/index.js';
import {
  formatOrdinaryLabel as format,
  parseOrdinaryLabel as parse,
} from '../src/ordinary/notation/index.js';
import { ordinaryClassRepresentative as matrix } from '../src/ordinary/representatives/index.js';
import { fields, type Field } from '../src/ordinary/representatives/Field.js';
import { identity, matrices, type Matrix } from '../src/ordinary/representatives/Matrix.js';
import { eliminate } from './ordinary-matrix-kernel.js';

function filtration(b: Field, u: Matrix, partition: readonly number[]) {
  const a = matrices(b),
    n = u.length;
  const shift = u.map((row, i) => row.map((x, j) => x ^ Number(i === j)));
  let power = identity(n);
  const kernels: Matrix[] = [];
  for (let i = 1; i <= Math.max(...partition); i++) {
    power = a.times(power, shift);
    const { kernel } = eliminate(b, power);
    expect(kernel.length).toBe(partition.reduce((s, d) => s + Math.min(i, d), 0));
    kernels.push(kernel);
  }
  return kernels;
}

/** On each test shape the longer chains meet ker N^s in totally
 * singular vectors. The remaining binary form has 2q-1 or 1 zeros. */
function zeros(b: Field, Q: Matrix, kernel: Matrix) {
  let count = 0;
  for (let x = 0; x < b.size ** kernel.length; x++) {
    const v = Array<number>(Q.length).fill(0);
    let digit = x;
    for (const row of kernel) {
      for (const [i, y] of row.entries()) {
        v[i] ^= b.mul(y, digit % b.size);
      }
      digit = Math.floor(digit / b.size);
    }
    let value = 0;
    for (const [i, y] of v.entries()) {
      for (const [j, z] of v.entries()) {
        value ^= b.mul(b.mul(y, z), Q[i][j]);
      }
    }
    count += Number(value === 0);
  }
  return count / b.size ** (kernel.length - 2);
}

for (const form of ['split', 'nonsplit'] as const) {
  for (const dimension of [6, 8, 12] as const) {
    it(
      'recovers the ordered rational bits on the singular filtration in O' + dimension + ' ' + form,
      async () => {
        const s = await open({
          kind: 'orthogonal',
          group: 'O',
          dimension,
          form,
          characteristic: 2,
        });
        let offset: number | null = 0,
          count = 0;
        while (offset !== null) {
          const page = s.classes({ offset, limit: 1000 });
          for (const f of page.items) {
            const d = f.domain;
            if (d.kind !== 'orthogonal-class' || d.slots.length !== 0) {
              continue;
            }
            const p = (d.fixed ?? d.plusOne)?.partition;
            if (!p || !['4,1,1', '6,2', '3,3,1,1', '5,5,2'].includes(p.join())) {
              continue;
            }
            const bit = f.label.endsWith('(1)') || f.label.endsWith('(2)');
            // Connected labels twist the smallest size. Outer labels shift
            // V(2) in 552, but shift V(4), not W(1), in 411.
            const minus = bit !== (dimension !== 6 && form === 'nonsplit');
            for (const q of [2, 4]) {
              const b = fields(q, false).base;
              const x = matrix(s, f.id, q);
              const kernels = filtration(b, x.unipotent, p);
              expect(zeros(b, x.quadratic!, kernels[Math.min(...p) - 1]), f.label).toBe(
                minus ? 1 : 2 * q - 1,
              );
              count++;
            }
          }
          offset = page.nextOffset;
        }
        expect(count).toBe(dimension === 8 ? 8 : 4);
      },
      60000,
    );
  }
  for (const group of ['GSO', 'GO', 'PSO', 'PGO', 'PSO-image', 'PO-image'] as const) {
    it(
      'checks relative Jordan types and the central quotient of ' + group + '6 ' + form,
      async () => {
        const s = await open({ kind: 'orthogonal', group, dimension: 6, form, characteristic: 2 });
        const b = fields(4, false).base;
        let count = 0;
        for (const f of s.classes({ limit: 150 }).items) {
          const d = f.domain;
          if (d.kind !== 'orthogonal-class' || s.multiplicity(f.id, 4) === '0') {
            continue;
          }
          const scalar = group === 'GSO' || group === 'GO';
          const a = s.points(f.id, 4, { limit: 100 }).items;
          const point = a.find((p) => !scalar || p.parameters.values[0] === '1')!;
          const x = matrix(s, f.id, 4, { parameters: point.parameters });
          expect(x.point.key).toBe(point.key);
          expect(x.multiplier).toBe(scalar ? 3 : 1);
          if (!scalar) {
            expect(x.quotient?.stabilizer).toBe(1);
          }
          const fixed = (d.plusOne ?? d.fixed)?.partition ?? [];
          const shapes = d.slots.flatMap((t) =>
            Array.from({ length: 2 * t.degree }, () => t.partition).flat(),
          );
          filtration(b, x.unipotent, [...fixed, ...shapes]);
          const check = Array.from({ length: 6 }, (_, i) => i);
          for (const i of check) {
            for (const j of check) {
              const v = check.map((h) => Number(h === i || h === j));
              const w = x.matrix.map((row) => row.reduce((sum, t, k) => sum ^ b.mul(t, v[k]), 0));
              function Q(z: number[]) {
                let t = b.mul(z[0], z[5]) ^ b.mul(z[1], z[4]) ^ b.mul(z[2], z[3]);
                if (form === 'nonsplit') {
                  t ^= b.mul(z[2], z[2]) ^ b.mul(2, b.mul(z[3], z[3]));
                }
                return t;
              }
              expect(Q(w)).toBe(b.mul(x.multiplier!, Q(v)));
            }
          }
          count++;
        }
        expect(count).toBeGreaterThan(10);
      },
      60000,
    );
  }
}

for (const kind of ['spin', 'omega', 'pomega', 'gspin', 'half-spin', 'half-spin-image'] as const) {
  it('retains the characteristic-two rational target of ' + kind, async () => {
    for (const quotient of [0, 1] as const) {
      const frame = { dimension: 8, form: 'split', characteristic: 2 } as const;
      const s = await open(
        kind === 'half-spin' || kind === 'half-spin-image'
          ? { kind, ...frame, quotient }
          : { kind, ...frame },
      );
      const f = s.classes({ limit: 300 }).items.find((f) => f.label.endsWith('62(2)'))!;
      const p = s.points(f.id, 4, { limit: 2 }).items.at(-1)!;
      const x = matrix(s, f.id, 4, { key: p.key });
      const text = format(s, f.id, { point: x.point.point });
      expect(parse(s, 'class', text).point?.key).toBe(p.key);
      expect(x.matrix).toHaveLength(8);
      expect(x.multiplier).toBe(kind === 'gspin' ? 3 : 1);
      if (kind !== 'half-spin' && kind !== 'half-spin-image') {
        break;
      }
    }
  });
}
