import { it, expect } from 'vitest';
import { loadOrdinaryCharacterSelector as open } from '../src/ordinary/index.js';
import { ordinaryClassRepresentative as matrix } from '../src/ordinary/representatives/index.js';
import {
  parseOrdinaryLabel as parse,
  formatOrdinaryLabel as fmt,
} from '../src/ordinary/notation/index.js';
import { fields } from '../src/ordinary/representatives/Field.js';
import { matrices, identity } from '../src/ordinary/representatives/Matrix.js';
import { ordinaryF4ComponentClasses } from '../src/unipotent/class-functions/selection/exceptional/ComponentTransport.js';
import { standardForm } from '../src/ordinary/representatives/Forms.js';
import { eliminate } from './ordinary-matrix-kernel.js';

for (const q of [2, 3, 4, 5, 9]) {
  it(
    'realizes all classical Levi chain marks in F4 over ' + q,
    async () => {
      const s = await open({ kind: 'f4', qMod12: q as 2 | 3 | 4 | 5 | 9 });
      const b = fields(q, false).base,
        a = matrices(b);
      let count = 0;
      for (const f of s.classes({ limit: 600 }).items) {
        const d = f.domain;
        if (
          d.kind !== 'smith' ||
          !['B2', 'B3', 'C3', 'B2+A1', 'C3+A1'].includes(d.centralizerType) ||
          s.multiplicity(f.id, q) === '0'
        ) {
          continue;
        }
        const x = matrix(s, f.id, q);
        expect(x.matrix).toEqual(a.times(x.unipotent, x.semisimple));
        expect(parse(s, 'class', fmt(s, f.id, { point: x.point.point })).point?.key).toBe(
          x.point.key,
        );
        expect(x.determinant).toBe(1);
        expect(a.power(x.unipotent, BigInt(b.data.characteristic) ** 5n)).toEqual(identity(26));
        if (
          d.centralizerType === 'C3+A1' &&
          f.label.startsWith('42(') &&
          f.label.endsWith(',2') &&
          q < 9
        ) {
          const primary = {
            six: {
              fieldSize: q,
              gram: standardForm(b, 6, true),
              unipotent: x.natural!.f4!.classical!,
            },
            plane: {
              fieldSize: q,
              gram: standardForm(b, 2, true),
              unipotent: [
                [1, 1],
                [0, 1],
              ],
            },
          };
          expect(ordinaryF4ComponentClasses(s, { primary }).map((c) => c.id)).toEqual([f.id]);
        }
        if (d.centralizerType === 'C3+A1' && f.label.endsWith(',11')) {
          // On 6 tensor 2 the external involution is -1. The two copies
          // of the natural module see exactly the local chain lengths.
          const part = f.label.split(/[,(]/)[0].split('').map(Number);
          const neg = x.semisimple.map((r, i) => r.map((v, j) => b.add(v, b.neg(Number(i === j)))));
          const N = x.unipotent.map((r, i) => r.map((v, j) => b.add(v, b.neg(Number(i === j)))));
          let u = neg;
          for (let j = 0; j <= 6; j++) {
            expect(eliminate(b, u).rank, f.label).toBe(
              2 * part.reduce((s, t) => s + Math.max(0, t - j), 0),
            );
            u = a.times(N, u);
          }
        }
        count++;
      }
      expect(count).toBeGreaterThan(24);
    },
    120000,
  );
}
