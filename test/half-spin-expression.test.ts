import { expect, it } from 'vitest';
import {
  spinCharacterCatalog,
  spinClassCatalog,
  CyclotomicHalfPolynomial as Poly,
  CyclotomicNumber,
  q,
  type HalfSpinRowFamily,
  type HalfSpinNonliftingFamily,
  type HalfSpinNonliftingClass,
  type HalfSpinClassFamily,
} from '../src/index.js';

function torus(family: HalfSpinRowFamily, column: HalfSpinClassFamily) {
  if (column.volume !== 1) {
    throw new Error('Expected a negative Frobenius column');
  }
  const formula = family.nonliftingFormula(column);
  if (formula.kind !== 'torus') {
    throw new Error('Expected a quotient-torus formula');
  }
  return formula;
}

function regular(f: { readonly coordinates: HalfSpinRowFamily['coordinates'] }) {
  const [c] = f.coordinates;
  return f.coordinates.length === 1 && c.degree === 4 && c.sign === 1 && !c.exchanged;
}

// A regular cycle has four rotations and their inverses. The split rank
// sign is −1. In the two ends the proper-frame tests are complementary.
for (const residue of [1, 3, 5, 7] as const) {
  it(
    'builds the four-cycle pairing over the whole residue branch ' + residue,
    () => {
      const eta = Number(residue > 4) as 0 | 1;
      const family = Array.from(spinCharacterCatalog(8, residue).halfSpinFamilies(eta, -1)).find(
        (f) => regular(f) && f.label.kind === 'extension',
      )!;
      const column = Array.from(spinClassCatalog(8, residue).halfSpinFamilies(eta, 1)).find(
        regular,
      )!;
      const e = torus(family, column).expression();
      expect(e.character.coordinates[0].modulus).toEqual(q.pow(4).sub(1));
      expect(e.eigenvalues.coordinates[0].modulus).toEqual(q.pow(4).sub(1));
      expect(e.branches.map((b) => b.terms.length).sort()).toEqual([0, 0, 8, 8]);
      for (const branch of e.branches) {
        for (const term of branch.terms) {
          expect(term.coefficient).toEqual(new Poly([-1]));
          expect(term.pairing).toHaveLength(8);
          expect(
            term.pairing.filter((p) => p.factor.equals(q) || p.factor.equals(q.neg())),
          ).toHaveLength(4);
        }
      }
      let field: number = residue;
      if (residue === 1) {
        field = 9;
      }
      expect(() => e.polynomialValue(field, [0], [1])).toThrow(/canonical/);
      expect(() => e.polynomialValue(field, [1], [0])).toThrow(/canonical/);
      expect(() => e.polynomialValue(field + 2, [1], [1])).toThrow(RangeError);
      if (residue === 7) {
        // The congruence alone would also admit 15.
        expect(() => e.polynomialValue(15, [1], [1])).toThrow(/prime power/);
      }
      if (residue === 3) {
        const expected = [61, 47, 69, 23].reduce((s, i) => {
          const z = CyclotomicNumber.rootOfUnity(80, i);
          return s.sub(z).sub(z.conjugate());
        }, CyclotomicNumber.of(0));
        expect(e.polynomialValue(3, [1], [1])).toEqual(new Poly([expected]));
      }
    },
    20000,
  );
}

it('uses both signed matching forks before choosing the field', () => {
  for (const eta of [0, 1] as const) {
    const families = Array.from(spinCharacterCatalog(8, 3).halfSpinFamilies(eta, 1));
    const columns = Array.from(spinClassCatalog(8, 3).halfSpinFamilies(eta, 1));
    const c = columns.find(
      (x): x is HalfSpinNonliftingFamily =>
        x.volume === 1 &&
        x.orderFourPartition.join() === '4' &&
        x.marks.lift === 1 &&
        x.marks.spinor === 1,
    )!;
    const results = [];
    for (const f of families) {
      const s = f.sources[0].source;
      if (
        f.label.kind !== 'extension' ||
        s.kind !== 'paired' ||
        s.label.symbol[0].join() !== '1' ||
        s.label.symbol[1].join() !== '1'
      ) {
        continue;
      }
      const expr = torus(f, c).expression({ transport: 1 });
      const result = expr.polynomialValue(3);
      expect(result).toEqual(
        f.specialize(3).value(c.specialize(3), { nonlifting: { transport: 1 } }),
      );
      results.push(result.evaluate(3).toBigInt());
    }
    expect(results).toEqual([-2n, 2n, 1n, -1n]);
  }
}, 30000);

it('recovers the two exact domino signs on the regular order-four primary', () => {
  const family = Array.from(spinCharacterCatalog(8, 3).halfSpinFamilies(0, -1)).filter((f) => {
    const s = f.sources[0].source;
    return (
      s.kind === 'paired' && s.label.exceptional?.join() === '4' && f.label.kind === 'extension'
    );
  });
  const c = Array.from(spinClassCatalog(8, 3).halfSpinFamilies(0, 1)).find(
    (x): x is HalfSpinNonliftingFamily =>
      x.volume === 1 &&
      x.orderFourPartition.join() === '4' &&
      x.marks.lift === 1 &&
      x.marks.spinor === 1,
  )!;
  expect(family).toHaveLength(4);
  for (const f of family) {
    const formula = torus(f, c);
    expect(() => formula.expression()).toThrow(/Transported/);
    const v = formula.expression({ transport: 1 }).polynomialValue(3);
    expect(v).toEqual(formula.polynomialValue(3, [], [], { nonlifting: { transport: 1 } }));
    if (f.label.kind === 'extension') {
      const sign = f.label.sign;
      const d = 1 - 2 * (f.label.member % 2);
      expect(v.scale(2).toRationalPolynomial()).toEqual(q.mul(-sign * d).sub(sign));
    }
  }
}, 30000);

// The additional GL₂ determinant cut changes the difference only.
// These are the mixed positions of the independent quotient-Levi tests.
for (const [field, residue, omega, k] of [
  [9, 1, 1, 1],
  [7, 7, -1, 0],
] as const) {
  it(
    'transports the shifted determinant at a mixed fork over F' + field,
    () => {
      const quotient = 1;
      const families = spinCharacterCatalog(12, residue).halfSpinFamilies(quotient, omega);
      const columns = spinClassCatalog(12, residue).halfSpinFamilies(quotient, 1);
      let c: HalfSpinNonliftingFamily | undefined;
      for (const x of columns) {
        const [a] = x.coordinates;
        if (
          x.volume === 1 &&
          a?.degree === 1 &&
          a.sign === 1 &&
          !a.exchanged &&
          a.first.join() === '6'
        ) {
          c = x;
          break;
        }
      }
      if (!c) {
        throw new Error('Missing the negative Frobenius degree-one class');
      }
      for (const f of families) {
        const s = f.sources[0].source;
        const [a] = f.coordinates;
        if (
          f.label.kind !== 'extension' ||
          s.kind !== 'paired' ||
          s.label.symbol[0].join() !== '1' ||
          s.label.symbol[1].join() !== '1' ||
          a?.degree !== 1 ||
          a.sign !== 1 ||
          a.exchanged
        ) {
          continue;
        }
        const t = torus(f, c);
        const values = [];
        for (const cut of [1, -1] as const) {
          const marks = { cut: () => cut, transport: 1 as const };
          const expr = t.expression(marks);
          expect(
            expr.branches.some((b) =>
              b.terms.some((t) =>
                t.pairing.some((p) => 'kind' in p.point && p.point.kind === 'shift'),
              ),
            ),
          ).toBe(true);
          const value = expr.polynomialValue(field, [k], [0]);
          expect(value).toEqual(t.polynomialValue(field, [k], [0], { nonlifting: marks }));
          values.push(value);
        }
        expect(values[0]).not.toEqual(values[1]);
        return;
      }
      throw new Error('Missing a stable D₂ fork with a free factor');
    },
    45000,
  );
}

it('pairs joint unitary orbits, repeated primaries and the nonsplit transfer at q=5', () => {
  const rows = Array.from(spinCharacterCatalog(8, 5).halfSpinRows(5, 0));
  const columns = Array.from(spinClassCatalog(8, 5).halfSpinClasses(5, 0, 1));
  const pairs = rows.filter(
    (r) =>
      r.family.label.kind === 'extension' &&
      r.family.label.sign === 1 &&
      r.image.parameter.kind === 'paired' &&
      r.family.coveringSign === -1 &&
      r.family.label.member === 0 &&
      r.residues.length === 1,
  );
  const regular = columns.find(
    (c): c is HalfSpinNonliftingClass =>
      c.volume === 1 && c.family.orderFourPartition.join() === '4' && c.point.lift === 1,
  )!;
  expect(pairs.some((r) => r.family.coordinates[0].exchanged)).toBe(true);
  const marks = { transport: 1 as const };
  for (const row of pairs) {
    const t = torus(row.family, regular.family);
    const value = t.expression(marks).polynomialValue(5, row.residues, regular.residues);
    expect(value).toEqual(row.value(regular, { nonlifting: marks }));
  }
  // A nonsplit sign space of dimension two over q² has determinant
  // −1 on the return. Its complement has a negative degree-two cycle.
  const selected = rows.find(
    (r) =>
      r.family.label.kind === 'extension' &&
      r.image.parameter.kind === 'faithful' &&
      r.family.coordinates.length === 2 &&
      r.family.coordinates.every((c) => c.degree === 2 && c.sign === -1),
  )!;
  const target = columns.find(
    (c): c is HalfSpinNonliftingClass =>
      c.volume === 1 && c.point.fixed?.signs[0] === -1 && c.point.free[0]?.degree === 2,
  )!;
  const symbolic = torus(selected.family, target.family).expression();
  const reference = selected.value(target);
  // A repeated odd chain on this transferred space fuses the two
  // central translates, forcing the faithful row to vanish.
  expect(target.family.stabilizer).toContainEqual({ spinor: 1, lift: -1 });
  expect(reference.isZero).toBe(true);
  expect(symbolic.polynomialValue(5, selected.residues, target.residues)).toEqual(reference);
}, 35000);
