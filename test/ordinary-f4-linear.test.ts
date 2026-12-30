import { it, expect } from 'vitest';
import { loadOrdinaryCharacterSelector as open } from '../src/ordinary/index.js';
import { ordinaryClassRepresentative as matrix } from '../src/ordinary/representatives/index.js';
import {
  parseOrdinaryLabel as parse,
  formatOrdinaryLabel as fmt,
} from '../src/ordinary/notation/index.js';
import { fields } from '../src/ordinary/representatives/Field.js';
import { matrices, identity } from '../src/ordinary/representatives/Matrix.js';
import { models } from '../src/ordinary/representatives/Exceptional.js';
import { vectorPart } from '../src/ordinary/representatives/f4/Square.js';
import { flagInput } from '../src/ordinary/representatives/f4/Spin.js';
import {
  spinCayleyClass,
  spinCayleyColumn,
  ordinaryF4SpinClass,
} from '../src/unipotent/class-functions/selection/transport/index.js';
import { rootSystem } from '../src/ordinary/representatives/f4/Roots.js';

for (const q of [2, 3, 4, 5, 7, 9] as const) {
  it(
    'lifts the based linear centralizers and their cyclic fibres in F4 at ' + q,
    async () => {
      const s = await open({ kind: 'f4', qMod12: q });
      const b = fields(q, false).base,
        a = matrices(b);
      const seen = new Map<string, Set<string>>();
      for (const f of s.classes({ limit: 600 }).items) {
        const d = f.domain;
        if (
          d.kind !== 'smith' ||
          !d.centralizerType.includes('A') ||
          /[BC]/.test(d.centralizerType) ||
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
        expect(a.power(x.unipotent, BigInt(b.data.characteristic) ** 4n)).toEqual(identity(26));
        if (f.label.startsWith('4,2@')) {
          const chart = x.natural!.f4!;
          const E = fields(q, false).over(chart.field.order === q ? 1 : 2);
          const R = rootSystem(models.f4, E);
          let u = R.evaluate(chart.word);
          if (chart.conjugator) {
            u = R.a.conjugate(chart.conjugator, u);
          }
          const v = vectorPart(models.f4, b, u, true);
          const input = flagInput(b, v);
          const j = Number(f.label.at(-1));
          if (j % 2 === 0) {
            const sign = (-1) ** ((q - 1 + j) / 2);
            expect(ordinaryF4SpinClass(s, input).label).toBe(sign === 1 ? '531(1)' : '531(z)');
          } else {
            expect(
              spinCayleyColumn(spinCayleyClass(input), (q % 8) as 1 | 3 | 5 | 7).unipotentLabel,
            ).toBe('531(11,2)');
          }
        }
        if (f.label.includes('@')) {
          const k = f.series + '/' + f.label.split('@')[0];
          const packet = seen.get(k) ?? new Set();
          packet.add(JSON.stringify(x.matrix));
          seen.set(k, packet);
          expect(packet.size, k).toBe(1 + Number(f.label.at(-1)));
        }
      }
      expect(seen.size).toBeGreaterThan(0);
    },
    120000,
  );
}
