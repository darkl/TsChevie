import { expect, it } from 'vitest';
import {
  CyclotomicHalfPolynomial as Poly,
  CyclotomicNumber as C,
  q,
  Rational,
  reeF4Catalog,
  rootdatum,
} from '../src/index.js';

const one = new Poly([1]);
const Q = Poly.of(q);
const Q2 = Poly.of(q.pow(2));
const r = new Poly([C.rootOfUnity(8).add(C.rootOfUnity(8, -1))], 0.5);
const group = Poly.of(
  q.pow(12).mul(q.pow(6).add(1)).mul(q.pow(4).sub(1)).mul(q.pow(3).add(1)).mul(q.sub(1)),
);
const exact = (value: Poly) => value.toCanonical(24);
const sum = (values: readonly Poly[]) => values.reduce((s, v) => s.add(v), new Poly([]));

// Himstedt–Huang, arXiv:1003.1337, Tables B.2, B.7 and B.10.
// Their q² is Q. The numerators below are independent of the incidence count.
const counts: readonly (readonly [Poly, number])[] = [
  [one, 1],
  [Poly.of(q.sub(2)), 2],
  [Poly.of(q.sub(2)), 2],
  [Poly.of(q.pow(2).sub(q.mul(10)).add(16)), 16],
  [one, 1],
  [Poly.of(q.sub(2)), 2],
  [Q2.add(Q.scale(-2)), 4],
  [Q.add(r.scale(-1)), 4],
  [Q2.add(Q.mul(r).scale(-1)).add(Q.scale(-2)).add(r.scale(2)), 8],
  [Q.add(r), 4],
  [Q2.add(Q.mul(r)).add(Q.scale(-2)).add(r.scale(-2)), 8],
  [Q2.add(Q.scale(-2)), 16],
  [Q2.add(Q.mul(r).scale(-2)).add(Q.scale(-2)).add(r.scale(4)), 96],
  [Q2.add(Q.mul(r).scale(2)).add(Q.scale(-2)).add(r.scale(-4)), 96],
  [Poly.of(q.pow(2).sub(q.mul(10)).add(16)), 48],
  [Poly.of(q.pow(2).sub(q).sub(2)), 6],
  [Q2.add(Q).add(Q.mul(r).add(r).scale(-1)), 12],
  [Q2.add(Q).add(Q.mul(r)).add(r), 12],
];

for (const mParity of [0, 1] as const) {
  it(`recovers every centralizer count and both group-order identities for m ≡ ${mParity} mod 2`, () => {
    const catalog = reeF4Catalog({ mParity });
    expect(catalog.tori.map((t) => t.actions.length)).toEqual([
      16, 8, 4, 12, 12, 8, 16, 6, 48, 96, 96,
    ]);
    expect(catalog.classes).toHaveLength(51);
    expect(catalog.characters).toHaveLength(51);
    expect(exact(catalog.order)).toEqual(exact(group));
    for (const domains of [catalog.series, catalog.semisimple]) {
      expect(domains.map((d) => d.type)).toEqual(Array.from({ length: 18 }, (_, i) => i + 1));
      expect(domains.map((d) => exact(d.multiplicity))).toEqual(
        counts.map(([v, n]) => exact(v.scale(new Rational(1, n)))),
      );
      expect(exact(sum(domains.map((d) => d.multiplicity)))).toEqual(exact(Q2));
    }
    for (const families of [catalog.classes, catalog.characters]) {
      expect(exact(sum(families.map((f) => f.domain.multiplicity)))).toEqual(
        exact(Poly.of(q.pow(2).add(q.mul(4)).add(17))),
      );
    }
    expect(
      exact(sum(catalog.characters.map((f) => f.degree.mul(f.degree).mul(f.domain.multiplicity)))),
    ).toEqual(exact(group));
    expect(exact(sum(catalog.classes.map((f) => f.classSize.mul(f.domain.multiplicity))))).toEqual(
      exact(group),
    );
    for (const c of catalog.classes) {
      expect(exact(c.centralizerOrder.mul(c.classSize))).toEqual(exact(group));
    }
  });
}

it('keeps proper centres, root exclusions, parity and cyclic charts on their own sides', () => {
  const G = reeF4Catalog({ mParity: 1 });
  for (const domains of [G.series, G.semisimple]) {
    for (const d of domains) {
      expect(() => d.coordinates(32)).toThrow(/parity/);
      expect(() => d.coordinates(4)).toThrow(/field/);
      if (d.moduli.length > 0) {
        expect(() =>
          d.coordinates(
            8,
            d.moduli.map(() => 0),
          ),
        ).toThrow();
      }
      if (d.type === 6) {
        expect(() => d.coordinates(8, [3])).toThrow();
      }
      if (d.type === 8 || d.type === 10) {
        expect(d.orbit(8, [1])).toHaveLength(4);
      }
      if (d.type === 5) {
        expect(d.coordinates(8).some((v) => v.denominator === 3n)).toBe(true);
      }
    }
  }
  expect(G.classFamily(8, '+').domain.type).toBe(8);
  expect(G.characterFamily(8, 'St').domain.type).toBe(8);
  expect(() => G.classFamily(5, '+')).toThrow();
  expect(() => G.characterFamily(10, 'lambda')).toThrow();
});

it('retains exactly four semisimple types and the full 29 rows at Q=2', () => {
  const G = reeF4Catalog({ mParity: 0 });
  const atTwo = (p: Poly) => p.evaluate(2).toBigInt();
  expect(atTwo(G.order)).toBe(rootdatum('2F4').groupOrder(2));
  expect(G.semisimple.filter((d) => atTwo(d.multiplicity) > 0n).map((d) => d.type)).toEqual([
    1, 5, 10, 18,
  ]);
  const rows = G.characters.filter((f) => atTwo(f.domain.multiplicity) > 0n);
  expect(rows).toHaveLength(29);
  expect(rows.slice(21).map((f) => atTwo(f.degree))).toEqual([
    325n,
    650n,
    2600n,
    351n,
    351n,
    351n,
    1404n,
    675n,
  ]);
});
