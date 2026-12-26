import { expect, it } from 'vitest';
import {
  spinCharacterCatalog,
  spinClassCatalog,
  RationalLaurentPolynomial as Polynomial,
  LaurentPolynomial,
  q,
  type HalfSpinCharacterRow,
  type HalfSpinRowFamily,
} from '../src/index.js';
import { evenJordanTotals } from './fixtures/verify-even-orthogonal-jordan.ts';

function add(x: Polynomial, y: Polynomial): Polynomial {
  return new Polynomial(
    x.numerator.mul(y.denominator).add(y.numerator.mul(x.denominator)),
    x.denominator * y.denominator,
  );
}

function totals(families: Iterable<HalfSpinRowFamily>) {
  let count = new Polynomial(0);
  let mass = new Polynomial(0);
  let induced = new Polynomial(0);
  for (const f of families) {
    const { degree: d, multiplicity: m } = f;
    count = add(count, m);
    mass = add(
      mass,
      new Polynomial(m.numerator.mul(d.numerator.pow(2)), m.denominator * d.denominator ** 2n),
    );
    if (f.label.kind === 'induced') {
      induced = add(induced, m);
    }
  }
  return { count, mass, induced };
}

// The full rational groups are triality images of split SO8. Fulman–Guralnick,
// Theorem 3.16, supplies the coefficients independently of the diagonal action.
for (const residue of [1, 3, 5, 7] as const) {
  it('counts individual Clifford rows and their exact degree mass at q ≡ ' + residue, () => {
    const quotient = Number(residue > 4) as 0 | 1;
    const rows = spinCharacterCatalog(8, residue);
    const classes = spinClassCatalog(8, residue);
    const result = totals(rows.halfSpinFamilies(quotient));
    expect(result.count.equals(new LaurentPolynomial(evenJordanTotals[3][0]))).toBe(true);
    expect(result.mass).toEqual(classes.order());
    expect(result.induced).toEqual(classes.halfSpinCounts(quotient).exchangedPairs);
  });
}

function isTrivialOnImage(row: HalfSpinCharacterRow): boolean {
  return row.family.degree.equals(1);
}

it('pairs the two extensions of the trivial row orthogonally over both cosets for each lattice', () => {
  const columns = spinClassCatalog(8, 3);
  const catalog = spinCharacterCatalog(8, 3);
  for (const quotient of [0, 1] as const) {
    const rows = [...catalog.halfSpinRows(3, quotient)];
    const classes = [...columns.halfSpinClasses(3, quotient)];
    expect(rows.length).toBe(classes.length);
    expect(rows).toHaveLength(250);
    expect(classes.filter((c) => c.volume === 0)).toHaveLength(148);
    expect(classes.filter((c) => c.volume === 1)).toHaveLength(102);
    // CTblLib D4(3) and the two triality images of SO8+(3).
    expect(rows.filter((r) => r.family.label.kind === 'induced')).toHaveLength(46);
    expect(rows.filter((r) => r.family.label.kind === 'extension')).toHaveLength(204);
    for (const [sign, extensions, inductions] of [
      [1, 116, 28],
      [-1, 88, 18],
    ] as const) {
      const sector = rows.filter((r) => r.family.coveringSign === sign);
      expect(sector.filter((r) => r.family.label.kind === 'extension')).toHaveLength(extensions);
      expect(sector.filter((r) => r.family.label.kind === 'induced')).toHaveLength(inductions);
      expect(sector.reduce((sum, r) => sum + r.degree ** 2n, 0n)).toBe(9904359628800n);
    }
    expect(rows.reduce((sum, r) => sum + r.degree ** 2n, 0n)).toBe(19808719257600n);
    const [a, b] = rows.filter(isTrivialOnImage);
    expect(rows.filter(isTrivialOnImage)).toHaveLength(2);
    const induced = rows.find((r) => r.family.label.kind === 'induced')!;
    let dot = 0n;
    for (const c of classes) {
      const first = a.value(c);
      const second = b.value(c);
      expect(first.toCanonical(1)).toEqual([[0, ['1']]]);
      expect(second.toCanonical(1)).toEqual([[0, [String((-1) ** c.volume)]]]);
      dot += c.classSize * first.evaluate(3).toBigInt() * second.evaluate(3).toBigInt();
      if (c.volume === 1) {
        expect(induced.value(c).isZero).toBe(true);
      }
    }
    expect(dot).toBe(0n);
    const other = columns.halfSpinClasses(3, (1 - quotient) as 0 | 1).next().value!;
    expect(() => a.value(other)).toThrow(/quotient/);
    const unresolved = rows.filter((r) => r.family.label.kind === 'induced' && !r.partner);
    expect(unresolved.length).toBeGreaterThan(0);
    const marked = [...catalog.halfSpinRows(3, quotient, () => 1)];
    expect(marked.filter((r) => r.family.label.kind === 'induced' && !r.partner)).toHaveLength(0);
  }
}, 45000);

it('takes one vector congruence pool and keeps both orientations of a faithful ordinary return', () => {
  const catalog = spinCharacterCatalog(8, 1);
  const families = [...catalog.halfSpinFamilies(0)];
  const vector = families.find(
    (f) =>
      f.coordinates.length === 1 &&
      f.coordinates[0].degree === 4 &&
      f.coordinates[0].sign === 1 &&
      !f.coordinates[0].exchanged &&
      f.sources[0].source.kind === 'vector',
  )!;
  expect(vector.coordinates[0].quadratic).toBe(1);
  const sizes = new Set<bigint>();
  const y = families.find(
    (f) =>
      f.sources.length === 2 &&
      f.coordinates.length === 1 &&
      f.coordinates[0].degree === 4 &&
      f.coordinates[0].sign === 1 &&
      !f.coordinates[0].exchanged,
  )!;
  for (const k of [1, 2]) {
    const { parameter } = y.specialize(9, [k]).image;
    if (parameter.kind !== 'faithful') {
      throw new Error('Expected a faithful GSpin spectrum');
    }
    sizes.add(BigInt(parameter.orientation!));
  }
  expect(sizes).toEqual(new Set([1n, -1n]));
});

// Same Frobenius and column as the independent split D4 fork calculation.
// On the image the two extensions coincide. At the regular A3 column
// over phase 1/4 they read (−2,1) and their negatives.
it('uses the actual quotient point and both extensions of each matching fork', () => {
  for (const quotient of [0, 1] as const) {
    const rows = [...spinCharacterCatalog(8, 3).halfSpinRows(3, quotient)].filter((r) => {
      const p = r.image.parameter;
      return (
        p.kind === 'paired' &&
        p.multiplier.equals(0) &&
        p.symbol[0].join() === '1' &&
        p.symbol[1].join() === '1' &&
        r.family.label.kind === 'extension'
      );
    });
    expect(rows).toHaveLength(4);
    const c = [...spinClassCatalog(8, 3).halfSpinClasses(3, quotient, 1)].find(
      (x) =>
        x.volume === 1 &&
        x.family.orderFourPartition.join() === '4' &&
        x.point.spinor === 1 &&
        x.point.lift === 1,
    )!;
    const values = rows.map((r) =>
      r
        .value(c, { nonlifting: { transport: 1 } })
        .evaluate(3)
        .toBigInt(),
    );
    expect(values).toEqual([-2n, 2n, 1n, -1n]);
    for (const r of rows) {
      expect(r.degree).toBe(40950n);
    }
  }
}, 20000);

// Julia Green combination from half-spin-core.test.ts at the staircase
// reference. In the catalog the volume condition forces the odd frame.
it('preserves the signed D6 staircase on the [5,1] linear return', () => {
  const columns = spinClassCatalog(12, 3);
  const rows = spinCharacterCatalog(12, 3);
  const cols = [];
  for (const f of columns.halfSpinFamilies(0, 1)) {
    if (f.volume === 1 && f.orderFourPartition.join() === '5,1' && f.marks.spinor === 1) {
      cols.push(f.specialize(3));
    }
    if (cols.length === 2) {
      break;
    }
  }
  expect(cols.map((c) => c.point.lift)).toEqual([1, -1]);
  const values = [];
  for (const family of rows.halfSpinFamilies(0, -1)) {
    const { source } = family.sources[0];
    if (
      source.kind !== 'paired' ||
      source.label.coveringSign !== -1 ||
      source.label.exceptional?.join() !== '3,2,1' ||
      family.label.kind !== 'extension'
    ) {
      continue;
    }
    const row = family.specialize(3);
    // Move the reversed plane to the end. The negative lift then has
    // y=(1/4,...,1/4,3/4), or (1/2,0,...,0) in the pinned Y basis.
    const v = row.value(cols[1]);
    expect(row.value(cols[0])).toEqual(v.scale(-1));
    expect(v.toCanonical(1)).toEqual([[2, [String(-family.label.sign)]]]);
    values.push(v);
    if (values.length === 4) {
      break;
    }
  }
  expect(values).toHaveLength(4);
}, 45000);

// Steinberg has absolute value |C(s)|_p and vanishes on every
// non-semisimple column, so the class equation also checks its norm.
it('recovers the Steinberg norm and the two coset signs using the rational centralizers', () => {
  const rows = spinCharacterCatalog(8, 3);
  const columns = spinClassCatalog(8, 3);
  for (const kernel of [0, 1] as const) {
    const [a, b] = [...rows.halfSpinRows(3, kernel)].filter((r) =>
      r.family.degree.equals(q.pow(12)),
    );
    let norm = 0n;
    let inner = 0n;
    const seen = new Set<number>();
    for (const c of columns.halfSpinClasses(3, kernel)) {
      let sizes: readonly (readonly number[])[];
      if (c.volume === 1) {
        sizes = [c.point.fixed?.partition ?? [], ...c.point.free.map((f) => f.partition)];
      } else {
        sizes = c.point.primary.map((f) => f.partition);
      }
      const semisimple = sizes.every((p) => p.length === 0 || p[0] === 1);
      if (!semisimple && seen.has(c.volume)) {
        continue;
      }
      const x = a.value(c);
      if (!semisimple) {
        expect(x.isZero).toBe(true);
        seen.add(c.volume);
        continue;
      }
      const y = b.value(c);
      expect(y).toEqual(x.scale((-1) ** c.volume));
      let exp = 0;
      for (let z = c.centralizerOrder; z % 3n === 0n; z /= 3n) {
        exp++;
      }
      const v = x.evaluate(3).toBigInt();
      const sign = Number(v > 0n) * 2 - 1;
      expect(x.toCanonical(1)).toEqual([[2 * exp, [String(sign)]]]);
      norm += v * v * c.classSize;
      inner += v * y.evaluate(3).toBigInt() * c.classSize;
    }
    expect(norm).toBe(columns.order().evaluate(3).toBigInt());
    expect(inner).toBe(0n);
    expect(seen.size).toBe(2);
  }
}, 45000);
