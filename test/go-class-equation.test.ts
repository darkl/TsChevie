import { expect, it } from 'vitest';
import * as a from '../src/index.js';
import { readFixture, requiredFixture } from './fixtures/FixtureIO.ts';
import { canonicalHalfPolynomial } from './fixtures/verify-symplectic-values.ts';
import { goOuterDatum, type OrthogonalForm } from './fixtures/OrthogonalSimilitudes.ts';

// Full PGO has order |O| by surjectivity of the multiplier. Use the
// independent orthogonal order product to check each of the four cosets.
function orderOfPGO(rank: number, form: OrthogonalForm): a.LaurentPolynomial {
  let sign = 1;
  if (form === 'nonsplit') {
    sign = -1;
  }
  let order = a.q
    .pow(rank)
    .sub(sign)
    .shift(rank * (rank - 1))
    .mul(2);
  for (let i = 1; i < rank; i++) {
    order = order.mul(a.q.pow(2 * i).sub(1));
  }
  return order;
}

function checkEquation(catalog: a.GOClassCatalog, order: a.LaurentPolynomial): void {
  expect(catalog.groupOrder.equals(order)).toBe(true);
  const names = new Set<string>();
  const masses = new Map<string, a.Rational[]>();
  for (const entry of catalog.classTypes) {
    expect(names.has(entry.name)).toBe(false);
    names.add(entry.name);
    expect(catalog.classInfo(entry.profile).name).toBe(entry.name);
    const parameter = entry.parameter;
    let kind: string = parameter.kind;
    if (parameter.kind === 'connected') {
      kind = parameter.class.kind;
    }
    expect(kind).toBe(entry.profile.kind);
    const size = entry.classSize;
    expect(
      size.numerator.mul(entry.centralizerOrderPolynomial).equals(order.mul(size.denominator)),
    ).toBe(true);
    for (const { residue, polynomial } of entry.classMultiplicity.branches) {
      const key = kind + '/' + residue;
      const total =
        masses.get(key) ?? Array.from({ length: order.degree + 1 }, () => new a.Rational(0));
      const mass = new a.RationalLaurentPolynomial(
        size.numerator.mul(4).mul(polynomial.numerator),
        size.denominator * polynomial.denominator,
      );
      expect(mass.degree).toBeLessThanOrEqual(order.degree);
      for (let i = 0; i < total.length; i++) {
        total[i] = total[i].add(mass.coefficient(i));
      }
      masses.set(key, total);
    }
  }
  expect(masses.size).toBe(8);
  for (const [key, total] of masses) {
    expect(total.map(String), key).toEqual(total.map((_, i) => String(order.coefficient(i))));
  }
}

for (const form of ['split', 'nonsplit'] as const) {
  it('satisfies the four polynomial class equations on both residues, ' + form, () => {
    const rank = 4;
    const order = orderOfPGO(rank, form);
    checkEquation(a.goClassTypes(goOuterDatum(rank, form)), order.mul(a.q.sub(1)));
    checkEquation(a.pgoClassTypes(goOuterDatum(rank, form, true)), order);
  });

  it('partitions the numerical families by branch, sign and semisimple scope, ' + form, () => {
    const datum = goOuterDatum(3, form, true);
    const all = a.pgoClassTypes(datum);
    for (const field of [3, 5]) {
      const full = [...all.specialize(field)];
      const seen: string[] = [];
      for (const multiplierSquareClass of ['square', 'nonsquare'] as const) {
        for (const determinantSign of [1, -1] as const) {
          const part = a.pgoClassTypes(datum, { multiplierSquareClass, determinantSign });
          const rows = [...part.specialize(field)];
          expect(rows.length).toBeGreaterThan(0);
          for (const row of rows) {
            expect(row.determinantSign).toBe(determinantSign);
            expect(row.multiplierSquareClass).toBe(multiplierSquareClass);
            expect(row.classExists(field)).toBe(true);
            expect(row.classMultiplicity > 0n).toBe(true);
            expect(row.traceOrbits).toHaveLength(row.profile.primary.length);
            seen.push(row.name);
          }
        }
      }
      expect(seen.sort()).toEqual(full.map((f) => f.name).sort());
      const semi = a.pgoClassTypes(datum, { scope: 'semisimple' });
      expect([...semi.specialize(field)].map((f) => f.name).sort()).toEqual(
        full
          .filter((f) => f.isSemisimple)
          .map((f) => f.name)
          .sort(),
      );
      expect(all.classCount(field)).toBe(full.reduce((n, x) => n + x.classMultiplicity, 0n));
    }
  });
}

it('accounts for each stored Julia unipotent class size in nonsplit dimension eight', () => {
  const fixture = readFixture(
    'twisted-d-values.json',
    new URL('./fixtures/oracles/twisted-d-values.json', import.meta.url),
  );
  const table = requiredFixture(
    fixture.cases.find((t) => t.family === 'so-' && t.rank === 4 && t.characteristic === 0),
  );
  const catalog = a.pgoClassTypes(a.rootdatum('pso-', 8));
  const seen: string[] = [];
  for (const entry of catalog.classTypes) {
    const p = entry.profile;
    if (p.kind !== 'square' || p.plusOne?.rank !== 4) {
      continue;
    }
    // No very-even support occurs here. Each native class has the
    // same size as its diagonal partner and scalar order is one.
    const perMark = new a.RationalLaurentPolynomial(
      entry.classSize.numerator,
      entry.classSize.denominator * BigInt(entry.rationalMarks.length),
    );
    for (const mark of entry.rationalMarks) {
      if (mark.kind !== 'square' || !mark.plusOne) {
        throw new Error('Expected a single full even eigenspace');
      }
      const label = mark.plusOne.unipotentLabel;
      seen.push(label);
      expect(canonicalHalfPolynomial(perMark)).toEqual(
        table.classSizes[table.columnNames.indexOf(label)],
      );
    }
  }
  expect(seen.sort()).toEqual([...table.columnNames].sort());
});
