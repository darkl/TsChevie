import { it, expect } from 'vitest';
import {
  spinCharacterCatalog,
  spinClassCatalog,
  type HalfSpinNonliftingClass,
  type HalfSpinImageClass,
  CyclotomicNumber,
  Rational,
  q,
  CyclotomicHalfPolynomial as Poly,
} from '../src/index.js';

it('induces each unequal pair from its marked diagonal matching', () => {
  const rows = [...spinCharacterCatalog(8, 3).halfSpinRows(3, 0)].filter((r) => {
    const p = r.image.parameter;
    return (
      r.image.degree === 1456n &&
      p.kind === 'paired' &&
      p.symbol[0].join() === '2' &&
      p.symbol[1].join() === '0'
    );
  });
  expect(rows).toHaveLength(2);
  const c = [...spinClassCatalog(8, 3).halfSpinClasses(3, 0, 0)].find(
    (x): x is HalfSpinImageClass => {
      if (x.volume !== 0 || x.point.lift !== 1 || x.point.spinor !== 1) {
        return false;
      }
      const [b] = x.point.primary;
      return (
        'eigenvalue' in b &&
        b.eigenvalue === 1 &&
        b.partition.join() === '7,1' &&
        b.signs.join() === '1,1'
      );
    },
  )!;
  expect(c).toBeDefined();
  expect(() => rows[0].value(c)).toThrow(/diagonal cocycle/);
  const common = Poly.of(q.add(1)).scale(new Rational(1, 2));
  for (const diagonalCocycle of [0, 1] as const) {
    const values = rows.map((r) => r.value(c, { diagonalCocycle }));
    expect(values).toEqual([common.add(Poly.of(q.neg())), common]);
  }
}, 20000);

// Independent regular 4-cycle calculation at q=3. In matched end
// frames the normalized dual point is (61,63,69,7)/80. Its torus
// character is (−1,3,3,5)/2. The target is (1,67,9,43)/80 in the
// contragredient order. Pair with its four rotations and their
// negatives, then apply the split-rank sign ε_G ε_T=−1.
it('pairs the actual weight and coweight lattices in both ends of a regular torus', () => {
  const rows = spinCharacterCatalog(8, 3);
  const classes = spinClassCatalog(8, 3);
  const expected = [61, 47, 69, 23].reduce((sum, e) => {
    const z = CyclotomicNumber.rootOfUnity(80, e);
    return sum.sub(z).sub(z.conjugate());
  }, CyclotomicNumber.of(0));
  for (const quotient of [0, 1] as const) {
    const characters = [...rows.halfSpinRows(3, quotient)].filter(
      (r) =>
        r.image.parameter.kind === 'faithful' &&
        r.family.coordinates[0]?.degree === 4 &&
        r.residues[0] === 1n,
    );
    const columns = [...classes.halfSpinClasses(3, quotient, 1)].filter(
      (c): c is HalfSpinNonliftingClass =>
        c.volume === 1 &&
        c.point.free[0]?.degree === 4 &&
        c.point.free[0].phase.equals(new Rational(1, 80)),
    );
    expect(characters).toHaveLength(2);
    expect(columns).toHaveLength(2);
    for (const row of characters) {
      if (row.family.label.kind !== 'extension') {
        throw new Error('A regular stable row extends twice');
      }
      for (const c of columns) {
        const value = row.value(c);
        expect(value).toEqual(new Poly([expected.mul(row.family.label.sign * c.point.lift)]));
      }
    }
  }
}, 30000);

// In GU6 the surviving torus has shape (4,2). The two matching
// orientations give −2 times the prime-to-p order quotient. The
// opposite end misses the torus. Keep q formal after the phase test.
it('checks a faithful connected fork with an unequal decoration', () => {
  const columns = spinClassCatalog(12, 1);
  for (const f of spinCharacterCatalog(12, 1).halfSpinFamilies(0, -1)) {
    const source = f.sources[0].source;
    if (
      f.label.kind !== 'extension' ||
      source.kind !== 'faithful' ||
      source.rows[0].symbol[0].join() !== '1' ||
      f.coordinates.length !== 1 ||
      f.coordinates[0].degree !== 2 ||
      f.coordinates[0].sign !== 1 ||
      f.coordinates[0].exchanged
    ) {
      continue;
    }
    let col: HalfSpinNonliftingClass | undefined;
    for (const c of columns.halfSpinFamilies(0, 1)) {
      if (c.volume === 1 && c.orderFourPartition.join() === '1,1,1,1,1,1') {
        col = c.specialize(9);
        break;
      }
    }
    if (!col) {
      throw new Error('no col');
    }
    let primeToP = q.pow(0);
    for (let i = 1; i <= 6; i++) {
      primeToP = primeToP.mul(q.pow(i).sub((-1) ** i));
    }
    const torus = q.pow(4).sub(1).mul(q.pow(2).sub(1));
    expect(f.specialize(9, [2]).value(col)).toEqual(Poly.of(primeToP.divExact(torus)).scale(-2));
    expect(f.specialize(9, [3]).value(col).isZero).toBe(true);
    const formula = f.nonliftingFormula(col.family);
    if (formula.kind !== 'torus') {
      throw new Error('Expected a quotient torus');
    }
    const expr = formula.expression();
    expect(expr.polynomialValue(9, [2])).toEqual(Poly.of(primeToP.divExact(torus)).scale(-2));
    expect(expr.polynomialValue(9, [3]).isZero).toBe(true);
    return;
  }
  throw new Error('no fork');
}, 45000);

it('evaluates every central image entry without a flag comparison or a diagonal pullback', () => {
  const rows = spinCharacterCatalog(8, 3);
  const classes = spinClassCatalog(8, 3);
  const columns = [...classes.halfSpinClasses(3, 1, 0)].filter(
    (c): c is HalfSpinImageClass => c.volume === 0 && c.classSize === 1n,
  );
  expect(columns).toHaveLength(2);
  for (const row of rows.halfSpinRows(3, 1)) {
    for (const c of columns) {
      let scale = 1;
      if (c.point.lift === -1) {
        scale = row.image.family.coveringSign;
      }
      expect(row.value(c)).toEqual(Poly.of(row.family.degree).scale(scale));
    }
  }
}, 15000);

// A regular degree-six linear torus is its own connected centralizer.
// In negative Frobenius the six-cycle has the same starts on both
// sides of duality. Its two covering classes match the two extensions.
it('agrees on both counts and the degree-square contribution of a regular rank-six torus', () => {
  const rows = spinCharacterCatalog(12, 3);
  const classes = spinClassCatalog(12, 3);
  for (const kernel of [0, 1] as const) {
    const columns = [];
    for (const c of classes.halfSpinFamilies(kernel, 1)) {
      if (
        c.volume === 1 &&
        c.coordinates.length === 1 &&
        c.coordinates[0].degree === 6 &&
        c.coordinates[0].sign === 1
      ) {
        columns.push(c);
      }
      if (columns.length === 2) {
        break;
      }
    }
    expect(columns.map((c) => c.marks.lift)).toEqual([1, -1]);
    const degree = classes.order().numerator.divExact(q.pow(30).mul(q.pow(6).sub(1)));
    const signs = [];
    for (const row of rows.halfSpinFamilies(kernel, -1)) {
      const [f] = row.coordinates;
      if (!f || f.degree !== 6 || f.sign !== 1 || row.label.kind !== 'extension') {
        continue;
      }
      const c = columns[signs.length];
      expect(c.centralizerOrder.equals(q.pow(6).sub(1))).toBe(true);
      expect(row.multiplicity).toEqual(c.multiplicity);
      expect(row.degree.equals(degree)).toBe(true);
      signs.push(row.label.sign);
      if (signs.length === 2) {
        break;
      }
    }
    expect(signs).toEqual([1, -1]);
  }
}, 45000);

// The two D3 factors share a lattice. The tori inducing the staircase
// have vanishing ordinary sum on the regular transfer. The order-eight
// multiplicity test gives the signed difference 2 i q³.
it('compares the transported q² regular reference', () => {
  const classes = spinClassCatalog(12, 3);
  for (const c of classes.halfSpinFamilies(0, 1)) {
    if (c.volume !== 1 || c.fixed?.partition.join() !== '5,1' || c.fixed.signs[0] !== 1) {
      continue;
    }
    const values = [];
    for (const f of spinCharacterCatalog(12, 3).halfSpinFamilies(0, -1)) {
      const { source } = f.sources[0];
      if (
        source.kind !== 'paired' ||
        source.label.exceptional?.join() !== '3,2,1' ||
        f.label.kind !== 'extension'
      ) {
        continue;
      }
      const formula = f.nonliftingFormula(c);
      if (formula.kind !== 'torus') {
        throw new Error('The staircase needs the actual quotient torus');
      }
      const v = formula.polynomialValue(3);
      const expr = formula.expression();
      const test = expr.branches[0].terms.find((t) => t.calibration)?.calibration;
      expect(test?.core).toBe(3);
      expect(test?.centralizerDimension).toBe(3);
      // Projection of the two obstruction sums gives 4q²+10q+15∓3.
      expect(
        test?.rotationTrace.equals(
          q
            .pow(2)
            .mul(4)
            .add(q.mul(10))
            .add(15 - 3 * formula.dualLift),
        ),
      ).toBe(true);
      // The stored D6 Green combination at 5511 gives q⁴, the
      // other rotation at q=3 contributes −dualLift·q.
      expect(test?.rotationTrace.evaluate(3).toBigInt()).toBe(81n - 3n * BigInt(formula.dualLift));
      expect(expr.polynomialValue(3)).toEqual(v);
      values.push(v.toCanonical(4));
      if (values.length === 4) {
        break;
      }
    }
    expect(values).toEqual([1, -1, -1, 1].map((sign) => [[6, ['0', String(sign)]]]));
    return;
  }
  throw new Error('Missing transferred regular class');
}, 15000);

// Restrict two stable characters to the outer coset. Clifford
// orthogonality gives |I| on the diagonal and zero off the diagonal.
// This checks the character pairings on the actual quotient lattices.
it('has the exact nonlifting Gram matrix for two faithful cyclic spectra', () => {
  for (const quotient of [0, 1] as const) {
    const rows = [...spinCharacterCatalog(8, 3).halfSpinRows(3, quotient)]
      .filter(
        (r) =>
          r.image.parameter.kind === 'faithful' &&
          r.family.label.kind === 'extension' &&
          r.family.label.sign === 1 &&
          r.family.coordinates[0]?.degree === 4,
      )
      .slice(0, 2);
    expect(rows).toHaveLength(2);
    const classes = spinClassCatalog(8, 3);
    let aa = CyclotomicNumber.of(0);
    let ab = CyclotomicNumber.of(0);
    let bb = CyclotomicNumber.of(0);
    for (const c of classes.halfSpinClasses(3, quotient, 1)) {
      const [a, b] = rows.map((row) => {
        const polynomial = row.value(c);
        if (c.volume !== 1) {
          throw new Error('Expected negative Frobenius');
        }
        const formula = row.family.nonliftingFormula(c.family);
        if (formula.kind !== 'torus') {
          throw new Error('Expected a quotient torus');
        }
        expect(formula.expression().polynomialValue(3, row.residues, c.residues)).toEqual(
          polynomial,
        );
        const value = polynomial.evaluate(3);
        expect(value.b.isZero).toBe(true);
        return value.a;
      });
      aa = aa.add(a.mul(a.conjugate()).mul(c.classSize));
      ab = ab.add(a.mul(b.conjugate()).mul(c.classSize));
      bb = bb.add(b.mul(b.conjugate()).mul(c.classSize));
    }
    const order = classes.order({ quotient }).evaluate(3).toBigInt();
    expect(aa.toBigInt()).toBe(order);
    expect(bb.toBigInt()).toBe(order);
    expect(ab.isZero).toBe(true);
  }
}, 45000);
