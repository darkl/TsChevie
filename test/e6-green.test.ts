import { createHash } from 'node:crypto';
import { it, expect } from 'vitest';
import {
  adjointE6Green,
  q,
  type LaurentPolynomial as Poly,
  type ValuePolynomial,
} from '../src/index.js';

// Malle, reproduced in GenericCharacterTables.jl, data/Greenfunctions/{E6,2E6}/*p2.jl.
// Ascending integer coefficients including initial zeros. Sort whole rows by
// their contents so that the test is independent of the Weyl enumeration.
function coefficients(p: ValuePolynomial) {
  return Array.from({ length: Math.max(0, p.degree + 1) }, (_, i) =>
    p.coefficient(i).toString(),
  ).join();
}
it.each([
  ['split', 1, '2fb2b4e80afa5aa2ce95e43761354863b9470a7907ad5fa494a888298864abaa'],
  ['twisted', -1, '2172f8ba60d5d3d780ed267e5572fbbde76c21c098dff8ca90a0420676913835'],
] as const)(
  'matches all 700 Malle polynomials and the Geck–Hetz signs in %s E6',
  (form, delta, digest) => {
    const { green, torusOrders, intermediate, values } = adjointE6Green(form);
    expect(green).toHaveLength(25);
    expect(values).toHaveLength(30);
    const odd = [2, 6, 8, 12].reduce(
      (s, d) => s.mul(q.pow(d).sub(1)),
      q.pow(5).sub(delta).mul(q.pow(9).sub(delta)),
    );
    for (const [i, t] of torusOrders.entries()) {
      expect(green[i]).toHaveLength(28);
      expect(green[i][0].equals(odd.divExact(t).mul(t.coefficient(0)))).toBe(true);
    }
    const rows = green.map((r) => r.map(coefficients).join(';')).sort();
    expect(createHash('sha256').update(rows.join('|')).digest('hex')).toBe(digest);
    const z = q.mul(0);
    const supports: readonly (readonly [number, readonly Poly[]])[] = [
      [16, [q.pow(5), q.pow(7).add(q.pow(6).mul(delta)), q.pow(8).mul(delta)]],
      [23, [q.pow(3).mul(delta), q.pow(4), z]],
      [26, [q.pow(2).mul(delta), z, z]],
    ];
    for (const [i, entries] of supports) {
      expect(intermediate.map((r) => r[i])).toEqual(entries);
      expect(intermediate.map((r) => r[i + 1])).toEqual(entries.map((p) => p.neg()));
    }
    expect(values[0].every((p) => p.equals(1))).toBe(true);
    expect(values[1][0].equals(q.pow(36))).toBe(true);
  },
  30000,
);
