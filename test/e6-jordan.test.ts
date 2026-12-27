import { createHash } from 'node:crypto';
import { expect, it } from 'vitest';
import {
  adjointE6JordanCatalog,
  q,
  type LaurentPolynomial as Poly,
  type RationalLaurentPolynomial as Fraction,
} from '../src/index.js';

// Lübeck's polynomial DegreesAndMultiplicities[E6ad,2E6ad]_[2,4]mod6.
// Each key has the full coefficient vector of 6*degree, each value that of
// 51840*multiplicity. Sort by the pair as strings and hash the join with |.
const branches = [
  ['split', 2, 1, 1, '62e2eb8ec4012b50de9123c59f619585bdb2ccdcd229bc58d84a1cc908596219'],
  ['split', 1, 1, 3, '25684c6a239759c0576425b3c6127196448db4172c0d0dbe4aae8c70810044ff'],
  ['twisted', 2, -1, 3, 'c85357874cd67175543b4485046f8514b5869f54834e57280b8d7252e475f1ca'],
  ['twisted', 1, -1, 1, 'b29b9cf58706f95ba70eb6a8c201aa7eec919a0663e475ac1d1b05712a7514f0'],
] as const;
function scaled(p: Fraction, n: number) {
  return p.numerator.mul(n).divExact(p.denominator);
}
function key(p: Poly) {
  return Array.from({ length: p.degree + 1 }, (_, i) => p.coefficient(i)).join();
}
it.each(branches)(
  'reproduces the full adjoint %s degree distribution and class equation at q mod 3 = %i',
  (form, qMod3, delta, d, digest) => {
    const { classes, characters, order } = adjointE6JordanCatalog({ form, qMod3 });
    const count = q
      .pow(6)
      .add(q.pow(5))
      .add(q.pow(4).mul(2))
      .add(q.pow(3).mul(3 - delta))
      .add(q.pow(2).mul(8 - 2 * delta))
      .add(q.mul(7 - 3 * delta))
      .add(9 - 5 * delta)
      .add(
        q
          .pow(2)
          .add(q.mul(2))
          .add(8)
          .mul(d - 1),
      );
    for (const rows of [classes, characters]) {
      const total = rows.reduce((s, f) => s.add(scaled(f.domain.multiplicity, 51840)), q.mul(0));
      expect(total).toEqual(count.mul(51840));
    }
    // CTblLib 1.3.11, E6(2) and 2E6(2).3 (full adjoint).
    if (qMod3 === 2) {
      expect(count.evaluate(2).toBigInt()).toBe(delta === 1 ? 180n : 266n);
    }
    const mass = classes.reduce(
      (s, c) => s.add(scaled(c.domain.multiplicity, 51840).mul(scaled(c.classSize, 36))),
      q.mul(0),
    );
    expect(mass).toEqual(order.mul(36 * 51840));
    const degrees = new Map<string, Poly>();
    let sum = q.mul(0);
    for (const { degree, domain } of characters) {
      const m = scaled(domain.multiplicity, 51840);
      const y = scaled(degree, 6);
      sum = sum.add(m.mul(y.pow(2)));
      degrees.set(key(y), (degrees.get(key(y)) ?? q.mul(0)).add(m));
    }
    expect(sum).toEqual(order.mul(36 * 51840));
    // For example, Lübeck's 1/2*q-1 is (q-2)/2.
    if (form === 'split' && qMod3 === 2) {
      const phi3 = q.pow(2).add(q).add(1),
        phi6 = q.pow(2).sub(q).add(1);
      const entry = q
        .add(1)
        .mul(phi6)
        .mul(q.pow(2).add(1))
        .mul(q.pow(4).add(1))
        .mul(phi3)
        .mul(q.pow(4).sub(q.pow(2)).add(1))
        .mul(q.pow(6).add(q.pow(3)).add(1));
      expect(degrees.get(key(entry.mul(6)))).toEqual(q.sub(2).mul(25920));
    }
    const pairs = [...degrees].map(([k, m]) => k + ';' + key(m)).sort();
    expect(createHash('sha256').update(pairs.join('|')).digest('hex')).toBe(digest);
  },
  45000,
);

it('fuses the split triality columns and retains the independent determinant comparison', () => {
  const { classes } = adjointE6JordanCatalog({ form: 'twisted', qMod3: 2 });
  const fixed = classes.filter((c) => c.domain.type === 'D4' && c.domain.componentOrder === 3);
  expect(fixed.filter((c) => c.domain.armOrder === 1)).toHaveLength(10);
  expect(fixed.filter((c) => c.domain.armOrder === 3)).toHaveLength(8);
  const isolated = classes.filter(
    (c) => c.domain.type === 'A2+A2+A2' && c.determinant !== undefined,
  );
  expect(isolated.map((c) => c.determinant)).toEqual([0, 1, 2, 0, 1, 2]);
  expect(isolated[3].domain.multiplicity.equals(2)).toBe(true);
});

// Full multisets from MOT records of CTblLib 1.3.11. Expand TENSOR
// degrees by multiplication, keep GALOIS degrees invariant.
it.each([
  [
    'split',
    'e7ee3798acd0d8fcd260435c4f96227b10b9d5e95580a9428e85e86a14d6996c',
    'c961757e6fc6c696e64446429da22a8c04cd072b081e26d404ff4c07c542fd98',
  ],
  [
    'twisted',
    '741e11a9724de622eee1b4b68224cf9a934c5cac78aebf874bb26ebad7a0a607',
    '1249c08674db4923f79bd894aca5cefdd7716680b65a362928ca5856aa7f3803',
  ],
] as const)(
  'matches every CTblLib centralizer and degree for %s adjoint E6 at two',
  (form, centralizers, degrees) => {
    const g = adjointE6JordanCatalog({ form, qMod3: 2 });
    function copies(m: Fraction, n: bigint) {
      return Array<string>(Number(m.evaluate(2).toBigInt())).fill(String(n));
    }
    function digest(s: string[]) {
      return createHash('sha256').update(s.sort().join(',')).digest('hex');
    }
    expect(
      digest(
        g.classes.flatMap((c) =>
          copies(c.domain.multiplicity, c.centralizerOrder.evaluate(2).toBigInt()),
        ),
      ),
    ).toBe(centralizers);
    expect(
      digest(
        g.characters.flatMap((c) => copies(c.domain.multiplicity, c.degree.evaluate(2).toBigInt())),
      ),
    ).toBe(degrees);
  },
);
