import { createHash } from 'node:crypto';
import { expect, it } from 'vitest';
import {
  cubicE6Catalog,
  adjointE6JordanCatalog,
  q,
  type RationalLaurentPolynomial as Fraction,
} from '../src/index.js';

function scaled(value: Fraction, n: number) {
  return value.numerator.mul(n).divExact(value.denominator);
}

// Independent polynomial lists, Lübeck DegreesAndMultiplicities, simple and sc
// at split 4 mod 6 and twisted 2 mod 6. Combine repeated degrees before hashing
// the full ascending coefficient vectors of (18 degree,155520 multiplicity).
const published = [
  [
    '2502de01f242e568bc9339309edb7e2d19df4baa337ecf6884ce13641c01349c',
    'a14171975d426a04f685b5990d6925efb7a155979378fdfe422693eb22043311',
  ],
  [
    '7ffaed7d32cd186be60458e242ad244b00adae6e1978cb0cfd684209231fbe4b',
    'f5aa2aa5a883081920952b5052023f540cba854656ac3f98b5b69970872466c3',
  ],
];
function key(p: typeof q) {
  return Array.from({ length: p.degree + 1 }, (_, i) => p.coefficient(i)).join();
}

const cases = [
  ['split', 1, 1, 4, 2060, 6116],
  ['twisted', 2, -1, 2, 126, 346],
  ['split', 2, 1, 2, 180, 180],
  ['twisted', 1, -1, 4, undefined, undefined],
] as const;

it.each(cases)(
  'recovers the %s image, cover and regular embedding at residue %i',
  (form, qMod3, delta, size, kP, kS) => {
    const field = { form, qMod3 };
    const a = adjointE6JordanCatalog(field);
    let d = 1;
    if (qMod3 === 1 + Number(delta === -1)) {
      d = 3;
    }
    const s = q.pow(2).add(q.mul(2)).add(6);
    const kA = a.classes
      .reduce((v, c) => v.add(scaled(c.domain.multiplicity, 51840)), q.mul(0))
      .divExact(51840);
    const k = kA.add(s.mul((d - 1) * 3)).sub((d - 1) * 2);
    const simple = kA.add(s.mul((d - 1) * 4));
    for (const group of ['simple', 'simply-connected', 'regular'] as const) {
      const { classes, characters, order, centreOrder } = cubicE6Catalog(field, group);
      expect(centreOrder).toEqual(d);
      let count = k,
        mass = a.order,
        div = 1;
      let expected: number | undefined = kS;
      if (group === 'simple') {
        count = simple;
        div = d;
        expected = kP;
      } else if (group === 'regular') {
        count = k.sub(s.mul((d - 1) * 4)).mul(q.sub(delta));
        mass = mass.mul(q.sub(delta));
      }

      expect(scaled(order, 3)).toEqual(mass.mul(3 / div));
      for (const rows of [classes, characters]) {
        const total = rows.reduce((v, r) => v.add(scaled(r.multiplicity, 155520)), q.mul(0));
        expect(total).toEqual(count.mul(155520 / div));
      }
      if (group !== 'regular' && kP !== undefined) {
        expect(Number(count.evaluate(size).div(div).toBigInt())).toEqual(expected);
      }
      let degreeSum = q.mul(0),
        classSum = q.mul(0);
      for (const r of characters) {
        degreeSum = degreeSum.add(scaled(r.degree, 18).pow(2).mul(scaled(r.multiplicity, 155520)));
      }
      for (const c of classes) {
        classSum = classSum.add(scaled(c.classSize, 324).mul(scaled(c.multiplicity, 155520)));
        expect(
          scaled(c.classSize, 324).mul(scaled(c.centralizerOrder, 9)).equals(scaled(order, 2916)),
        ).toBe(true);
      }
      expect(classSum).toEqual(degreeSum);
      expect(classSum).toEqual(scaled(order, 324 * 155520));
      if (d === 3 && group !== 'regular') {
        const distribution = new Map<string, typeof q>();
        for (const r of characters) {
          const id = key(scaled(r.degree, 18));
          distribution.set(
            id,
            (distribution.get(id) ?? q.mul(0)).add(scaled(r.multiplicity, 155520)),
          );
        }
        const pairs = [...distribution].map(([id, m]) => id + ';' + key(m)).sort();
        expect(createHash('sha256').update(pairs.join('|')).digest('hex')).toEqual(
          published[Number(delta === -1)][Number(group !== 'simple')],
        );
        for (let e = 0; e < 3 / div; e++) {
          const split = characters.filter((r) => r.centralExponent === e && r.constituent === 0);
          const sum = split.reduce((v, r) => v.add(scaled(r.multiplicity, 155520)), q.mul(0));
          expect(sum).toEqual(s.mul(155520));
        }
      }
    }
  },
  60000,
);
