import { it, expect } from 'vitest';
import {
  loadOrdinaryCharacterSelector as open,
  type OrdinaryE6Group,
  type OrdinaryE7Group,
} from '../src/ordinary/index.js';
import { ordinaryClassRepresentative as matrix } from '../src/ordinary/representatives/index.js';
import { fields, splittingField } from '../src/ordinary/representatives/Field.js';
import { matrices, equal, identity } from '../src/ordinary/representatives/Matrix.js';
import { checkQuadratic } from '../src/ordinary/representatives/Quadratic.js';
import { rank } from './ordinary-e-strings.js';

for (const [g, wanted] of [
  [{ kind: 'e6', form: 'split', isogeny: 'adjoint', characteristic: 2, qMod3: 2 }, 23],
  [{ kind: 'e6', form: 'twisted', isogeny: 'adjoint', characteristic: 2, qMod3: 2 }, 61],
  [{ kind: 'e7', isogeny: 'adjoint', characteristic: 2, qMod3: 2 }, 122],
] as const satisfies readonly (readonly [OrdinaryE6Group | OrdinaryE7Group, number])[]) {
  it(
    'realizes the rational D returns of ' + JSON.stringify(g),
    async () => {
      const q = 2,
        s = await open(g),
        b = fields(q, g.kind === 'e6' && g.form === 'twisted').base,
        a = matrices(b);
      let offset: number | null = 0,
        count = 0;
      while (offset !== null) {
        const page = s.classes({ limit: 256, offset });
        offset = page.nextOffset;
        for (const f of page.items) {
          const d = f.domain;
          if (
            d.kind !== 'exceptional-centre' ||
            !d.centralizerType.includes('D') ||
            /^1+(,11)?$/.test(f.label) ||
            s.multiplicity(f.id, q) === '0'
          ) {
            continue;
          }
          try {
            const x = matrix(s, f.id, q),
              L = x.minuscule!.orthogonal!;
            expect(equal(a.power(x.unipotent, 16n), identity(x.matrix.length))).toBe(true);
            const E = splittingField(b, L.degree);
            const w = L.vector;
            const n = w.length;
            checkQuadratic(
              E,
              w,
              identity(n).map((row, i) => row.map((_, j) => Number(i < n / 2 && i + j === n - 1))),
            );
            expect(L.label).toBe(f.label.split(',')[0]);
            expect(L.armOrder).toBe(d.armOrder);
            const v = w.map((row, i) => row.map((c, j) => c ^ Number(i === j)));
            let h = identity(n);
            for (let k = 1; k <= Math.max(...L.partition); k++) {
              h = matrices(E).times(h, v);
              expect(rank(E, h), f.label + ' at power ' + k).toBe(
                L.partition.reduce((s, d) => s + Math.max(0, d - k), 0),
              );
            }
            expect(equal(a.times(x.semisimple, x.unipotent), x.matrix)).toBe(true);
          } catch (error) {
            throw new Error(
              f.label +
                ' on ' +
                d.centralizerType +
                ' order ' +
                d.armOrder +
                ' ' +
                d.embedding!.twist.join(''),
              { cause: error },
            );
          }
          count += Number(s.multiplicity(f.id, q));
        }
      }
      expect(count).toBe(wanted);
    },
    240000,
  );
}
