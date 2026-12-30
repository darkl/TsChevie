import { it, expect } from 'vitest';
import {
  loadOrdinaryCharacterSelector as open,
  type OrdinaryE6Group,
  type OrdinaryE7Group,
} from '../src/ordinary/index.js';
import { ordinaryClassRepresentative as matrix } from '../src/ordinary/representatives/index.js';
import { fields, splittingField } from '../src/ordinary/representatives/Field.js';
import {
  matrices,
  reversal,
  table,
  identity,
  equal,
} from '../src/ordinary/representatives/Matrix.js';
import { spinCayleyClass } from '../src/unipotent/class-functions/selection/transport/index.js';
import { rank } from './ordinary-e-strings.js';

for (const [g, wanted] of [
  [{ kind: 'e6', form: 'split', characteristic: 0, qMod3: 0, isogeny: 'adjoint' }, 31],
  [{ kind: 'e6', form: 'twisted', characteristic: 0, qMod3: 0, isogeny: 'adjoint' }, 43],
  [{ kind: 'e7', characteristic: 0, qMod12: 3, isogeny: 'adjoint' }, 318],
] as const satisfies readonly (readonly [OrdinaryE6Group | OrdinaryE7Group, number])[]) {
  it(
    'lifts odd orthogonal centralizers in ' + JSON.stringify(g),
    async () => {
      const q = 3,
        s = await open(g),
        b = fields(q, g.kind === 'e6' && g.form === 'twisted').base;
      let offset: number | null = 0,
        count = 0;
      const forms = new Set<string>();
      while (offset !== null) {
        const page = s.classes({ offset, limit: 256 });
        offset = page.nextOffset;
        for (const f of page.items) {
          const d = f.domain;
          if (
            d.kind !== 'exceptional-centre' ||
            !d.centralizerType.includes('D') ||
            /^1+(,11)*$/.test(f.label) ||
            s.multiplicity(f.id, q) === '0' ||
            f.marks.some((t) => t.kind === 'e7-column' && t.reference.quadratic !== undefined)
          ) {
            continue;
          }
          try {
            const x = matrix(s, f.id, q),
              L = x.minuscule!.orthogonal!;
            const E = splittingField(b, L.degree),
              a = matrices(E),
              v = L.vector,
              n = v.length;
            const J = reversal(n);
            a.checkForm(v, J);
            const N = table(n, (i, j) => E.add(v[i][j], E.neg(Number(i === j))));
            let power = identity(n);
            for (let i = 1; i <= Math.max(...L.partition); i++) {
              power = a.times(power, N);
              expect(rank(E, power), f.label).toBe(
                L.partition.reduce((r, d) => r + Math.max(0, d - i), 0),
              );
            }
            expect(equal(matrices(b).power(x.unipotent, 27n), identity(x.matrix.length))).toBe(
              true,
            );
            const name = L.label;
            if (/\((11|2)\)$/.test(name)) {
              const H = identity(n),
                r = n / 2;
              if (L.armOrder === 2) {
                const z = E.pow(E.generator, (E.size - 1) / 4);
                H[r - 1][r] = z;
                H[r][r - 1] = 1;
                H[r][r] = E.neg(z);
              }
              const gram = a.times(a.star(H), a.times(J, H));
              const unipotent = a.conjugate(a.solve(H).inverse, v);
              expect(unipotent.flat().every((c) => c < q)).toBe(true);
              const data = spinCayleyClass({ fieldSize: q, gram, unipotent });
              expect(data.partition).toEqual(L.partition);
              const size = name.startsWith('5331') ? 3 : 1;
              const index = [...new Set(data.partition.filter((t) => t % 2 === 1))].indexOf(size);
              const m = data.partition.filter((k) => k === size).length;
              const split = (-1) ** (m / 2) * data.signs[index];
              expect(split, name).toBe(
                (name.endsWith('(11)') ? 1 : -1) * (L.armOrder === 2 && size === 1 ? -1 : 1),
              );
              forms.add(name + ':' + L.armOrder);
            }
          } catch (error) {
            throw new Error(
              f.label +
                ' ' +
                d.centralizerType +
                ' order ' +
                d.armOrder +
                ' ' +
                d.embedding!.twist.join(),
              { cause: error },
            );
          }
          count++;
        }
      }
      expect(count).toBe(wanted);
      expect(forms.size).toBeGreaterThanOrEqual(8);
    },
    300000,
  );
}
