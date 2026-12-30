import { it, expect } from 'vitest';
import { loadOrdinaryCharacterSelector as open } from '../src/ordinary/index.js';
import {
  ordinaryClassRepresentative as matrix,
  type OrdinaryF4Root,
} from '../src/ordinary/representatives/index.js';
import { fields, type Field } from '../src/ordinary/representatives/Field.js';
import { models } from '../src/ordinary/representatives/Exceptional.js';
import { identity, equal } from '../src/ordinary/representatives/Matrix.js';
import { coordinate, rootSystem } from '../src/ordinary/representatives/f4/Roots.js';
import { reeRoots } from '../src/ordinary/representatives/ree-f4/Roots.js';
import { root2 } from '../src/unipotent/exceptional/ReeField.js';
import { group } from '../src/unipotent/class-functions/irreducible/ree-f4/Tori.js';
import { reeProviders } from '../src/unipotent/class-functions/irreducible/ree-f4/Green.js';

function frobenius(b: Field, t: number, word: readonly OrdinaryF4Root[]) {
  return word.map(({ root, sign, parameter }) => ({
    root: group.phi[root],
    sign,
    parameter: b.pow(parameter, t * group.rootMultipliers[group.phi[root]]),
  }));
}

for (const q of [2, 8, 32, 128]) {
  it(
    'recovers the large Ree signed Suzuki projection from the actual flags at ' + q,
    async () => {
      const s = await open({ kind: 'ree-f4', mParity: q === 2 || q === 32 ? 0 : 1 });
      const b = fields(q, false).base,
        R = rootSystem(models.f4, b),
        { a, evaluate } = R,
        { alpha, line, t } = reeRoots(b);
      const { V } = reeProviders();
      for (const [i, f] of s.classes({ limit: 19 }).items.entries()) {
        const g = matrix(s, f.id, q),
          w = g.natural!.f4!.word;
        expect(equal(evaluate(frobenius(b, t, w)), g.matrix), f.label).toBe(true);
        if (i !== 9 && i !== 10) {
          continue;
        }
        const first = a.solve(evaluate(alpha(1))).inverse;
        let sum = 0;
        // Besides the original flag (involution), all adjacent line flags
        // have a regular Suzuki image. Neither panel continues past them.
        for (let x = 0; x < q; x++) {
          const h = evaluate([...alpha(3, x), ...line]);
          const y = a.conjugate(a.solve(h).inverse, g.matrix);
          expect(coordinate(R, 1, y)).toBe(1);
          let z = coordinate(R, 8, a.times(first, y)),
            trace = 0;
          for (let k = 1; k < q; k *= 2) {
            trace = b.add(trace, z);
            z = b.mul(z, z);
          }
          sum += t * (2 * trace - 1);
        }
        const value = V.scalar[11][i].add(V.scalar[12][i]).evaluate(q);
        expect(value.a.add(value.b.mul(root2)).toCanonical(8)[2]).toBe(String(sum));
      }
    },
    60000,
  );
}

for (const q of [2, 8, 32]) {
  it(
    'tests the inverse-displacement formula on the SU3 centralizer over ' + q,
    async () => {
      const s = await open({ kind: 'ree-f4', mParity: q === 8 ? 1 : 0 });
      const E = fields(q, false).over(2),
        R = rootSystem(models.f4, E),
        { a, evaluate } = R;
      const { line, t } = reeRoots(fields(q, false).base);
      const z = E.pow(E.generator, (E.size - 1) / 3);
      for (let j = 0; j < 3; j++) {
        const f = s.classes({ limit: 52 }).items.find((f) => f.label === 'regular:' + j)!;
        const x = matrix(s, f.id, q),
          chart = x.natural!.f4!;
        const h = chart.conjugator!,
          back = a.solve(h).inverse;
        const u = a.conjugate(back, x.unipotent),
          v = a.conjugate(back, x.semisimple);
        expect(equal(evaluate(chart.word), u)).toBe(true);
        const n = evaluate(line);
        expect(equal(a.conjugate(n, v), a.solve(v).inverse)).toBe(true);
        const inverse = a.conjugate(n, a.solve(u).inverse);
        const k = t % 3 === 1 ? 7 : 11;
        const ratio = E.mul(coordinate(R, k, inverse), E.inverse(coordinate(R, k, u)));
        const determinant = E.pow(ratio, 1 - q);
        // Ree paper, mixed.tex (cubic). The two centres map to s on
        // multiplying the returning pair of scalar matrices zI.
        expect(E.pow(determinant, (q + 1) / 3)).toBe(E.pow(z, 2 * j));
        const w = chart.word;
        const n0 = evaluate(line.slice(0, 3));
        expect(equal(a.conjugate(n0, evaluate(frobenius(E, t, w))), u)).toBe(true);
        expect(equal(a.power(x.matrix, 12n), identity(26))).toBe(true);
      }
    },
    60000,
  );
}

it('checks the pinned torus section by applying the Ree isogeny to each root', async () => {
  const s = await open({ kind: 'ree-f4', mParity: 1 });
  const b = fields(8, false).base,
    { evaluate } = rootSystem(models.f4, b);
  for (const f of s.classes({ limit: 60 }).items) {
    if (f.label !== '1' || s.multiplicity(f.id, 8) === '0') {
      continue;
    }
    const x = matrix(s, f.id, 8);
    expect(
      equal(evaluate(frobenius(b, 2, x.natural!.reeSemisimple!)), x.semisimple),
      f.series,
    ).toBe(true);
  }
}, 60000);
