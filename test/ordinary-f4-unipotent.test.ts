import { it, expect } from 'vitest';
import { loadOrdinaryCharacterSelector as open } from '../src/ordinary/index.js';
import { ordinaryClassRepresentative as matrix } from '../src/ordinary/representatives/index.js';
import { fields } from '../src/ordinary/representatives/Field.js';
import { matrices, identity } from '../src/ordinary/representatives/Matrix.js';
import { models } from '../src/ordinary/representatives/Exceptional.js';
import { f4Datum, rootSystem } from '../src/ordinary/representatives/f4/Roots.js';
import { greenTable } from '../src/unipotent/green/ValueTables.js';
import { fixedFlags } from './ordinary-f4-flags.js';

for (const q of [2, 3, 4, 5, 9] as const) {
  it(
    'identifies component marks by the fixed flags of F4 over ' + q,
    async () => {
      const s = await open({ kind: 'f4', qMod12: q });
      const b = fields(q, false).base,
        a = matrices(b),
        table = greenTable(f4Datum(), q, { exact: true });
      const p = b.data.characteristic;
      let count = 0;
      for (const f of s.classes({ limit: 600 }).items) {
        const d = f.domain;
        if (d.kind !== 'smith' || d.centralizerType !== 'F4') {
          continue;
        }
        if (
          !/^(F4\(a3\)|A2$|A2_)/.test(f.label) &&
          !(p !== 2 && /^(B2|~A1|C3\(a1\)|F4\(a[12]\))/.test(f.label)) &&
          !(p === 2 && /^(~A2|~A1$|A1\+|A2\+|B2$|C3\(a1\)|\(~A2)/.test(f.label))
        ) {
          continue;
        }
        const x = matrix(s, f.id, q);
        expect(x.semisimple).toEqual(identity(26));
        expect(x.matrix).toEqual(x.unipotent);
        expect(a.power(x.matrix, BigInt(p) ** 5n)).toEqual(identity(26));
        const expected = table.scalar[0][table.columnNames.indexOf(f.label)].toBigInt();
        if (q === p && expected < 500000n) {
          const chart = x.natural!.f4!;
          const R = rootSystem(models.f4, fields(q, false).over(chart.field.order === q ? 1 : 2));
          let u = R.evaluate(chart.word);
          if (chart.conjugator) {
            u = R.a.conjugate(chart.conjugator, u);
          }
          expect(BigInt(fixedFlags(q, u)), f.label).toBe(expected);
        }
        count++;
      }
      expect(count).toBeGreaterThan(5);
    },
    150000,
  );
}
