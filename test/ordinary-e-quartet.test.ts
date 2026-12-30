import { it, expect } from 'vitest';
import {
  loadOrdinaryCharacterSelector as open,
  type OrdinaryE6Group,
  type OrdinaryE7Group,
} from '../src/ordinary/index.js';
import { ordinaryClassRepresentative as matrix } from '../src/ordinary/representatives/index.js';
import { formatOrdinaryLabel, parseOrdinaryLabel } from '../src/ordinary/notation/index.js';
import { fields } from '../src/ordinary/representatives/Field.js';
import { matrices, table, type Matrix } from '../src/ordinary/representatives/Matrix.js';
import { rank, verifyChains } from './ordinary-e-strings.js';
/** On A7 the minuscule module is Λ²(8) and its dual. */
function exterior(q: number, name: string, u: Matrix) {
  const E = fields(q, false).base,
    a = matrices(E);
  const parts = name.split('').map(Number);
  const ends = parts.map((_, i) => parts.slice(0, i + 1).reduce((s, x) => s + x, 0));
  const J = table(8, (i, j) => Number(i === j || (j === i + 1 && !ends.includes(j))));
  const pairs = J.flatMap((r, i) => r.flatMap((_, j) => (i < j ? [[i, j]] : [])));
  const wedge = table(28, (i, j) => {
    const [s, t] = pairs[i],
      [v, w] = pairs[j];
    return E.add(E.mul(J[s][v], J[t][w]), E.neg(E.mul(J[s][w], J[t][v])));
  });
  const minus = (M: Matrix) => table(M.length, (i, j) => E.add(M[i][j], E.neg(Number(i === j))));
  const A = minus(u),
    B = minus(wedge);
  let X = A,
    Y = B;
  for (let k = 1; k <= 28; k++) {
    const d = rank(E, Y);
    expect(rank(E, X), name + ' power ' + k).toBe(2 * d);
    if (d === 0) {
      return;
    }
    X = a.times(X, A);
    Y = a.times(Y, B);
  }
  throw new Error('A7 not unipotent');
}
for (const [g, count] of [
  [{ kind: 'e6', form: 'split', characteristic: 0, qMod3: 0, isogeny: 'adjoint' }, 16],
  [{ kind: 'e6', form: 'twisted', characteristic: 0, qMod3: 0, isogeny: 'adjoint' }, 20],
  [{ kind: 'e7', characteristic: 0, qMod12: 3, isogeny: 'adjoint' }, 110],
] as const satisfies readonly (readonly [OrdinaryE6Group | OrdinaryE7Group, number])[]) {
  it(
    'separates all quadratic type A pairs in ' + JSON.stringify(g),
    async () => {
      const q = 3,
        s = await open(g);
      let offset: number | null = 0;
      const seen = new Set<string>();
      while (offset !== null) {
        const page = s.classes({ offset, limit: 256 });
        offset = page.nextOffset;
        for (const f of page.items) {
          const d = f.domain;
          if (
            d.kind !== 'exceptional-centre' ||
            !/^A/.test(d.centralizerType) ||
            d.centralizerType.includes('D') ||
            s.multiplicity(f.id, q) === '0'
          ) {
            continue;
          }
          const signed = f.marks.some(
            (m) =>
              (m.kind === 'e7-column' &&
                m.reference.quadratic !== undefined &&
                m.reference.coxeter === undefined) ||
              (m.kind === 'e6-column' && m.involution !== undefined),
          );
          if (!signed) {
            continue;
          }
          const p = s.points(f.id, q, { limit: 1 }).items[0];
          const r = parseOrdinaryLabel(
            s,
            'class',
            formatOrdinaryLabel(s, f.id, { point: p.point }),
          );
          expect(r.point!.key).toBe(p.key);
          const x = matrix(s, f.id, q, { key: p.key });
          expect(x.minuscule?.roots?.rotation).toBeDefined();
          const k = x.minuscule!.roots!.quartet!;
          expect(k.sign * k.comparison).toBe(f.label.endsWith('+') ? 1 : -1);
          const strings = verifyChains(g, q, { ...f, label: f.label.slice(0, -1) }, x);
          if (d.centralizerType === 'A7') {
            exterior(q, f.label.slice(0, -1), x.unipotent);
          } else {
            expect(strings, f.label + ' ' + d.centralizerType).toBeGreaterThan(0);
          }
          seen.add(JSON.stringify(x.matrix));
        }
      }
      expect(seen.size).toBe(count);
    },
    240000,
  );
}
