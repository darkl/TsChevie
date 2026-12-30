import { it, expect } from 'vitest';
import {
  loadOrdinaryCharacterSelector as open,
  type OrdinaryE7Group,
} from '../src/ordinary/index.js';
import { ordinaryClassRepresentative as matrix } from '../src/ordinary/representatives/index.js';
import { fields, splittingField } from '../src/ordinary/representatives/Field.js';
import { equal, identity, matrices } from '../src/ordinary/representatives/Matrix.js';
import { action, arrows } from '../src/ordinary/representatives/minuscule/Roots.js';
import { minuscule } from '../src/ordinary/representatives/minuscule/Module.js';

const nodes = new Map<string, number[]>([
  ['A2', [0, 2]],
  ['A2+A1', [0, 1, 2]],
  ['A3+A2', [0, 2, 3, 5, 6]],
  ['A4', [0, 2, 3, 4]],
  ['A4+A1', [0, 2, 3, 4, 6]],
  ['A6', [0, 2, 3, 4, 5, 6]],
  ['D5(a1)', [0, 1, 2, 3, 4]],
  ['E6(a1)', [0, 1, 2, 3, 4, 5]],
  ['D4(a1)', [1, 2, 3, 4]],
  ['D4(a1)+A1', [1, 2, 3, 4, 6]],
]);
for (const [g, q] of [
  [{ kind: 'e7', isogeny: 'regular', characteristic: 2, qMod3: 1 }, 4],
  [{ kind: 'e7', isogeny: 'adjoint', characteristic: 0, qMod12: 3 }, 3],
  [{ kind: 'e7', isogeny: 'simple', characteristic: 0, qMod12: 5 }, 5],
  [{ kind: 'e7', isogeny: 'simply-connected', characteristic: 0, qMod12: 5 }, 5],
] as const satisfies readonly (readonly [OrdinaryE7Group, number])[]) {
  it(
    'recovers the component from the actual minuscule return over ' + q + ' in ' + g.isogeny,
    async () => {
      const s = await open(g),
        b = fields(q, false).base;
      const m = minuscule(7),
        W = m.datum,
        R = arrows(m);
      const checked = new Set<string>();
      const distinct = new Set<string>();
      let offset: number | null = 0;
      while (offset !== null) {
        const page = s.classes({ limit: 256, offset });
        offset = page.nextOffset;
        for (const f of page.items) {
          const [name, mark] = f.label.split(':');
          const J = nodes.get(name),
            d = f.domain;
          if (
            J === undefined ||
            (q === 4 && name === 'A3+A2') ||
            d.kind !== 'exceptional-centre' ||
            d.centralizerType !== 'E7' ||
            s.multiplicity(f.id, q) === '0' ||
            checked.has(f.label)
          ) {
            continue;
          }
          if (q === 5 && name === 'D4(a1)+A1') {
            expect(() => matrix(s, f.id, q)).toThrow(/Unsupported rational/);
            continue;
          }
          const x = matrix(s, f.id, q);
          const { word, rotation } = x.minuscule!.roots!;
          let degree = 1 + Number(mark);
          if (q === 4) {
            degree = ['1', '(12)', '(123)'].indexOf(mark) + 1;
          }
          const E = splittingField(b, degree),
            a = matrices(E);
          const H = rotation?.conjugator ?? identity(56);
          expect(rotation?.field.order ?? q).toBe(E.size);
          expect(equal(a.conjugate(H, action(m, E).word(word)), x.unipotent)).toBe(true);
          const C = a.times(
            a.solve(H).inverse,
            H.map((row) => row.map((t) => E.pow(t, q))),
          );
          const perm = C.map((_, j) => C.findIndex((row) => row[j] !== 0));
          expect(new Set(perm).size).toBe(56);
          if (name.startsWith('D4')) {
            // The three perpendicular A1 factors in E7, omitting
            // the one bearing a regular element in D4(a1)+A1.
            const roots = R.map((_, r) => r).filter((r) =>
              J.every((i) => W.generators[i][r] === r),
            );
            expect(roots.length).toBe(7 - J.length);
            const indices = roots.map((r) => {
              const { high, low } = R[r][0];
              const h = perm[high],
                l = perm[low];
              return roots.findIndex((k) =>
                R[k].some((e) => (e.high === h && e.low === l) || (e.high === l && e.low === h)),
              );
            });
            expect(indices.slice().sort()).toEqual(roots.map((_, i) => i));
            expect(indices.filter((j, i) => i !== j).length).toBe(degree === 1 ? 0 : degree);
          } else {
            // Restrict every weight to the connected centre of the
            // supporting Levi, using the inverse Cartan matrix.
            for (const [i, w] of m.weights.entries()) {
              const z = m.weights[perm[i]];
              for (const [k, row] of m.dual.entries()) {
                if (!J.includes(k)) {
                  const difference = row.reduce(
                    (s, c, j) => s + c.mul(2 * (z[j] - (degree === 1 ? 1 : -1) * w[j])).toBigInt(),
                    0n,
                  );
                  expect(difference).toBe(0n);
                }
              }
            }
          }
          checked.add(f.label);
          distinct.add(JSON.stringify(x.unipotent));
        }
      }
      expect(checked.size).toBe(q === 4 ? 19 : q === 3 ? 20 : 18);
      expect(distinct.size).toBe(checked.size);
    },
    240000,
  );
}
