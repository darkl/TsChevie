import { expect, it } from 'vitest';
import {
  intermediateTypeACatalog,
  LaurentPolynomial,
  Rational,
  RationalLaurentPolynomial as Polynomial,
  q,
  type IntermediateTypeAClassFamily as Column,
  type IntermediateTypeARowFamily as Row,
} from '../src/index.js';
import { evenJordanTotals } from './fixtures/verify-even-orthogonal-jordan.ts';

function sum<T extends Row | Column>(
  families: readonly T[],
  factors: (f: T) => readonly Polynomial[] = () => [],
): Polynomial {
  let p = new Polynomial(0);
  for (const f of families) {
    let { numerator, denominator } = f.multiplicity;
    for (const x of factors(f)) {
      numerator = numerator.mul(x.numerator);
      denominator *= x.denominator;
    }
    p = new Polynomial(
      p.numerator.mul(denominator).add(numerator.mul(p.denominator)),
      p.denominator * denominator,
    );
  }
  return p;
}

function compareCounts<T extends Row | Column>(
  field: number,
  families: readonly T[],
  actual: readonly { readonly family: T; readonly key: string }[],
) {
  function key(f: T): string {
    if ('index' in f) {
      return JSON.stringify([f.profile, f.index]);
    }
    return JSON.stringify([f.profile, f.obstruction, f.labelPower]);
  }
  const counts = new Map<string, bigint>();
  expect(new Set(actual.map((a) => a.key)).size).toEqual(actual.length);
  for (const r of actual) {
    const id = key(r.family);
    counts.set(id, (counts.get(id) ?? 0n) + 1n);
  }
  for (const f of families) {
    expect(counts.get(key(f)) ?? 0n).toEqual(f.multiplicity.evaluate(field).toBigInt());
    counts.delete(key(f));
  }
  expect(counts.size).toBe(0);
}

for (const [side, form] of (['linear', 'unitary'] as const).entries()) {
  it(
    'recovers the independent D₃ class count and both mass polynomials in the ' + form + ' form',
    () => {
      // Λ² identifies (SL₄/μ₂)^F with SO₆^ε(q). The stored coefficients
      // come from Fulman–Guralnick, Theorem 3.16, independently of §35.
      const expected = new LaurentPolynomial(evenJordanTotals[2][side]);
      const catalog = intermediateTypeACatalog(4, form, { kernelOrder: 2 });
      for (const index of [2, 4, 8]) {
        const branch = catalog.branch(index);
        const cols = [...branch.classFamilies()];
        const rows = [...branch.rowFamilies()];
        expect(sum(rows).equals(expected)).toBe(true);
        expect(sum(cols).equals(expected)).toBe(true);
        expect(sum(rows, (r) => [r.degree, r.degree]).equals(catalog.groupOrder)).toBe(true);
        expect(sum(cols, (c) => [c.classSize]).equals(catalog.groupOrder)).toBe(true);
        for (const bit of [0, 1]) {
          const coset = cols.filter((c) => c.obstruction === bit);
          expect(
            sum(coset, (c) => [c.classSize]).equals(new Polynomial(catalog.groupOrder, 2)),
          ).toBe(true);
        }
      }
      const at = catalog.at(3);
      compareCounts(3, [...at.branch.classFamilies()], [...at.classes()]);
      compareCounts(3, [...at.branch.rowFamilies()], [...at.rows()]);
    },
  );

  it(
    'matches both sides for every kernel of the ' + form + ' six-space',
    () => {
      for (const kernelOrder of [1, 2, 3, 6]) {
        const catalog = intermediateTypeACatalog(6, form, { kernelOrder });
        const branch = catalog.branch(6);
        const rows = [...branch.rowFamilies()],
          cols = [...branch.classFamilies()];
        expect(sum(rows)).toEqual(sum(cols));
        expect(sum(rows, (r) => [r.degree, r.degree]).equals(catalog.groupOrder)).toBe(true);
        expect(sum(cols, (c) => [c.classSize]).equals(catalog.groupOrder)).toBe(true);
      }
    },
    20000,
  );

  it('transports a ' + form + ' scalar through both sides of a rank-two central torus', () => {
    const group = {
      kernelOrder: 2,
      kernelCoordinates: [1, 1],
      frobenius: [
        [0, 1],
        [1, 0],
      ],
    };
    const catalog = intermediateTypeACatalog(2, form, group);
    expect(catalog.centralOrder).toEqual(q.pow(2).sub(1));
    const at = catalog.at(3);
    const rows = [...at.rows()],
      cols = [...at.classes()];
    compareCounts(3, [...at.branch.rowFamilies()], rows);
    compareCounts(3, [...at.branch.classFamilies()], cols);
    expect(rows).toHaveLength(32);
    expect(cols).toHaveLength(32);
    const Q = 3 - at.branch.step;
    const primary = Array.from({ length: 2 }, () => ({ degree: 1, partition: [1] }));
    const x = { primary, exponents: [0, 1], torusWeight: [1, 0], scalarWeight: -1 };
    const row = at.reduceRow(x);
    // Add Lᵗe₁ to w, so s must increase by εQ b₁.
    const shifted = at.reduceRow({
      ...x,
      torusWeight: [0, 3],
      scalarWeight: -1 + at.branch.step * Q,
    });
    expect(shifted.key).toBe(row.key);
    const t = new Rational(1, 4);
    const point = { primary, exponents: [0, 1], scalar: new Rational(1, 2 * Q), torus: [t, t] };
    const c = at.reduceClass(point);
    expect(c.family.obstruction).toBe(1);
    expect(c.family.stabilizer).toBe(1);
    const u = t.add(new Rational(1, 2));
    const same = at.reduceClass({ ...point, torus: [u, u], exponents: [Q / 2, 1 + Q / 2] });
    expect(same.key).toBe(c.key);
    expect(row.value(c)).toEqual(shifted.value(same));
    expect(() => at.reduceClass({ ...point, torus: [t, u] })).toThrow(/Frobenius/);
    expect(() => at.reduceRow({ ...x, scalarWeight: 0 })).toThrow(/scalar/);
  });

  it('uses only the geometric kernel in the ' + form + ' characteristic-three quotient', () => {
    const group = { kernelOrder: 6, kernelCoordinates: [1], frobenius: [[1]] };
    const catalog = intermediateTypeACatalog(6, form, group);
    const at = catalog.at(3);
    expect(at.branch.obstructionCount).toBe(2);
    if (form === 'unitary') {
      expect(at.branch.requiredPrimePart).toBe(3);
      expect(() => catalog.at(5)).toThrow(/Frobenius/);
    }
    const Q = 3 - at.branch.step;
    const profile = {
      order: 1,
      primary: [
        { degree: 1, partition: [5], residue: 0 },
        { degree: 1, partition: [1], residue: 0 },
      ],
    };
    const columns = [...at.classes(profile)];
    expect(columns.some((c) => c.family.obstruction === 1)).toBe(true);
    for (const c of columns) {
      if (c.family.obstruction === 1) {
        expect(c.scalar.mul(2 * Q).denominator).toBe(1n);
        expect(c.scalar.mul(6 * Q).toBigInt() % BigInt(Q)).toBe(1n);
      }
      expect(
        at.reduceClass({
          primary: c.family.expanded,
          exponents: c.exponents,
          scalar: c.scalar,
          torus: c.torus,
        }).key,
      ).toBe(c.key);
    }
  });
}
