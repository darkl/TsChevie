import { createHash } from 'node:crypto';
import { expect, it } from 'vitest';
import { oddE8Catalog, q, type RationalLaurentPolynomial as Fraction } from '../src/index.js';

// Lübeck, PhiDegreesAndMultiplicitiesE8_{3or27,9,21,5,25}mod60.
// Expand the cyclotomic factors and sort the scaled coefficient pairs.
const cases = [
  [3, 5992, '5d8f08345edbef94240bc266e45e5acb1da939c476399228145f8195556e317b'],
  [27, 5992, '5d8f08345edbef94240bc266e45e5acb1da939c476399228145f8195556e317b'],
  [9, 6004, '8c0954d72f5e9556b77206d7de0194c1911579bbc770a12e417de3260ec69c15'],
  [21, 6004, 'bd7a18bd7d1529e5f847e0dc606584bb6b8499a5dd3f790bd2a69b468a4ab8c2'],
  [5, 6326, '67e2a3fe0c56a40a8d08c5a1089280520c11246da458ce6772a44790916764db'],
  [25, 6326, '82aa53897c73f491bd769992fc2398f2766b8004d2e9cec601a8912545d50906'],
] as const;
const W = 696729600;
function scaled(p: Fraction, d: number = W) {
  return p.numerator.mul(d).divExact(p.denominator);
}
function key(p: typeof q) {
  return Array.from({ length: p.degree + 1 }, (_, i) => p.coefficient(i)).join();
}
it.each(cases)(
  'counts all classes and matches the published degree pairs in residue %i',
  (qMod60, n, hash) => {
    const t = oddE8Catalog({ qMod60 });
    const five = Number(qMod60 % 5 === 0);
    const count = q
      .pow(8)
      .add(q.pow(7))
      .add(q.pow(6).mul(2))
      .add(q.pow(5).mul(3))
      .add(q.pow(4).mul(10))
      .add(q.pow(3).mul(16))
      .add(q.pow(2).mul(39 + five))
      .add(q.mul(65 + 2 * five))
      .add(102 + 9 * five);
    expect(count.evaluate(3 + 2 * five).toBigInt()).toEqual(BigInt([12825, 519071][five]));
    expect(t.semisimple).toHaveLength(833 + 16 * five);
    expect(t.series.reduce((s, d) => s.add(scaled(d.multiplicity)), q.mul(0))).toEqual(
      q.pow(8).mul(W),
    );
    // Clear the two independent denominators only once in the sum.
    const pairs = new Map<string, typeof q>();
    let characters = q.mul(0),
      classes = characters,
      mass = characters;
    for (const c of t.classes) {
      const m = scaled(c.domain.multiplicity);
      classes = classes.add(m);
      if (
        !c.classSize.numerator.mul(c.centralizerOrder).equals(t.order.mul(c.classSize.denominator))
      ) {
        throw new Error(c.domain.id + ' ' + c.label);
      }
    }
    for (const r of t.characters) {
      const d = scaled(r.degree, 120),
        m = scaled(r.domain.multiplicity);
      const label = key(d);
      pairs.set(label, (pairs.get(label) ?? q.mul(0)).add(m));
      characters = characters.add(m);
      mass = mass.add(d.mul(d).mul(m));
    }
    expect(key(characters)).toEqual(key(count.mul(W)));
    expect(key(classes)).toEqual(key(characters));
    expect(key(mass)).toEqual(key(t.order.mul(W).mul(14400)));
    const data = [...pairs].map(([k, m]) => k + ';' + key(m)).sort();
    expect(data.length).toBe(n);
    expect(createHash('sha256').update(data.join('|')).digest('hex')).toBe(hash);
  },
  600000,
);
