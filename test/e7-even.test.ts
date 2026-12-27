import { createHash } from 'node:crypto';
import { expect, it } from 'vitest';
import {
  evenE7Green,
  evenE7Catalog,
  q,
  type RationalLaurentPolynomial as Fraction,
  type ValuePolynomial,
} from '../src/index.js';

function key(p: ValuePolynomial) {
  return Array.from({ length: p.degree + 1 }, (_, i) => p.coefficient(i)).join();
}
function hash(rows: string[]) {
  return createHash('sha256').update(rows.join('|')).digest('hex');
}
function scaled(p: Fraction, n: number) {
  return p.numerator.mul(n).divExact(p.denominator);
}

// F. Lübeck, GreenE7char2.g. Keep the file order on both axes, including
// the Weyl pairs whose torus order polynomials agree.
it('recovers all 60 × 72 Green polynomials and all class lengths', () => {
  const g = evenE7Green();
  expect(hash(g.green.map((row) => row.map(key).join(';')))).toBe(
    '4d3ab61f17fb631da2901d67a94c4ffa4df4d2f658ab5631d5a3f510d290e829',
  );
  expect(hash([g.classSizes.map((p) => key(scaled(p, 12))).join(';')])).toBe(
    'cb7f6648837d40d66d000e80c8d021a4012bc20a4d34a1e810e3d25920ecb1ff',
  );
  expect(g.traces).toHaveLength(60);
  expect(g.traces[0]).toHaveLength(76);
  expect(g.intermediate[9].slice(68).map(String)).toEqual(['q^2', '-q^2', 'q^2', '-q^2']);
}, 90000);

// DegreesAndMultiplicitiesE7ad_{2or8,4}mod12. For each degree d sum
// multiplicities m, sort coefficient strings of (6d,|W|m).
const width = 2903040;
const branches = [
  [2, 'adjoint', '4acbe22b42f740da20a19492db188bfe7cf7574a2b563e14791c183f16a3f8ec'],
  [1, 'simply-connected', 'e30773b64610709baea3d13f89d9d47db98c1708a5fa4074179592db5297c717'],
] as const;
it.each(branches)(
  'counts all E7 families for q mod 3 = %i, %s',
  (qMod3, isogeny, published) => {
    const a = evenE7Catalog({ qMod3, isogeny });
    expect(a.series).toHaveLength(356);
    const pairs = new Map<string, typeof q>();
    let sum = q.mul(0),
      length = q.mul(0),
      mass = q.mul(0);
    const degrees: string[] = [],
      orders: string[] = [];
    for (const r of a.characters) {
      const name = key(scaled(r.degree, 6));
      const m = scaled(r.domain.multiplicity, width);
      pairs.set(name, (pairs.get(name) ?? q.mul(0)).add(m));
      sum = sum.add(m);
      mass = mass.add(m.mul(scaled(r.degree, 6).pow(2)));
      if (qMod3 === 2) {
        const n = Number(m.evaluate(2).toBigInt() / BigInt(width));
        for (let k = 0; k < n; k++) {
          degrees.push(String(r.degree.evaluate(2).toBigInt()));
        }
      }
    }
    expect(pairs.size).toBe(1647);
    expect(hash([...pairs].map(([k, v]) => k + ';' + key(v)).sort())).toBe(published);
    expect(mass).toEqual(a.order.mul(36 * width));
    expect(sum).toEqual(
      q
        .pow(7)
        .add(q.pow(6))
        .add(q.pow(5).mul(2))
        .add(q.pow(4).mul(4))
        .add(q.pow(3).mul(10))
        .add(q.pow(2).mul(15))
        .add(q.mul(25))
        .add(21)
        .mul(width),
    );
    expect(a.semisimple.reduce((s, d) => s.add(scaled(d.multiplicity, width)), q.mul(0))).toEqual(
      q.pow(7).mul(width),
    );
    let count = q.mul(0);
    for (const c of a.classes) {
      const m = scaled(c.domain.multiplicity, width);
      count = count.add(m);
      length = length.add(m.mul(scaled(c.classSize, 12)));
      if (qMod3 === 2) {
        const n = Number(m.evaluate(2).toBigInt() / BigInt(width));
        for (let k = 0; k < n; k++) {
          orders.push(String(c.centralizerOrder.evaluate(2).toBigInt()));
        }
      }
    }
    expect(count).toEqual(sum);
    expect(length).toEqual(a.order.mul(12 * width));
    // E72deg.g and E72cl.g, sorted independently of external labels.
    if (qMod3 === 2) {
      expect(degrees).toHaveLength(531);
      expect(hash(degrees.sort())).toBe(
        '97570368243d9977955539a301896e7946d44a75ea019bf00eb19d9d20f74552',
      );
      expect(hash(orders.sort())).toBe(
        '572ed32b06d4785b44fcd5982abaa8e334c85681663ac93286c0750af019233c',
      );
    }
  },
  120000,
);
