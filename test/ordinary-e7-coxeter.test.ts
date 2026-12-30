import { expect, it } from 'vitest';
import { loadOrdinaryCharacterSelector as open } from '../src/ordinary/index.js';
import { formatOrdinaryLabel, parseOrdinaryLabel } from '../src/ordinary/notation/index.js';
import { ordinaryClassRepresentative as matrix } from '../src/ordinary/representatives/index.js';
import { fields } from '../src/ordinary/representatives/Field.js';
import { matrices, table, equal } from '../src/ordinary/representatives/Matrix.js';
import { minuscule, section } from '../src/ordinary/representatives/minuscule/Module.js';
import { rank } from './ordinary-e-strings.js';
for (const [q, isogeny] of [
  [3, 'adjoint'],
  [5, 'simply-connected'],
  [9, 'simple'],
] as const) {
  it(
    'recovers the order-four support at ' + q + ' ' + isogeny,
    async () => {
      const s = await open({ kind: 'e7', characteristic: 0, qMod12: q, isogeny });
      const b = fields(q, false).base,
        a = matrices(b),
        m = minuscule(7);
      let offset: number | null = 0;
      const seen = new Set<string>();
      const fibres = [0, 0, 0, 0];
      while (offset !== null) {
        const page = s.classes({ offset, limit: 256 });
        offset = page.nextOffset;
        for (const f of page.items) {
          const mark = f.marks.find((t) => t.kind === 'e7-column');
          const j = mark?.reference.coxeter;
          if (j === undefined || mark === undefined || s.multiplicity(f.id, q) === '0') {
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
            c = x.minuscule!.section!;
          expect(c.coxeter?.exponent).toBe(j);
          const w = section(m, b, c.digits, c.diagonal);
          expect(equal(x.semisimple, a.power(w, BigInt(c.exponent)))).toBe(true);
          const u = a.times(w, a.solve(x.semisimple).inverse);
          const N = table(56, (i, k) => b.add(x.unipotent[i][k], b.neg(Number(i === k))));
          const M = table(56, (i, k) => b.add(u[i][k], b.neg(Number(i === k))));
          for (let k = 1; k <= 8; k++) {
            expect(rank(b, a.power(N, BigInt(k)))).toBe(rank(b, a.power(M, BigInt(k))));
          }
          if (isogeny !== 'adjoint') {
            expect(c.coxeter!.signs![0]).toBe(1 - 2 * mark.lift);
            expect(c.coxeter!.signs![0] * c.coxeter!.signs![1]).toBe(
              mark.reference.tripleComparison,
            );
          }
          fibres[j]++;
          seen.add(JSON.stringify(x.matrix));
        }
      }
      // In the simple quotient the translating involution exchanges
      // the two lifts at every other Coxeter index.
      if (isogeny === 'simple') {
        expect(fibres).toEqual([2, 1, 2, 1]);
      } else {
        expect(fibres).toEqual([2, 2, 2, 2]);
      }
      expect(seen.size).toBe(fibres.reduce((s, n) => s + n, 0));
    },
    360000,
  );
}

for (const [q, isogeny] of [
  [3, 'simply-connected'],
  [9, 'simple'],
] as const) {
  it(
    'keeps the calibrated A3 pair when the complementary A1 is trivial at ' + q,
    async () => {
      const s = await open({ kind: 'e7', characteristic: 0, qMod12: q, isogeny });
      let offset: number | null = 0;
      const seen = new Set<string>(),
        regular = new Set<string>();
      const b = fields(q, false).base;
      while (offset !== null) {
        const page = s.classes({ offset, limit: 256 });
        offset = page.nextOffset;
        for (const f of page.items) {
          const mark = f.marks.find((t) => t.kind === 'e7-column');
          const d = f.domain;
          if (
            !mark ||
            d.kind !== 'exceptional-centre' ||
            d.centralizerType !== 'A1+A3+A3' ||
            mark.reference.halfSpin !== 'lifting' ||
            s.multiplicity(f.id, q) === '0'
          ) {
            continue;
          }
          const x = matrix(s, f.id, q);
          const c = x.minuscule!.section!.coxeter!;
          const j = mark.reference.coxeter;
          const k = [c.exponent, c.signs![0], c.parameters.join(',')].join('/');
          if (j !== undefined) {
            regular.add(k);
            continue;
          }
          expect(c.omitA1).toBe(true);
          expect(c.exponent).toBe(mark.reference.quadratic === 1 ? 0 : 1);
          expect(c.signs![0]).toBe(1 - 2 * mark.lift);
          const r = rank(
            b,
            table(56, (i, h) => b.add(x.unipotent[i][h], b.neg(Number(i === h)))),
          );
          // Two tensor products of two regular four-chains and
          // four copies of the exterior square of a regular four-chain.
          expect(r).toBe(2 * 12 + 4 * 4);
          seen.add(k);
        }
      }
      expect(seen.size).toBe(isogeny === 'simple' ? 3 : 4);
      for (const k of seen) {
        expect(regular.has(k)).toBe(true);
      }
    },
    300000,
  );
}
