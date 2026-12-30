import { it, expect } from 'vitest';
import {
  loadOrdinaryCharacterSelector as open,
  type OrdinaryE6Group,
  type OrdinaryE7Group,
} from '../src/ordinary/index.js';
import { ordinaryClassRepresentative as matrix } from '../src/ordinary/representatives/index.js';
import { fields, splittingField } from '../src/ordinary/representatives/Field.js';
import { arrows } from '../src/ordinary/representatives/minuscule/Roots.js';
import { minuscule } from '../src/ordinary/representatives/minuscule/Module.js';
import { fractions, inverse } from '../src/algebra/Matrix.js';
import { plan } from '../src/ordinary/representatives/minuscule/DescentPlan.js';
import { factors } from '../src/ordinary/representatives/minuscule/Local.js';
import { Rational } from '../src/algebra/Rational.js';
import { matrices } from '../src/ordinary/representatives/Matrix.js';

function rational(turn: string) {
  const [n, d] = turn.split('/').map(BigInt);
  return new Rational(n, d);
}
const cases: [OrdinaryE6Group | OrdinaryE7Group, number][] = [
  [{ kind: 'e6', form: 'split', isogeny: 'adjoint', characteristic: 2, qMod3: 2 }, 2],
  [{ kind: 'e6', form: 'twisted', isogeny: 'adjoint', characteristic: 2, qMod3: 2 }, 2],
  [{ kind: 'e6', form: 'split', isogeny: 'simply-connected', characteristic: 2, qMod3: 1 }, 4],
  [{ kind: 'e6', form: 'twisted', isogeny: 'simple', characteristic: 2, qMod3: 2 }, 2],
  [{ kind: 'e7', isogeny: 'adjoint', characteristic: 2, qMod3: 2 }, 2],
  [{ kind: 'e6', form: 'split', isogeny: 'adjoint', characteristic: 0, qMod3: 1 }, 7],
  [{ kind: 'e6', form: 'split', isogeny: 'simply-connected', characteristic: 0, qMod3: 1 }, 25],
  [{ kind: 'e6', form: 'twisted', isogeny: 'simple', characteristic: 0, qMod3: 2 }, 5],
  [{ kind: 'e7', isogeny: 'adjoint', characteristic: 0, qMod12: 5 }, 5],
  [{ kind: 'e7', isogeny: 'simply-connected', characteristic: 0, qMod12: 7 }, 7],
];
for (const [g, q] of cases) {
  it(
    'recovers the cubic Lang mark in ' + JSON.stringify(g),
    async () => {
      const s = await open(g),
        b = fields(q, g.kind === 'e6' && g.form === 'twisted').base;
      const m = minuscule(g.kind === 'e6' ? 6 : 7),
        R = arrows(m);
      let count = 0,
        offset: number | null = 0;
      const seen = new Set<string>();
      while (offset !== null) {
        const page = s.classes({ limit: 256, offset });
        offset = page.nextOffset;
        for (const f of page.items) {
          const d = f.domain;
          if (
            d.kind !== 'exceptional-centre' ||
            !d.centralizerType.startsWith('A') ||
            !f.marks.some(
              (t) =>
                (t.kind === 'e6-column' &&
                  (t.determinant !== undefined || t.translation !== undefined)) ||
                t.kind === 'component' ||
                (t.kind === 'e7-column' && t.reference.cubic !== undefined),
            ) ||
            s.multiplicity(f.id, q) === '0'
          ) {
            continue;
          }
          const col = f.marks.find((t) => t.kind === 'e6-column');
          const j =
            col?.determinant ??
            f.marks.find((t) => t.kind === 'e7-column')?.reference.cubic ??
            f.marks.find((t) => t.kind === 'component')?.exponent;
          if (j === undefined && col?.translation === undefined) {
            continue;
          }
          const pts = s.points(f.id, q, { limit: 3 }).items;
          for (const point of pts) {
            const x = matrix(s, f.id, q, { key: point.key }),
              chart = x.minuscule!.roots!;
            const { field, conjugator: H } = chart.rotation!;
            let degree = 1;
            while (b.size ** degree < field.order) {
              degree++;
            }
            const E = splittingField(b, degree),
              a = matrices(E),
              u = a.conjugate(a.solve(H).inverse, x.unipotent);
            expect(chart.cubic?.determinant).toBe(j ?? 0);
            expect(chart.cubic?.translation).toBe(col?.translation ?? 0);
            const fullRank =
              g.kind === 'e6' || (d.centralizerType === 'A2+A5' && f.label.startsWith('3,6@'));
            if (fullRank && j !== undefined && g.characteristic === 2) {
              // Recover the determinant character on every ambient simple
              // root. The full-rank lattices are A₂³ and A₂+A₅.
              // Applying qτ−1 clears all denominators.
              const nodes = factors(m, g, f).flatMap((x) => x.cycle.flat());
              const B = inverse(fractions(nodes.map((r) => m.datum.roots[r])));
              const p = plan(
                m,
                d.embedding!.twist,
                g.kind === 'e6' && g.form === 'twisted',
                nodes,
              )!;
              const S = a.conjugate(a.solve(H).inverse, x.semisimple);
              for (const [k, row] of B.entries()) {
                let product = 1;
                for (const [i, r] of nodes.entries()) {
                  const { high, low } = R[r][0];
                  const exp = row[nodes.indexOf(p.target[r])].mul(q).sub(row[i]).toBigInt();
                  product = E.mul(product, E.pow(u[high][low], exp));
                }
                const { high, low } = R[k][0];
                const z = E.mul(S[high][high], E.inverse(S[low][low]));
                expect(product, f.label + ' at ' + k).toBe(E.pow(z, j));
              }
            }
            if (g.characteristic === 0) {
              // Test every returning order-three character of the active
              // matching, including non-root weights and both 33 blocks.
              const twist = g.kind === 'e6' && g.form === 'twisted';
              const delta = 1 - 2 * Number(twist);
              const nodes = factors(m, g, f)
                .flatMap((x) => x.cycle.flat())
                .filter((r) => chart.word.some((t) => t.root === r));
              const { target } = plan(m, d.embedding!.twist, twist, nodes)!;
              const x0 = x.minuscule!.torus.map(rational);
              let clear = 1;
              while ((E.size - 1) % (clear * 2) === 0) {
                clear *= 2;
              }
              let checks = 0;
              for (let code = 1; code < 3 ** nodes.length; code++) {
                const coeff = nodes.map((_, i) => Math.floor(code / 3 ** i) % 3);
                const exps = nodes.map((r, i) => q * coeff[nodes.indexOf(target[r])] - coeff[i]);
                if (exps.some((e) => e % 3 !== 0)) {
                  continue;
                }
                const root = m.K.map((_, k) =>
                  nodes.reduce((s, r, i) => s + m.datum.roots[r][k] * coeff[i], 0),
                );
                const weight = m.K.map((row) => row.reduce((s, y, i) => s + y * root[i], 0) / 3);
                if (weight.some((y) => !Number.isInteger(y))) {
                  continue;
                }
                const defect = weight.reduce(
                  (s, w, i) =>
                    s
                      .add(x0[i].mul(w * (j ?? 0)))
                      .add(new Rational(w * m.charge[i] * delta * (col?.translation ?? 0), 3)),
                  new Rational(0),
                );
                let product = 1;
                for (const [i, r] of nodes.entries()) {
                  const { high, low, sign } = R[r][0];
                  const c = sign < 0 ? E.neg(u[high][low]) : u[high][low];
                  product = E.mul(product, E.pow(c, exps[i] / 3));
                }
                expect(E.pow(product, clear), f.label + ' character ' + code).toBe(
                  E.at(defect.mul(clear)),
                );
                checks++;
              }
              expect(checks).toBeGreaterThan(0);
            }
            count++;
            seen.add(JSON.stringify(x.matrix));
          }
        }
      }
      expect(seen.size).toBe(count);
      expect(count).toBeGreaterThanOrEqual(3);
    },
    240000,
  );
}
