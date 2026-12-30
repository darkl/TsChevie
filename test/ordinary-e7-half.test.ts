import { expect, it } from 'vitest';
import { loadOrdinaryCharacterSelector as open } from '../src/ordinary/index.js';
import { ordinaryClassRepresentative as matrix } from '../src/ordinary/representatives/index.js';
import { formatOrdinaryLabel, parseOrdinaryLabel } from '../src/ordinary/notation/index.js';
import { fields } from '../src/ordinary/representatives/Field.js';
import { matrices, identity, table, reversal } from '../src/ordinary/representatives/Matrix.js';
import { eliminate } from './ordinary-matrix-kernel.js';
import { halfVector } from '../src/ordinary/representatives/minuscule/HalfVector.js';
import { rank } from './ordinary-e-strings.js';

/** Test the restriction chain in the vector model. The terminal
 * maximal isotropic family distinguishes the half-spin series. */
for (const q of [3, 5, 7, 9, 11]) {
  it('checks all split restriction chains at ' + q, () => {
    const b = fields(q, false).base,
      a = matrices(b);
    const next: Record<string, string> = {
      '71': '31',
      '53': '22',
      '3221': '31',
      '44': '22',
      '2222': '22',
      '(11,1)': '71',
      '93': '53',
      '75': '71',
      '7221': '3221',
      '5322': '53',
      '4431': '3221',
      '322221': '3221',
      '66': '44',
      '4422': '44',
      '222222': '2222',
    };
    for (const name of Object.keys(next)) {
      for (const fork of [0, 1] as const) {
        const { vector, partition } = halfVector(b, name, fork);
        const gram = reversal(vector.length);
        a.checkForm(vector, gram);
        const e = Math.min(...partition.filter((x) => x % 2 !== 0));
        if (Number.isFinite(e)) {
          const N = table(vector.length, (i, j) => b.add(vector[i][j], b.neg(Number(i === j))));
          const P = a.power(N, BigInt(e - 1));
          const ker = eliminate(b, a.times(P, N)).kernel;
          const A = a.times(gram, P);
          const dot = (v: number[], w: number[]) =>
            v.reduce((s, x, i) => b.add(s, b.mul(x, w[i])), 0);
          const form = ker.map((v) =>
            ker.map((w) =>
              dot(
                v,
                A.map((r) => dot(r, w)),
              ),
            ),
          );
          expect(rank(b, form)).toBe(1);
          const i = form.findIndex((r, j) => r[j] !== 0);
          expect(b.pow(form[i][i], (q - 1) / 2), name).toBe(
            b.pow(b.mul(2, b.pow(b.neg(1), (e + 1) / 2)), (q - 1) / 2),
          );
        }
        let u = vector,
          label = name;
        while (u.length > 0) {
          const n = u.length;
          const p = label === '(11,1)' ? [11, 1] : label.split('').map(Number);
          const N = table(n, (i, j) => b.add(u[i][j], b.neg(Number(i === j))));
          let power = identity(n);
          for (let k = 1; k <= p[0]; k++) {
            power = a.times(power, N);
            expect(rank(b, power), label).toBe(p.reduce((s, d) => s + Math.max(d - k, 0), 0));
          }
          expect(u[0][n === 4 ? 2 - fork : 1]).toBe(1);
          if (n === 4 && label === '22') {
            expect(u[0][1 + fork]).toBe(0);
          }
          u = u.slice(2, -2).map((r) => r.slice(2, -2));
          label = next[label];
        }
      }
    }
  });
}
for (const isogeny of ['adjoint', 'simply-connected'] as const) {
  it(
    'recovers mixed orthogonal marks on ' + isogeny,
    async () => {
      const q = 3,
        s = await open({ kind: 'e7', characteristic: 0, qMod12: q, isogeny });
      let offset: number | null = 0,
        total = 0;
      const seen = new Set<string>();
      while (offset !== null) {
        const page = s.classes({ offset, limit: 256 });
        offset = page.nextOffset;
        for (const f of page.items) {
          const d = f.domain,
            t = f.marks.find((t) => t.kind === 'e7-column');
          if (
            d.kind !== 'exceptional-centre' ||
            !d.centralizerType.includes('D') ||
            t === undefined
          ) {
            continue;
          }
          const triple = isogeny === 'simply-connected' && t.reference.split;
          if ((t.reference.quadratic === undefined && !triple) || s.multiplicity(f.id, q) === '0') {
            continue;
          }
          const p = s.points(f.id, q, { limit: 1 }).items[0];
          const r = parseOrdinaryLabel(
            s,
            'class',
            formatOrdinaryLabel(s, f.id, { point: p.point }),
          );
          expect(r.point!.key).toBe(p.key);
          const x = matrix(s, f.id, q, { key: p.key }),
            L = x.minuscule!.orthogonal!;
          expect(L).toBeDefined();
          if (t.reference.quadratic !== undefined) {
            const a = L.quartet!;
            expect(a.sign * a.comparison).toBe(t.reference.quadratic);
          }
          if (triple) {
            const signs = L.triples!.map((v) => v.sign * v.comparison);
            expect(signs[0]).toBe(1 - 2 * t.lift);
            if (signs.length === 2) {
              expect(signs[0] * signs[1]).toBe(t.reference.tripleComparison);
            }
          }
          seen.add(JSON.stringify(x.matrix));
          total++;
        }
      }
      expect(seen.size).toBe(total);
      if (isogeny === 'adjoint') {
        expect(total).toBe(50);
      } else {
        expect(total).toBeGreaterThan(80);
      }
    },
    420000,
  );
}
