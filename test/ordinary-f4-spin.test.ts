import { expect, it } from 'vitest';
import { loadOrdinaryCharacterSelector as open } from '../src/ordinary/index.js';
import { ordinaryClassRepresentative as matrix } from '../src/ordinary/representatives/index.js';
import { fields } from '../src/ordinary/representatives/Field.js';
import { matrices, identity } from '../src/ordinary/representatives/Matrix.js';
import { standardForm } from '../src/ordinary/representatives/Forms.js';
import {
  ordinaryF4SpinClass,
  spinCayleyClass,
  spinCayleyColumn,
} from '../src/unipotent/class-functions/selection/transport/index.js';
import { models } from '../src/ordinary/representatives/Exceptional.js';
import { vectorPart } from '../src/ordinary/representatives/f4/Square.js';
import { rootSystem } from '../src/ordinary/representatives/f4/Roots.js';
import { flagInput } from '../src/ordinary/representatives/f4/Spin.js';
import { eliminate } from './ordinary-matrix-kernel.js';

for (const q of [3, 5, 9] as const) {
  it(
    'lifts every Spin9 column with its signed rational flag at ' + q,
    async () => {
      const s = await open({ kind: 'f4', qMod12: q });
      const b = fields(q, false).base,
        a = matrices(b);
      let count = 0;
      for (const f of s.classes({ limit: 600 }).items) {
        if (
          f.domain.kind !== 'smith' ||
          f.domain.centralizerType !== 'B4' ||
          f.label === '111111111'
        ) {
          continue;
        }
        const x = matrix(s, f.id, q);
        const u = x.natural!.f4!.classical!;
        const root = rootSystem(models.f4, b);
        expect(vectorPart(models.f4, b, root.evaluate(x.natural!.f4!.word), false)).toEqual(u);
        a.checkForm(u, standardForm(b, 9, false));
        const partition = f.label.split('(')[0].split('').map(Number);
        // The +1 space of the involution is the vector module plus
        // a trivial line (also in characteristic three).
        const I = identity(26);
        const n = x.unipotent.map((r, i) => r.map((v, j) => b.add(v, b.neg(I[i][j]))));
        let h = x.semisimple.map((r, i) => r.map((v, j) => b.add(v, I[i][j])));
        for (let j = 0; j <= partition[0]; j++) {
          expect(eliminate(b, h).rank, f.label).toBe(
            Number(j === 0) + partition.reduce((s, d) => s + Math.max(0, d - j), 0),
          );
          h = a.times(n, h);
        }
        if (q === 9 && f.marks.some((m) => m.kind === 'split-flag')) {
          expect(ordinaryF4SpinClass(s, flagInput(b, u)).id).toBe(f.id);
        }
        if (q !== 9) {
          const input = { fieldSize: q, gram: standardForm(b, 9, false), unipotent: u };
          if (f.marks.some((m) => m.kind === 'split-flag')) {
            expect(ordinaryF4SpinClass(s, input).id).toBe(f.id);
          } else {
            const c = spinCayleyColumn(spinCayleyClass(input), q);
            expect(c.unipotentLabel).toBe(f.label.replace(/lift\((.*)\)/, '$1'));
          }
        }
        count++;
      }
      expect(count).toBe(25);
    },
    90000,
  );
}
