import { expect, it } from 'vitest';
import { loadOrdinaryCharacterSelector as open } from '../src/ordinary/index.js';
import { ordinaryClassRepresentative as matrix } from '../src/ordinary/representatives/index.js';
import { parseOrdinaryLabel, formatOrdinaryLabel } from '../src/ordinary/notation/index.js';
import { rank } from './ordinary-e-strings.js';
import { fields } from '../src/ordinary/representatives/Field.js';
import { equal, matrices, table } from '../src/ordinary/representatives/Matrix.js';

// In the 56 the projective involution has two 28-spaces. They
// contain the 27 and its dual respectively, so the Fq-splitting
// of their two eigenvalues detects the graph return on E6.
for (const q of [3, 5] as const) {
  it(
    'realizes the two E6 involution returns in odd E7 at ' + q,
    async () => {
      const b = fields(q, false).base,
        a = matrices(b);
      const E = fields(q, true).base,
        A = matrices(E);
      const roots = new Map<number, number>();
      for (let i = 1; i < E.size; i++) {
        roots.set(E.mul(i, i), i);
      }
      const n = q === 3 ? 26 : 24;
      for (const isogeny of ['adjoint', 'simply-connected', 'simple', 'regular'] as const) {
        const s = await open({ kind: 'e7', characteristic: 0, qMod12: q, isogeny });
        const counts = [0, 0],
          seen = new Set<string>();
        let offset: number | null = 0;
        while (offset !== null) {
          const page = s.classes({ offset, limit: 256 });
          offset = page.nextOffset;
          for (const f of page.items) {
            const d = f.domain;
            if (
              d.kind !== 'exceptional-centre' ||
              d.centralizerType !== 'E6' ||
              d.componentOrder !== 2 ||
              f.label === 'u0' ||
              s.multiplicity(f.id, q) === '0'
            ) {
              continue;
            }
            const points = s.points(f.id, q, { limit: q }).items;
            expect(points.length).toBe(Number(s.multiplicity(f.id, q)));
            for (const p of points) {
              const label = formatOrdinaryLabel(s, f.id, { point: p.point });
              const r = parseOrdinaryLabel(s, 'class', label);
              expect(r.point!.key).toBe(p.key);
              const x = matrix(s, f.id, q, { key: p.key }),
                L = x.minuscule!.levi!;
              const v = b.neg(x.multiplier!);
              expect(
                equal(
                  a.times(x.semisimple, x.semisimple),
                  table(56, (i, j) => (i === j ? v : 0)),
                ),
              ).toBe(true);
              const z = roots.get(v)!;
              expect(L.twisted).toBe(E.pow(z, q) !== z);
              const u = table(56, (i, j) => E.add(x.unipotent[i][j], E.neg(Number(i === j))));
              const w = table(27, (i, j) => E.add(L.matrix[i][j], E.neg(Number(i === j))));
              for (const root of [z, E.neg(z)]) {
                const R = table(56, (i, j) => E.add(x.semisimple[i][j], Number(i === j) * root));
                expect(rank(E, R)).toBe(28);
                expect(rank(E, A.times(R, u))).toBe(rank(E, w));
              }
              expect(L.twisted).toBe(d.embedding!.twist.length !== 0);
              counts[Number(L.twisted)]++;
              seen.add(JSON.stringify(x.matrix));
            }
          }
        }
        const m = isogeny === 'regular' ? (n * (q - 1)) / 2 : n;
        if (isogeny === 'simple' || isogeny === 'simply-connected') {
          expect(counts).toEqual(q === 3 ? [0, n] : [n, 0]);
        } else {
          expect(counts).toEqual([m, m]);
        }
        expect(seen.size).toBe(counts[0] + counts[1]);
      }
    },
    300000,
  );
}
