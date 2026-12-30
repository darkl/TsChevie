import { it, expect } from 'vitest';
import { plan } from '../src/ordinary/representatives/minuscule/DescentPlan.js';
import { frame } from '../src/ordinary/representatives/minuscule/Frame.js';
import { minuscule, form } from '../src/ordinary/representatives/minuscule/Module.js';
import { action } from '../src/ordinary/representatives/minuscule/Roots.js';
import { fields } from '../src/ordinary/representatives/Field.js';
import { matrices, equal } from '../src/ordinary/representatives/Matrix.js';

// Positive and negative cycles on A2 and A4 subsystems.
// Verify the return on all simple root groups, including the signs.
for (const [rank, twist, degree] of [
  [6, '45012031203243120324315431203243154320', 6],
  [7, '432054312034565431203243546', 6],
  [7, '131203243120324356', 10],
  [7, '1320431234543120324356', 5],
] as const) {
  it(
    'checks returning root parameters on E' + rank + ' in degree ' + degree,
    () => {
      for (const q of [2, 3, 4, 5]) {
        const m = minuscule(rank),
          b = fields(q, rank === 6).base,
          p = plan(m, twist.split('').map(Number), rank === 6)!;
        expect(p.degree).toBe(degree);
        const { E, H, pin } = frame(m, q, b, p);
        const a = matrices(E),
          J = form(m, E),
          X = action(m, E),
          N = m.datum.N;
        function root(i: number, u: number) {
          const x = X.word([{ root: i % N, parameter: u }]);
          return a.conjugate(H, i < N ? x : a.star(x));
        }
        for (let r = 0; r < rank; r++) {
          const orbit = [r];
          while (p.target[orbit.at(-1)!] !== r) {
            orbit.push(p.target[orbit.at(-1)!]);
          }
          const x = pin(orbit);
          const u = root(r, x[0]);
          let v = u.map((row) => row.map((t) => E.pow(t, q)));
          if (rank === 6) {
            v = a.conjugate(J, a.star(a.solve(v).inverse));
          }
          expect(equal(v, root(p.target[r], x[1] ?? x[0])), q + ' at root ' + r).toBe(true);
        }
      }
    },
    120000,
  );
}
