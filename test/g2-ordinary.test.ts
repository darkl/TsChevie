import { describe, expect, it } from 'vitest';
import {
  CyclotomicHalfPolynomial as Poly,
  LaurentPolynomial,
  q,
  RationalLaurentPolynomial as Fraction,
  splitG2Catalog,
  type SplitG2Field,
} from '../src/index.js';
import { g2MixedLiteratureRows } from './fixtures/G2Literature.ts';

// GenericCharacterTables.jl, 406ba0d0bc69f8738a03e81a145b96335608d47f,
// data/Tables/G2/G2.*.jl, chardegree, classlength, classsums and charsums.
// Keep unordered degrees for the equal-degree pairs, with no generator choice.
const branches: readonly [string, SplitG2Field, number, number][] = [
  ['01', { characteristic: 2, qMod3: 1 }, 4, 32],
  ['02', { characteristic: 2, qMod3: 2 }, 8, 88],
  ['02 boundary', { characteristic: 2, qMod3: 2 }, 2, 16],
  ['101', { characteristic: 3, qMod4: 1 }, 9, 107],
  ['103', { characteristic: 3, qMod4: 3 }, 3, 23],
  ['111', { characteristic: 0, qMod3: 1, qMod4: 1 }, 13, 204],
  ['113', { characteristic: 0, qMod3: 1, qMod4: 3 }, 7, 72],
  ['121', { characteristic: 0, qMod3: 2, qMod4: 1 }, 5, 44],
  ['123', { characteristic: 0, qMod3: 2, qMod4: 3 }, 11, 152],
];

const phi3 = q.pow(2).add(q).add(1);
const phi6 = q.pow(2).sub(q).add(1);
const product = phi3.mul(phi6);
const primeToP = q.pow(6).sub(1).mul(q.pow(2).sub(1));
const order = q.pow(6).mul(primeToP);

const residueSign = (residue: 1 | 2 | 3 | undefined) => (residue === 1 ? 1 : -1);

// Generic class lengths grouped by Jordan support, independent of the parameter order.
function genericLengths(field: SplitG2Field) {
  const lengths: Fraction[] = [];
  const h = q.pow(6).sub(1);
  const large = q.pow(4).mul(primeToP);
  const small = q.pow(2).mul(primeToP);
  lengths.push(new Fraction(1), new Fraction(h));
  if (field.characteristic === 3) {
    lengths.push(
      new Fraction(h),
      new Fraction(primeToP),
      new Fraction(small, 2),
      new Fraction(small, 2),
    );
    for (const d of [3, 3, 3]) {
      lengths.push(new Fraction(large, d));
    }
  } else {
    lengths.push(
      new Fraction(q.pow(2).mul(h)),
      new Fraction(small, 6),
      new Fraction(small, 2),
      new Fraction(small, 3),
    );
    if (field.characteristic === 2) {
      lengths.push(new Fraction(large, 2), new Fraction(large, 2));
    } else {
      lengths.push(new Fraction(large));
    }
  }

  if (field.characteristic !== 2) {
    const base = q.pow(4).mul(product),
      mixed = q.pow(4).mul(h);
    lengths.push(
      new Fraction(base),
      new Fraction(mixed),
      new Fraction(mixed),
      new Fraction(large, 2),
      new Fraction(large, 2),
    );
  }
  if (field.characteristic !== 3) {
    const s = residueSign(field.qMod3);
    const base = q.pow(3);
    lengths.push(new Fraction(base.mul(base.add(s))), new Fraction(base.mul(h).mul(q.add(s))));
    for (const d of [3, 3, 3]) {
      lengths.push(new Fraction(large, d));
    }
  }

  for (const s of [1, -1]) {
    const base = q.pow(5).mul(q.add(s)).mul(product);
    for (const factor of [LaurentPolynomial.of(1), q.pow(2).sub(1)]) {
      const length = new Fraction(base.mul(factor));
      lengths.push(length, length);
    }
    lengths.push(
      new Fraction(base.mul(q).mul(q.add(s))),
      new Fraction(q.pow(6).mul(h)),
      new Fraction(
        q
          .pow(6)
          .mul(q.pow(2).sub(1).pow(2))
          .mul(q.pow(2).add(q.mul(s)).add(1)),
      ),
    );
  }
  return lengths.map(String).sort();
}

function genericDegrees(field: SplitG2Field) {
  const degrees = [
    new Fraction(1),
    new Fraction(q.pow(6)),
    new Fraction(q.mul(phi3).mul(q.add(1).pow(2)), 6),
    new Fraction(q.mul(phi6).mul(q.add(1).pow(2)), 2),
    new Fraction(q.mul(product), 3),
    new Fraction(q.mul(product), 3),
    new Fraction(q.mul(phi6).mul(q.sub(1).pow(2)), 6),
    new Fraction(q.mul(phi3).mul(q.sub(1).pow(2)), 2),
    new Fraction(q.mul(q.pow(2).sub(1).pow(2)), 3),
    new Fraction(q.mul(q.pow(2).sub(1).pow(2)), 3),
    new Fraction(q.pow(6).sub(1)),
    new Fraction(q.pow(6).sub(1)),
  ];
  if (field.characteristic !== 2) {
    for (const power of [0, 1, 1, 2]) {
      degrees.push(new Fraction(product.mul(q.pow(power))));
    }
  }
  if (field.characteristic !== 3) {
    const sign = residueSign(field.qMod3);
    const base = q.add(sign).mul(q.pow(2).sub(q.mul(sign)).add(1));
    degrees.push(
      new Fraction(base),
      new Fraction(base.mul(q).mul(q.add(sign))),
      new Fraction(base.mul(q.pow(3))),
    );
  }
  for (const sign of [1, -1]) {
    const base = q.add(sign).mul(product);
    degrees.push(
      new Fraction(base.mul(q.add(sign))),
      new Fraction(q.sub(sign).mul(q.pow(2).sub(1)).mul(q.pow(3).add(sign))),
    );
    for (const power of [0, 0, 1, 1]) {
      degrees.push(new Fraction(base.mul(q.pow(power))));
    }
  }
  return degrees.map(String).sort();
}

for (const [branch, field, size, count] of branches) {
  describe('split G2.' + branch, () => {
    const catalog = splitG2Catalog(field);
    it('recovers the generic degrees, orbit counts, class equation and Plancherel mass', () => {
      expect(catalog.characters.map((row) => String(row.degree)).sort()).toEqual(
        genericDegrees(field),
      );
      expect(catalog.classes.map((c) => String(c.classSize)).sort()).toEqual(genericLengths(field));
      let extras = 8;
      if (field.characteristic === 0) {
        extras = 9;
      }
      const expected = q.pow(2).add(q.mul(2)).add(extras);
      for (const families of [catalog.characters, catalog.classes]) {
        let total = Poly.of(LaurentPolynomial.of(0));
        let mass = Poly.of(LaurentPolynomial.of(0));
        for (const family of families) {
          const n = Poly.of(family.multiplicity);
          total = total.add(n);
          expect(family.multiplicity.evaluate(size).toBigInt()).toBeGreaterThanOrEqual(0n);
          if ('degree' in family) {
            const degree = Poly.of(family.degree);
            mass = mass.add(n.mul(degree).mul(degree));
          } else {
            const length = Poly.of(family.classSize);
            expect(
              length.mul(Poly.of(family.centralizerOrder)).toRationalPolynomial().equals(order),
            ).toBe(true);
            mass = mass.add(n.mul(length));
          }
        }
        expect(mass.toRationalPolynomial().equals(order)).toBe(true);
        expect(total.toRationalPolynomial().equals(expected)).toBe(true);
        expect(total.toRationalPolynomial().evaluate(size).toBigInt()).toBe(BigInt(count));
      }
    });
    it('uses the native identity and every rational mixed column', () => {
      const identity = catalog.classFamily('G2', '1');
      for (const row of catalog.characters) {
        const value = row.expression(identity);
        expect(value.kind).toBe('irreducible');
        expect(row.degree.equals(value.terms[0].coefficient.toRationalPolynomial())).toBe(true);
      }
      const trivial = catalog.characterFamily('G2', 'phi1,0');
      const st = catalog.characterFamily('G2', 'phi1,6');
      for (const column of catalog.classes) {
        expect(
          trivial
            .expression(column)
            .terms.map((t) => t.coefficient.toRationalPolynomial().toString()),
        ).toEqual(['1']);
        if (!column.semisimple) {
          expect(st.expression(column).terms).toHaveLength(0);
        }
      }
    });
  });
}

for (const control of g2MixedLiteratureRows) {
  it('keeps both order-three phases on the ' + control.name + ' mixed column', () => {
    let qMod3: 1 | 2 = 1;
    let tori: ['T:G2', 'T:A2'] | ['T:A2', 'T:G2'] = ['T:A2', 'T:G2'];
    if (control.residueModuloThree === -1) {
      qMod3 = 2;
      tori = ['T:G2', 'T:A2'];
    }
    const catalog = splitG2Catalog({ characteristic: 0, qMod3 });
    const column = catalog.classFamily('order3', '21');
    expect(column.centralizerOrder.equals(q.pow(3).mul(q.sub(control.residueModuloThree)))).toBe(
      true,
    );
    const row = catalog.characterFamily(tori[0], '1');
    const other = catalog.characterFamily(tori[1], '1');
    expect(other.expression(column).terms).toHaveLength(0);
    const expression = row.expression(column);
    const factor = new LaurentPolynomial(control.coefficient.coefficients.map(BigInt));
    expect(expression.terms.map((t) => String(t.theta.numerator[0][0])).sort()).toEqual([
      '-1',
      '1',
    ]);
    for (const term of expression.terms) {
      expect(term.theta.denominator.equals(3)).toBe(true);
      expect(term.coefficient.toRationalPolynomial().equals(factor)).toBe(true);
    }
    for (const size of control.referenceFields) {
      expect(
        expression.polynomialValue(size, [1]).toRationalPolynomial().equals(factor.neg()),
      ).toBe(true);
      expect(
        expression.polynomialValue(size, [3]).toRationalPolynomial().equals(factor.mul(2)),
      ).toBe(true);
    }
    const regular = catalog.classes.filter((c) => c.series === 'order3' && c.label.startsWith('3'));
    expect(new Set(regular.map((c) => c.label)).size).toBe(3);
    for (const c of regular) {
      expect(c.classSize.equals(new Fraction(q.pow(4).mul(primeToP), 3))).toBe(true);
    }
  });
}

it('enforces torus exclusions and the field branch even on a zero expression', () => {
  const catalog = splitG2Catalog({ characteristic: 2, qMod3: 2 });
  const row = catalog.characterFamily('T:G2', '1');
  const column = catalog.classFamily('short-split', '2');
  expect(row.multiplicity.evaluate(2).toBigInt()).toBe(0n);
  const zero = row.expression(column);
  expect(zero.terms).toHaveLength(0);
  expect(() => zero.polynomialValue(2, [1], [0])).toThrow();
  expect(() => zero.polynomialValue(8, [19], [1])).toThrow();
  expect(() => zero.polynomialValue(8, [1], [7])).toThrow();
  expect(() => zero.polynomialValue(5, [1], [1])).toThrow();
  expect(zero.polynomialValue(8, [1], [1]).isZero).toBe(true);
  const nonuniform = catalog.characterFamily('G2', 'G2[1]');
  expect(nonuniform.expression(column).kind).toBe('irreducible');
  expect(nonuniform.expression(catalog.classFamily('G2', 'G2_(2)')).kind).toBe('irreducible');
});

// GenericCharacterTables.jl at the revision above, X_22 through X_21 versus k_2
// and its two one-factor regular classes. Only the intrinsic factor order is used.
for (const [name, field, size] of branches) {
  it('retains the fixed-torsion coefficients on G2.' + name, () => {
    const catalog = splitG2Catalog(field);
    if (field.characteristic !== 2) {
      const s = residueSign(field.qMod4);
      const involution = catalog.classFamily('involution', '11,11');
      const first = catalog.classFamily('involution', '2,11');
      const second = catalog.classFamily('involution', '11,2');
      const squared = q.pow(2).add(1).mul(s).add(q);
      for (const [label, x, y, z] of [
        ['2,2', q.mul(2 * s).add(1), q.mul(s).add(1), q.mul(s).add(1)],
        ['2,11', squared, q.add(s), LaurentPolynomial.of(s)],
        ['11,2', squared, LaurentPolynomial.of(s), q.add(s)],
        ['11,11', q.pow(2).add(q.mul(2 * s)), q.mul(s), q.mul(s)],
      ] as const) {
        const row = catalog.characterFamily('involution', label);
        for (const [c, want] of [
          [involution, x],
          [first, y],
          [second, z],
        ] as const) {
          const e = row.expression(c);
          expect(e.terms).toHaveLength(1);
          expect(e.terms[0].theta.denominator.equals(1)).toBe(true);
          expect(e.terms[0].coefficient.toRationalPolynomial().equals(want)).toBe(true);
        }
      }
      const { qMod4: omitted, ...branch } = field;
      const coarse = splitG2Catalog(branch);
      const expression = coarse
        .characterFamily('involution', '2,2')
        .expression(coarse.classFamily('involution', '11,11'));
      expect(expression.terms).toHaveLength(2);
      expect(
        expression
          .polynomialValue(size)
          .toRationalPolynomial()
          .equals(q.mul(2 * s).add(1)),
      ).toBe(true);
    }
    if (field.characteristic !== 3) {
      // X_32, X_33, X_31 on k_{3,1}, with q retained in the coefficient.
      const s = residueSign(field.qMod3);
      const mixed = catalog.classFamily('order3', '21');
      for (const [label, want] of [
        ['3', q],
        ['21', q.add(s)],
        ['111', q.mul(s)],
      ] as const) {
        const e = catalog.characterFamily('order3', label).expression(mixed);
        expect(e.terms).toHaveLength(1);
        expect(e.terms[0].theta.denominator.equals(1)).toBe(true);
        expect(e.terms[0].coefficient.toRationalPolynomial().equals(want)).toBe(true);
      }
    }
  });
}

it('rejects incompatible branches and class inputs before specializing', () => {
  const a = splitG2Catalog({ characteristic: 0, qMod3: 1, qMod4: 1 });
  const b = splitG2Catalog({ characteristic: 0, qMod3: 1, qMod4: 3 });
  const row = a.characterFamily('involution', '2,2');
  expect(() => row.expression(b.classFamily('G2', '1'))).toThrow(/same/);
  expect(() => row.domain.coordinates(7)).toThrow(/branch/);
  expect(() => row.domain.coordinates(4)).toThrow(/branch/);
  expect(() => row.domain.coordinates(25)).not.toThrow();
  expect(() => b.classFamily('order3', '3')).toThrow();
});

// GenericCharacterTables.jl X_16. A uniform column determines the full entry
// even when this unipotent row itself has a nonprincipal component.
for (const [branch, field] of branches) {
  it('separates uniform columns from marked averages on G2.' + branch, () => {
    const catalog = splitG2Catalog(field);
    const row = catalog.characterFamily('G2', 'phi2,1');
    expect(row.uniform).toBe(false);
    const split = catalog.classFamily('long-split', '2');
    expect(row.expression(split).kind).toBe('irreducible');
    expect(row.expression(split).terms[0].coefficient.toRationalPolynomial().equals(1)).toBe(true);
    expect(row.uniformExpression(split).kind).toBe('uniform-projection');

    for (const c of catalog.classes) {
      if (c.semisimple) {
        expect(row.expression(c).kind).toBe('irreducible');
      }
    }
    if (field.characteristic !== 2) {
      const single = catalog.classFamily('involution', '11,2');
      const e = row.expression(single);
      expect(e.kind).toBe('irreducible');
      expect(new Fraction(q.add(1), 2).equals(e.terms[0].coefficient.toRationalPolynomial())).toBe(
        true,
      );
      for (const label of ['2,2(11)', '2,2(2)']) {
        const column = catalog.classFamily('involution', label);
        expect(column.rationalClassCount).toBe(2);
        const projection = row.expression(column);
        expect(projection.kind).toBe('uniform-projection');
        expect(
          new Fraction(1, 2).equals(projection.terms[0].coefficient.toRationalPolynomial()),
        ).toBe(true);
      }
    }
    if (field.characteristic !== 3) {
      const e = row.expression(catalog.classFamily('order3', '21'));
      expect(e.kind).toBe('irreducible');
      let factor = q.mul(2).add(1);
      if (field.qMod3 === 2) {
        factor = q.add(1).neg();
      }
      expect(new Fraction(factor, 3).equals(e.terms[0].coefficient.toRationalPolynomial())).toBe(
        true,
      );
      for (const label of ['3(1)', '3(E3)', '3(E3^2)']) {
        const column = catalog.classFamily('order3', label);
        expect(column.rationalClassCount).toBe(3);
        const projection = row.expression(column);
        expect(projection.kind).toBe('uniform-projection');
        const mean = new Fraction(residueSign(field.qMod3), 3);
        expect(mean.equals(projection.terms[0].coefficient.toRationalPolynomial())).toBe(true);
      }
    }
  });
}
