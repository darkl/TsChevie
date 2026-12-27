import { expect, it } from 'vitest';
import {
  CyclotomicHalfPolynomial as Value,
  CyclotomicNumber,
  LaurentPolynomial as Poly,
  q,
  RationalLaurentPolynomial as Fraction,
  splitF4OrdinaryCatalog,
  unipotentClasses,
  unipotentValues,
} from '../src/index.js';
import { addClassCounts } from '../src/unipotent/class-functions/catalogs/projective/ProjectiveTraceCounts.js';
import {
  valueProduct,
  rationalValue,
} from '../src/unipotent/green/factorization/GreenPolynomials.js';

const zero = new Fraction(0);
const one = Poly.of(1);
function sum(values: readonly (Fraction | Poly)[]) {
  return values.map(rationalValue).reduce(addClassCounts, zero);
}

// Lübeck, class numbers and degree multiplicities. Section 9.2 of
// Induction and rational marks in split F4 gives the independent coranks.
for (const qMod12 of [1, 2, 3, 4, 5, 7, 8, 9, 11] as const) {
  it(`balances Jordan families, both masses and the uniform corank at q ≡ ${qMod12} mod 12`, () => {
    const g = splitF4OrdinaryCatalog({ qMod12 });
    for (const set of [g.classes, g.characters]) {
      expect(new Set(set.map((x) => x.domain.id + ':' + x.label)).size).toBe(set.length);
    }
    let count = new Poly([31, 15, 7, 2, 1]),
      corank = new Poly([12, 3, 1]);
    if (qMod12 % 2 === 0) {
      count = new Poly([19, 10, 6, 2, 1]);
      corank = new Poly([9, 2, 1]);
    } else if (qMod12 % 3 === 0) {
      count = count.sub(1);
    }
    expect(sum(g.classes.map((c) => c.multiplicity))).toEqual(new Fraction(count));
    expect(sum(g.characters.map((r) => r.multiplicity))).toEqual(new Fraction(count));
    expect(sum(g.classes.map((c) => valueProduct([c.multiplicity, c.classSize])))).toEqual(
      new Fraction(g.semisimple.order),
    );
    expect(
      sum(g.characters.map((r) => valueProduct([r.multiplicity, r.degree, r.degree]))),
    ).toEqual(new Fraction(g.semisimple.order));
    const tori = sum(
      g.semisimple.series.map((s) => valueProduct([s.multiplicity, Poly.of(g.uniformRank(s.id))])),
    );
    expect(addClassCounts(tori, new Fraction(corank))).toEqual(new Fraction(count));
    for (const c of g.classes) {
      expect(valueProduct([c.classSize, c.centralizerOrder])).toEqual(
        new Fraction(g.semisimple.order),
      );
    }
  });
}

it('recovers every ordinary degree on the identity and every native unipotent value', () => {
  for (const qMod12 of [2, 3, 5] as const) {
    const g = splitF4OrdinaryCatalog({ qMod12 });
    const ambient = g.semisimple.classes.find((c) => c.type === 'F4')!;
    const full = g.semisimple.series.find((s) => s.type === 'F4')!;
    const identity = g.classFamily(ambient.id, '1');
    const values = unipotentValues(unipotentClasses(g.semisimple.group, g.characteristic), {
      exact: true,
    });
    for (const row of g.characters) {
      expect(
        row.uniformProjection(identity).terms[0].coefficient.toRationalPolynomial().toJSON(),
      ).toEqual(row.degree.toJSON());
    }
    for (const [i, label] of values.rowNames.entries()) {
      const row = g.characterFamily(full.id, label);
      for (const [j, name] of values.columnNames.entries()) {
        const x = row.expression(g.classFamily(ambient.id, name));
        expect(x.terms[0]?.coefficient ?? Value.of(Poly.of(0))).toEqual(values.scalar[i][j]);
      }
    }
  }
}, 30000);

it('retains the full two-parameter split Weyl sum and validates parameters even on a zero', () => {
  const g = splitF4OrdinaryCatalog({ qMod12: 1 });
  const row = g.characterFamily('T:1', '1');
  const c = g.classFamily('T:1', '1');
  const x = row.expression(c);
  expect(x.terms).toHaveLength(1152);
  const identity = row.domain.phase(c.domain);
  expect(x.terms.map((t) => t.theta.numerator)).toContainEqual(identity.numerator);
  for (const term of x.terms) {
    expect(term.theta.denominator).toEqual(q.sub(1));
    expect(term.coefficient).toEqual(Value.of(one));
  }
  const other = g.classes.find(
    (d) => d.domain.type === 'T' && d.domain.relations[0][0].equals(q.neg().sub(1)),
  )!;
  const empty = row.expression(other);
  expect(empty.terms).toHaveLength(0);
  expect(() => empty.specialize(13, [0, 0, 0, 0])).toThrow(RangeError);
});

for (const qMod12 of [1, 3, 5, 7] as const) {
  it(`transports the four-cycle along su ↦ s²u, keeping u fixed at q ≡ ${qMod12} mod 12`, () => {
    const g = splitF4OrdinaryCatalog({ qMod12 });
    const b = g.classes.filter((c) => c.domain.type === 'B4' && c.label.startsWith('531('));
    expect(b.map((c) => c.label)).toEqual([
      '531(1)',
      '531(z)',
      '531(lift(11,2))',
      '531(lift(2,11))',
      '531(lift(2,2))',
    ]);
    const chi = g.characters.find((r) => r.label === 'F4[I]')!;
    for (const [k, c] of b.entries()) {
      let sign = 1;
      if (k >= 3) {
        sign = -1;
      }
      expect(g.almostValue(35, c)).toEqual(Value.of(q.pow(4).mul(sign)));
      expect(g.almostValue(1, c)).toEqual(Value.of(q.pow(2).mul([1, 1, -1, -1, 1][k])));
      expect(g.almostValue(8, c)).toEqual(Value.of(q.pow(2).mul([1, 1, -1, 1, -1][k])));
      expect(g.almostValue(10, c)).toEqual(Value.of(q.pow(2)));
      // Theorem 5.3 on this support gives 4χ32 = A1 + A8 − A10 − A35.
      const principal = q.pow(2).mul([1, 1, -3, -1, -1][k]);
      expect(chi.expression(c).terms[0].coefficient.scale(4)).toEqual(
        Value.of(principal.sub(q.pow(4).mul(sign))),
      );
    }
    const ambient = g.semisimple.classes.find((c) => c.type === 'F4')!;
    const sources = g.classes.filter((c) => c.mark?.kind === 'four-cycle');
    expect(sources).toHaveLength(4);
    const eta = (-1) ** ((qMod12 - 1) / 2);
    for (const [j, c] of sources.entries()) {
      expect(c.mark).toMatchObject({
        kind: 'four-cycle',
        exponent: j,
        unipotentPart: ['1111', '4', '22', '4'][j],
        squareComponent: ['1', 'rotation', 'r²', 'rotation'][j],
      });
      // Geck's x14, x17, x15, x17 in native S4 component order.
      if (c.mark?.kind !== 'four-cycle') {
        throw new Error('Missing the rotation at an element of order four');
      }
      let label = 'F4(a3)';
      if (c.mark.unipotentPart !== '1111') {
        label += '_(' + c.mark.unipotentPart + ')';
      }
      const u = g.classFamily(ambient.id, label);
      expect(
        g.classes.filter((t) => t.domain === ambient && t.label.startsWith('F4(a3)')).indexOf(u),
      ).toBe([0, 4, 2, 4][j]);
      expect(g.almostValue(17, c)).toEqual(Value.of(Poly.of(eta)));
      const phase = Value.of(q.pow(2).mul(eta)).scale(CyclotomicNumber.rootOfUnity(4, j));
      expect(g.almostValue(32, c)).toEqual(phase);
      expect(g.almostValue(31, c)).toEqual(
        Value.of(q.pow(2).mul(eta)).scale(CyclotomicNumber.rootOfUnity(4, -j)),
      );
      expect(g.almostValue(32, sources[(j + 1) % 4])).toEqual(
        phase.scale(CyclotomicNumber.rootOfUnity(4)),
      );
      // The two equal-weight central lifts are separated by §9.1.
      const targetComponent = c.mark.squareComponent;
      const targets = b.filter(
        (d) =>
          d.mark?.kind === 'dihedral' &&
          (d.mark.centralClass === targetComponent ||
            (d.mark.rotation && targetComponent === 'rotation')),
      );
      expect(targets).toHaveLength(1);
      if (j % 2 === 0) {
        expect(targets[0].splitFlag).toBe(eta * (-1) ** (j / 2));
        const testRow = g.characters.find((r) => r.label === "phi1,12''")!;
        const a = testRow.expression(targets[0]).terms[0].coefficient;
        const b = testRow.expression(u).terms[0].coefficient;
        for (const size of [qMod12, qMod12 + 4]) {
          expect(a.add(b.scale(-1)).evaluate(size).a.toBigInt() % 2n).toBe(0n);
        }
      }
      for (const t of targets) {
        expect(t.centralizerOrder).toEqual(q.pow(8).mul([8, 4, 8, 4][j]));
        expect(g.almostValue(35, t)).toEqual(Value.of(q.pow(4)));
      }
    }
  });
}
