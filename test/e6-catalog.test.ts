import { expect, it } from 'vitest';
import {
  adjointE6Catalog,
  q,
  RationalLaurentPolynomial as Poly,
  type E6ParameterDomain,
} from '../src/index.js';

// Geck–Hetz normalizations and the fixed-centre counts in the E6 paper, §§5–6.
// The two sides have different period lattices and different component groups.
const branches = [
  ['split', 1, 1, 3],
  ['split', 2, 1, 1],
  ['twisted', 1, -1, 1],
  ['twisted', 2, -1, 3],
] as const;

function count(domains: readonly E6ParameterDomain[], type?: string, arms?: number) {
  const total = domains
    .filter(
      (f) => (type === undefined || f.type === type) && (arms === undefined || f.armOrder === arms),
    )
    .reduce(
      (s, f) => s.add(f.multiplicity.numerator.mul(51840).divExact(f.multiplicity.denominator)),
      q.mul(0),
    );
  return new Poly(total, 51840);
}

it.each(branches)(
  'counts semisimple parameters in %s even E6, q mod 3 = %i',
  (form, qMod3, delta, d) => {
    const { classes, series, order } = adjointE6Catalog({ form, qMod3 });
    const n = q.sub(delta);
    const c = q.pow(2).add(q.mul(delta)).add(1);
    expect(count(classes)).toEqual(new Poly(q.pow(6).add(q.pow(2).mul(d - 1))));
    expect(count(series)).toEqual(new Poly(q.pow(6)));
    expect(count(classes, 'D5')).toEqual(new Poly(n.sub(1)));
    expect(count(series, 'D5')).toEqual(new Poly(n.sub(d)));
    expect(count(classes, 'E6').equals(1)).toBe(true);
    expect(count(series, 'E6').equals(d)).toBe(true);
    expect(count(classes, 'D4', 3)).toEqual(new Poly(c.add(2 * d - 3), 3));
    expect(count(series, 'D4', 3)).toEqual(new Poly(c.sub(d), 3));
    for (const domains of [classes, series]) {
      expect(count(domains, 'D4', 1)).toEqual(
        new Poly(
          n
            .pow(2)
            .sub(n.mul(3))
            .add(2 * d),
          6,
        ),
      );
      expect(count(domains, 'D4', 2)).toEqual(new Poly(q.pow(2).sub(n).sub(1), 2));
      expect(domains.filter((f) => f.type === 'T' && f.componentOrder === 1)).toHaveLength(25);
      for (const f of domains) {
        expect(f.charts.length).toBeGreaterThan(0);
        expect(f.actions.length % f.componentOrder).toBe(0);
      }
    }
    for (const f of classes) {
      expect(
        f.classSize.numerator.mul(f.centralizerOrder).equals(order.mul(f.classSize.denominator)),
      ).toBe(true);
    }
    for (const f of series) {
      expect(f.semisimpleDegree.mul(f.centralizerOrder).shift(36 - f.centralizer.W.N)).toEqual(
        order,
      );
    }
  },
  30000,
);

it('uses the paired root and weight lattice periods on the D5 centre', () => {
  for (const [form, qMod3, delta] of branches) {
    const catalog = adjointE6Catalog({ form, qMod3 });
    const row = catalog.series.find((f) => f.type === 'D5')!;
    const col = catalog.classes.find((f) => f.type === 'D5')!;
    const theta = row.phase(col);
    expect(theta.numerator[1][1].mul(q.sub(delta))).toEqual(theta.denominator.mul(4 * delta));
    expect(() => theta.evaluate(9, [1], [1])).toThrow();
    expect(() => theta.evaluate(2, [0], [0])).toThrow();
  }
});

it('separates the two projective triples with triality and removes them from the connected locus', () => {
  const { classes, series } = adjointE6Catalog({ form: 'split', qMod3: 1 });
  const fixed = classes.find((f) => f.type === 'D4' && f.armOrder === 3 && f.componentOrder === 3)!;
  expect(fixed.charts.map((_, i) => fixed.point(4, [], i).coordinates.join())).toEqual([
    '1/3,0,0,0,0,1/3',
    '2/3,0,0,0,0,2/3',
  ]);
  expect(fixed.multiplicity.equals(2)).toBe(true);
  const regular = classes.find(
    (f) => f.type === 'D4' && f.armOrder === 1 && f.componentOrder === 1,
  )!;
  expect(() => regular.point(4, [1, 1])).toThrow(/cubic/);
  const centre = series.find((f) => f.type === 'E6')!;
  expect(centre.point(4, [], 1).coordinates.join()).toBe('1/3,0,2/3,0,1/3,2/3');
});
