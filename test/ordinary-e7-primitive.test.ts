import { expect, it } from 'vitest';
import { loadOrdinaryCharacterSelector as open } from '../src/ordinary/index.js';
import { formatOrdinaryLabel, parseOrdinaryLabel } from '../src/ordinary/notation/index.js';
import { ordinaryClassRepresentative as matrix } from '../src/ordinary/representatives/index.js';
import { fields, splittingField } from '../src/ordinary/representatives/Field.js';
import { lie } from '../src/ordinary/representatives/minuscule/Lie.js';
import {
  matrices,
  equal,
  identity,
  table,
  type Matrix,
} from '../src/ordinary/representatives/Matrix.js';
import { rank } from './ordinary-e-strings.js';
import { section, minuscule } from '../src/ordinary/representatives/minuscule/Module.js';
import { Rational } from '../src/algebra/Rational.js';

/** On the vector doublets s+s⁻¹ is the line trace times the
 * involution in the Spin factor. It is zero on the 32. Thus two
 * semisimple matrices recover the transported cocharacter without
 * the constructing Lie basis. */
function compare(q: number, S: Matrix, V: Matrix, s: Matrix, u: Matrix, t: number) {
  const b = fields(q, false).base,
    E = splittingField(b, 2),
    a = matrices(b),
    e = matrices(E);
  const half = b.inverse(2),
    i = E.at(new Rational(1, 4));
  const inv = a.solve(s).inverse;
  const sum = table(56, (j, k) => b.add(s[j][k], inv[j][k]));
  const d = E.inverse(E.mul(i, E.add(t, E.inverse(t))));
  const H1 = a.times(V, sum).map((r) => r.map((z) => E.mul(z, d)));
  const R = a.times(a.solve(S).inverse, V),
    back = a.solve(R).inverse;
  const H0 = table(56, (j, k) => E.mul(E.mul(half, E.neg(i)), b.add(R[j][k], b.neg(back[j][k]))));
  const { bracket, combine } = lie(E);
  expect(equal(bracket(H0, bracket(H0, H1)), H1)).toBe(true);
  expect(equal(bracket(H1, bracket(H1, H0)), H0)).toBe(true);
  const A = combine([1, 1], [H1, bracket(H0, H1)]),
    B = combine([E.neg(1), 1], [H1, bracket(H0, H1)]);
  function exp(X: Matrix) {
    return combine([1, 1, half], [identity(56), X, e.times(X, X)]);
  }
  const w = e.times(e.times(exp(A), exp(B)), exp(A));
  expect(equal(e.times(w, w), identity(56))).toBe(true);
  expect(equal(e.times(w, V), e.times(V, w))).toBe(true);
  expect(equal(e.times(w, u), e.times(u, w))).toBe(true);
  expect(
    equal(
      e.conjugate(w, H0),
      H0.map((r) => r.map(E.neg)),
    ),
  ).toBe(true);
  // The two candidate quarter turns have opposite traces. Count
  // multiplicities integrally, including in characteristic three.
  expect(
    rank(
      E,
      table(56, (j, k) => E.add(w[j][k], E.neg(Number(j === k)))),
    ),
  ).toBe(24);
}

for (const [q, isogeny] of [
  [3, 'simply-connected'],
  [5, 'simple'],
  [9, 'simply-connected'],
] as const) {
  it(
    'transports both primitive positions from the Coxeter reference at ' + q,
    async () => {
      const s = await open({ kind: 'e7', characteristic: 0, qMod12: q, isogeny });
      const b = fields(q, false).base,
        E = splittingField(b, 2),
        a = matrices(b),
        m = minuscule(7);
      const seen = new Set<string>(),
        types = new Set<string>();
      let offset: number | null = 0;
      let V: Matrix | undefined;
      const swaps = new Map<number, { S: Matrix; s: Matrix; u: Matrix; t: number }>();
      while (offset !== null) {
        const page = s.classes({ offset, limit: 256 });
        offset = page.nextOffset;
        for (const f of page.items) {
          const mark = f.marks.find((t) => t.kind === 'e7-column'),
            d = f.domain;
          if (
            !mark ||
            !mark.reference.halfSpin ||
            d.kind !== 'exceptional-centre' ||
            d.centralizerType === 'A1+A3+A3' ||
            s.multiplicity(f.id, q) === '0'
          ) {
            continue;
          }
          const k = mark.reference.halfSpin;
          const points = s.points(f.id, q, { limit: 16 }).items;
          expect(points.length).toBe(Number(s.multiplicity(f.id, q)));
          for (const p of points) {
            const r = parseOrdinaryLabel(
              s,
              'class',
              formatOrdinaryLabel(s, f.id, { point: p.point }),
            );
            expect(r.point!.key).toBe(p.key);
            const x = matrix(s, f.id, q, { key: r.point!.key }),
              c = x.minuscule!.section!;
            const lift = mark.lift ^ Number(k === 'nonlifting');
            expect(c.coxeter!.signs![0]).toBe(1 - 2 * lift);
            expect(c.coxeter!.exponent).toBe(Number(mark.reference.quadratic === -1));
            const y = section(m, b, c.digits, c.diagonal),
              S = a.power(y, BigInt(c.exponent));
            const P = c.coxeter!.primitive!;
            expect(P.position).toBe(k);
            const n = table(56, (i, j) => b.add(x.unipotent[i][j], b.neg(Number(i === j))));
            expect(rank(b, n)).toBe(f.label.startsWith('8') ? 48 : 40);
            expect(equal(a.times(S, P.change), x.semisimple)).toBe(true);
            if (k === 'both') {
              if (V !== undefined) {
                expect(equal(V, x.semisimple)).toBe(true);
              }
              V = x.semisimple;
              expect(
                equal(
                  a.power(x.semisimple, 2n),
                  identity(56).map((r) => r.map(b.neg)),
                ),
              ).toBe(true);
            } else {
              const t = E.at(new Rational(...(P.turn.split('/').map(BigInt) as [bigint, bigint])));
              const defect = E.pow(t, q - P.returnSign);
              expect(defect).toBe(k === 'lifting' ? 1 : b.neg(1));
              if (k === 'nonlifting') {
                swaps.set(P.returnSign, { S, s: x.semisimple, u: x.unipotent, t });
              }
            }
            types.add(k + '/' + P.returnSign);
            const v = JSON.stringify(x.matrix);
            expect(seen.has(v)).toBe(false);
            seen.add(v);
          }
        }
      }
      for (const { S, s, u, t } of swaps.values()) {
        compare(q, S, V!, s, u, t);
      }
      expect(types.has('both/' + (q % 4 === 1 ? 1 : -1))).toBe(true);
      expect(types.has('nonlifting/-1')).toBe(true);
      if (q !== 3) {
        expect(types.has('lifting/-1')).toBe(true);
        expect(types.has('nonlifting/1')).toBe(true);
      }
      if (q === 9) {
        expect(types.has('lifting/1')).toBe(true);
      }
    },
    480000,
  );
}
