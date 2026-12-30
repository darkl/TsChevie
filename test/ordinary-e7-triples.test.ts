import { it, expect } from 'vitest';
import { loadOrdinaryCharacterSelector as open } from '../src/ordinary/index.js';
import {
  ordinaryClassRepresentative as matrix,
  type OrdinaryMatrixRepresentative,
} from '../src/ordinary/representatives/index.js';
import { formatOrdinaryLabel, parseOrdinaryLabel } from '../src/ordinary/notation/index.js';
import { fields, splittingField } from '../src/ordinary/representatives/Field.js';
import { form, minuscule } from '../src/ordinary/representatives/minuscule/Module.js';
import { action } from '../src/ordinary/representatives/minuscule/Roots.js';
import { identity, matrices, table } from '../src/ordinary/representatives/Matrix.js';
import { eliminate } from './ordinary-matrix-kernel.js';
import { rank } from './ordinary-e-strings.js';

/** Recover the quadratic form of the rational rank-one operator
 * directly from the transported three rank-one subgroups. */
function signs(q: number, x: OrdinaryMatrixRepresentative) {
  const b = fields(q, false).base,
    m = minuscule(7);
  if (x.minuscule?.section !== undefined) {
    const a = matrices(b),
      J = form(m, b);
    function primitive(u: typeof x.unipotent) {
      const N = table(56, (i, j) => b.add(u[i][j], b.neg(Number(i === j))));
      const A = a.times(J, N);
      const { kernel } = eliminate(b, a.times(N, N));
      const dot = (v: number[], w: number[]) => v.reduce((s, x, i) => b.add(s, b.mul(x, w[i])), 0);
      const gram = kernel.map((v) =>
        kernel.map((w) =>
          dot(
            v,
            A.map((r) => dot(r, w)),
          ),
        ),
      );
      const pivots: number[] = [];
      for (const [i, r] of gram.entries()) {
        if (eliminate(b, [...pivots.map((j) => gram[j]), r]).rank > pivots.length) {
          pivots.push(i);
        }
      }
      expect(pivots.length).toBe(25);
      const d = a.solve(pivots.map((i) => pivots.map((j) => gram[i][j]))).determinant;
      return b.pow(d, (q - 1) / 2) === 1 ? 1 : -1;
    }
    const seed = action(m, b).word([1, 4, 6].map((root) => ({ root, parameter: 1 })));
    return [primitive(seed) * primitive(x.unipotent)];
  }
  const roots = x.minuscule!.roots!,
    { field, conjugator } = roots.rotation!;
  let degree = 1;
  while (q ** degree < field.order) {
    degree++;
  }
  const E = splittingField(b, degree),
    J = form(m, E),
    a = matrices(E);
  function square(nodes: readonly number[], pinned: boolean) {
    let X = identity(56);
    for (const r of nodes) {
      const u = action(m, E).word([
        { root: r, parameter: pinned ? 1 : roots.word.find((f) => f.root === r)!.parameter },
      ]);
      X = a.times(
        X,
        table(56, (i, j) => E.add(u[i][j], E.neg(Number(i === j)))),
      );
    }
    const tensor = a.times(J, pinned ? X : a.conjugate(conjugator, X));
    expect(tensor.flat().every((v) => v < q)).toBe(true);
    expect(rank(b, tensor)).toBe(1);
    const i = tensor.findIndex((v, j) => v[j] !== 0);
    return b.pow(tensor[i][i], (q - 1) / 2) === 1 ? 1 : -1;
  }
  const origin = square([1, 4, 6], true);
  return roots.triples!.map((t) => {
    const sign = square(t.nodes, false) * origin;
    expect(sign).toBe(t.sign);
    return sign * t.comparison;
  });
}
for (const [q, isogeny] of [
  [3, 'simply-connected'],
  [9, 'simple'],
] as const) {
  it(
    'recovers the active three-root signs after descent at ' + q,
    async () => {
      const s = await open({ kind: 'e7', characteristic: 0, qMod12: q, isogeny });
      let offset: number | null = 0;
      const seen = new Set<string>(),
        samples = new Set<string>();
      while (offset !== null) {
        const page = s.classes({ offset, limit: 256 });
        offset = page.nextOffset;
        for (const f of page.items) {
          const d = f.domain,
            t = f.marks.find((t) => t.kind === 'e7-column');
          if (
            d.kind !== 'exceptional-centre' ||
            !/^A[1-7](\+A[1-7])*$/.test(d.centralizerType) ||
            !t?.reference.split ||
            t.reference.coxeter !== undefined ||
            t.reference.cubic !== undefined ||
            t.reference.triples.length === 0
          ) {
            continue;
          }
          const sample = [d.centralizerType, t.reference.triples.length, t.lift].join('/');
          if (q !== 3 && samples.has(sample)) {
            continue;
          }
          if (s.multiplicity(f.id, q) === '0') {
            continue;
          }
          const p = s.points(f.id, q, { limit: 1 }).items[0];
          const label = formatOrdinaryLabel(s, f.id, { point: p.point });
          const r = parseOrdinaryLabel(s, 'class', label);
          expect(r.point!.key).toBe(p.key);
          const x = matrix(s, f.id, q, { key: p.key });
          const v = signs(q, x);
          expect(v.length).toBe(t.reference.triples.length);
          expect(v[0]).toBe(1 - 2 * t.lift);
          if (v.length === 2) {
            expect(v[0] * v[1]).toBe(t.reference.tripleComparison);
          }
          seen.add(JSON.stringify(x.matrix));
          samples.add(sample);
        }
      }
      if (q === 3) {
        expect(seen.size).toBe(166);
      } else {
        expect(samples.size).toBeGreaterThan(12);
      }
    },
    360000,
  );
}
