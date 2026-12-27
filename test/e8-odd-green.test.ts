import { createHash } from 'node:crypto';
import { expect, it } from 'vitest';
import {
  oddE8Green,
  q,
  type ValuePolynomial,
  CyclotomicNumber as Cyc,
  CyclotomicHalfPolynomial as Value,
} from '../src/index.js';

// Lübeck GreenE8char{3,5_1mod3,5_2mod3}.g, including the rational column
// order. Compare ascending coefficients including every zero below valuation.
const reference = [
  [
    3,
    '5d5c9bf5fcac6d3c932f70a9dff2d8a999e2b4d4c3fbe0e1670213b98270e8e5',
    '9dbf9b8a6b26a41b1d3444c7aebdaec798e6593dc22d40f91eff47a5c7615a89',
  ],
  [
    25,
    '22c4c943fdfcef7a58919c6305e2a02cfd569c58401d8ce131d9335ba721c7d2',
    '2faa8034a6cdf7fe709fa03d6dbcc6e2a0e211ba35949954658140651a74d66c',
  ],
  [
    5,
    'fde57daee37f2af0c15d1b2f35b9a0be911c91b5284a9dc67fdb5aefd9a8ec84',
    '2faa8034a6cdf7fe709fa03d6dbcc6e2a0e211ba35949954658140651a74d66c',
  ],
] as const;
function key(p: ValuePolynomial) {
  return Array.from({ length: p.degree + 1 }, (_, i) => p.coefficient(i)).join();
}
function digest(s: string) {
  return createHash('sha256').update(s).digest('hex');
}
it.each(reference)(
  'reproduces the Green polynomials and rational lengths on residue %i',
  (qMod60, h, l) => {
    const g = oddE8Green({ qMod60 });
    expect(digest(g.green.map((row) => row.map(key).join(';')).join('|'))).toBe(h);
    expect(
      digest(g.classSizes.map((x) => key(x.numerator.mul(120).divExact(x.denominator))).join(';')),
    ).toBe(l);
    const d = qMod60 === 3 ? 1 : 3 - 2 * (qMod60 % 3);
    const traces = (i: number, first: number, n: number, e: number) =>
      g.almost[i - 1]
        .slice(first - 1, first + n - 1)
        .map((p) => Number(p.coefficient(e).toBigInt()));
    expect(traces(165, 61, 7, 20)).toEqual([1, -1, 1, 1, -1, -1, 1]);
    if (qMod60 === 3) {
      expect(traces(84, 90, 2, 10)).toEqual([1, -1]);
      expect(traces(13, 84, 1, 12)).toEqual([1]);
    } else {
      expect(traces(84, 87, 3, 10)).toEqual([d, -d, d]);
      expect(traces(13, 87, 3, 10)).toEqual([2, 0, -1]);
      for (let j = 0; j < 5; j++) {
        for (let k = 1; k <= 4; k++) {
          expect(g.almost[163 - k][112 + j]).toEqual(new Value([Cyc.rootOfUnity(5, k * j)], 4));
        }
      }
    }
  },
  300000,
);
it('advances by the order-six generator on the pure E₇+A₁ fibre at three', () => {
  const g = oddE8Green({ qMod60: 3 });
  for (let j = 0; j < 6; j++) {
    const k = 114 + j;
    expect(g.marks[k].name).toBe('E7+A1');
    expect(g.values[67][k]).toEqual(Value.of(q.add(q.pow(2).mul((-1) ** j))));
    for (const [i, sign] of [
      [159, 1],
      [158, -1],
    ]) {
      const z = Cyc.rootOfUnity(3, j * sign);
      expect(g.almost[i - 1][k]).toEqual(new Value([z.mul((-1) ** j)], 7));
      expect(g.almost[i - 4][k].isZero).toBe(true);
      const u = [142, 148][Number(sign === -1)];
      expect(g.almost[u - 1][k]).toEqual(new Value([z], 5));
    }
  }
}, 300000);
