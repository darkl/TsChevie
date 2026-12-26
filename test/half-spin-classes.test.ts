import { expect, it } from 'vitest';
import {
  halfSpinCharacter,
  evenOrthogonalClassTypes,
  rootdatum,
  LaurentPolynomial,
  q,
  Rational,
  RationalLaurentPolynomial as Polynomial,
  spinClassCatalog,
  type HalfSpinClassFamily,
  type HalfSpinNonliftingClass,
} from '../src/index.js';
import { evenJordanTotals } from './fixtures/verify-even-orthogonal-jordan.ts';

function product(a: Polynomial, b: Polynomial): Polynomial {
  return new Polynomial(a.numerator.mul(b.numerator), a.denominator * b.denominator);
}

function sum(a: Polynomial, b: Polynomial): Polynomial {
  return new Polynomial(
    a.numerator.mul(b.denominator).add(b.numerator.mul(a.denominator)),
    a.denominator * b.denominator,
  );
}

// Work directly in the D_n coroot lattice, independent of the affine
// formula for the end. P swaps the fixed copies and advances free cycles.
// The given logarithm must satisfy qPy−y−h ∈ ρ e₁ + D_n.
function checkLift(column: HalfSpinNonliftingClass) {
  const { point, logarithm, fieldSize, orientation, family } = column;
  const y = [...logarithm];
  if (orientation === 'odd') {
    y[0] = y[0].neg();
  }
  const image: Rational[] = [];
  if (point.fixed) {
    const planes = point.fixed.partition.reduce((a, b) => a + b, 0) / 2;
    image.push(...y.slice(planes, 2 * planes), ...y.slice(0, planes));
    if (point.fixed.signs.reduce<number>((a, b) => a * b, 1) === -1) {
      image[0] = image[0].neg();
    }
  }
  for (const { partition, degree, sign } of point.free) {
    const width = partition.reduce((a, b) => a + b, 0);
    const offset = image.length;
    const last = offset + (degree - 1) * width;
    image.push(...y.slice(last, last + width).map((x) => x.mul(sign)), ...y.slice(offset, last));
  }
  if (orientation === 'odd') {
    image[0] = image[0].neg();
  }
  const half = new Rational(1, 2);
  const difference = image.map((x, i) => x.mul(fieldSize).sub(logarithm[i]).sub(half).toBigInt());
  const parity = difference.reduce((a, b) => a + b, 0n) & 1n;
  expect(parity).toBe(BigInt(family.volumeIndex));
}

function totals(families: Iterable<HalfSpinClassFamily>, order: Polynomial) {
  let mass = new Polynomial(0);
  let count = new Polynomial(0);
  let exchanged = new Polynomial(0);
  for (const family of families) {
    const { multiplicity, classSize, centralizerOrder } = family;
    if (!product(classSize, centralizerOrder).equals(order)) {
      throw new Error('Wrong centralizer index');
    }
    mass = sum(mass, product(multiplicity, classSize));
    count = sum(count, multiplicity);
    if (family.volume === 0 && family.diagonal !== 'stable') {
      exchanged = sum(exchanged, multiplicity);
    }
  }
  return { mass, count, exchanged };
}

// Triality identifies both full groups with SO8+. The stored coefficient
// polynomial comes from the Fulman–Guralnick generating function. The
// split between cosets is checked independently on diagonal row orbits.
for (const r of [1, 3, 5, 7] as const) {
  it('recovers both D4 class equations for q ≡ ' + r + ' modulo eight', () => {
    const catalog = spinClassCatalog(8, r);
    const quotient = Number(r > 4) as 0 | 1;
    const counts = catalog.halfSpinCounts(quotient);
    const image = totals(catalog.halfSpinFamilies(quotient, 0), catalog.order());
    const outer = totals(catalog.halfSpinFamilies(quotient, 1), catalog.order());
    expect(image.mass).toEqual(catalog.order({ quotient }));
    expect(outer.mass).toEqual(image.mass);
    expect(image.exchanged).toEqual(counts.exchangedPairs);
    expect(image.count).toEqual(counts.fusedImage);
    expect(outer.count).toEqual(counts.nonlifting);
    expect(
      sum(image.count, outer.count).equals(new LaurentPolynomial(evenJordanTotals[3][0])),
    ).toBe(true);
  });
}

it('enumerates 250 full rational classes over F3 for either kernel with independent Levi marks', () => {
  const catalog = spinClassCatalog(8, 3);
  for (const quotient of [0, 1] as const) {
    const classes = [...catalog.halfSpinClasses(3, quotient)];
    expect(classes).toHaveLength(250);
    expect(classes.filter((c) => c.volume === 1)).toHaveLength(102);
    const sizes = [0n, 0n];
    const multiplicities = new Map<HalfSpinClassFamily, bigint>();
    for (const c of classes) {
      if (c.volume === 1) {
        checkLift(c);
      }
      sizes[c.volume] += c.classSize;
      expect(c.classSize * c.centralizerOrder).toBe(19808719257600n);
      multiplicities.set(c.family, (multiplicities.get(c.family) ?? 0n) + 1n);
      const free = { degree: 1, sign: 1, dimension: 2 } as const;
      expect(c.obstruction([{ ...free, determinant: new Rational(0) }])).toEqual({
        volume: c.volume,
        kernel: c.volume,
      });
      expect(c.obstruction([{ ...free, determinant: new Rational(1, 2) }])).toEqual({
        volume: c.volume,
        kernel: 1 - c.volume,
      });
      expect(c.family.specialize(3, c.residues).point).toEqual(c.point);
    }
    for (const [family, count] of multiplicities) {
      expect(family.multiplicity.evaluate(3).toBigInt()).toBe(count);
    }
    expect(sizes).toEqual([9904359628800n, 9904359628800n]);
  }
});

// Proposition 3 of the spinor-kernel note. A transferred reflection
// has sign minus the quadratic character over the quadratic extension.
it('orders the two distinct transfer fibres at rank six and keeps both volume kernels', () => {
  const catalog = spinClassCatalog(12, 1);
  for (const quotient of [0, 1] as const) {
    const records: (readonly [readonly number[], number, number])[] = [];
    for (const f of catalog.halfSpinFamilies(quotient, 1)) {
      if (f.volume !== 1 || f.fixed?.partition.join() !== '5,1') {
        continue;
      }
      const c = f.specialize(9);
      expect(f.volumeIndex).toBe(1 - quotient);
      expect(f.centralizerOrder.equals(q.pow(6).mul(8))).toBe(true);
      expect(c.point.free).toEqual([]);
      expect(c.logarithm).toHaveLength(6);
      checkLift(c);
      records.push([f.fixed.signs, c.point.spinor, c.point.lift]);
    }
    expect(records).toEqual([
      [[1, 1], 1, 1],
      [[1, 1], 1, -1],
      [[-1, -1], 1, 1],
      [[-1, -1], -1, 1],
    ]);
  }
});

it('uses negative Frobenius for primitive starts and tests the actual quotient logarithm', () => {
  const catalog = spinClassCatalog(8, 3);
  const orientations: string[] = [];
  for (const quotient of [0, 1] as const) {
    const f = [...catalog.halfSpinFamilies(quotient, 1)].find((f) => {
      if (f.volume !== 1 || f.coordinates.length !== 1 || f.fixed?.partition.join() !== '1,1') {
        return false;
      }
      const [slot] = f.coordinates;
      return (
        slot.degree === 1 &&
        slot.sign === -1 &&
        !slot.exchanged &&
        slot.first.join() === '1' &&
        slot.second.length === 0
      );
    });
    if (!f || f.volume !== 1) {
      throw new Error('Missing mixed nonlifting family');
    }
    expect(f.multiplicity).toEqual(new Polynomial(q.add(1), 4));
    expect(f.orientation.weights).toEqual([1]);
    const c = f.specialize(3, [0]);
    expect(c.point.fixed?.signs).toEqual([-1]);
    expect(c.point.free.map((p) => [p.degree, p.sign, p.phase])).toEqual([
      [1, 1, new Rational(1, 4)],
      [1, -1, new Rational(1, 8)],
    ]);
    orientations.push(c.orientation);
    const other = f.specialize(11, [1]);
    checkLift(other);
    expect(other.orientation).not.toBe(c.orientation);
    expect(() => f.specialize(3, [1])).toThrow(/canonical/);
    expect(() => f.specialize(5, [0])).toThrow(/residue/);
  }
  expect(new Set(orientations).size).toBe(2);
  expect(() => [...spinClassCatalog(8, 3, 'nonsplit').halfSpinFamilies(0, 1)]).toThrow(
    /half-spin/i,
  );
  expect(() => [...spinClassCatalog(10, 3).halfSpinClasses(3, 0)]).toThrow(/half-spin/i);
});

// The D4 triality isomorphism preserves the order of every centralizer.
// This comparison uses no matching between the two sets of class labels.
it('matches the full SO8+ distribution of symbolic centralizers with multiplicity', () => {
  const so = evenOrthogonalClassTypes(rootdatum('so', 8), { scope: 'all' });
  const expected = new Map<string, Polynomial>();
  const actual = new Map<string, Polynomial>();
  function add(map: Map<string, Polynomial>, key: string, count: Polynomial) {
    const total = sum(map.get(key) ?? new Polynomial(0), count);
    map.set(key, total);
  }
  for (const info of so.classTypes) {
    add(expected, info.centralizerOrderPolynomial.toString(), info.classMultiplicity);
  }
  for (const f of spinClassCatalog(8, 5).halfSpinFamilies(1)) {
    expect(f.centralizerOrder.denominator).toBe(1n);
    add(actual, f.centralizerOrder.numerator.toString(), f.multiplicity);
  }
  expect(actual).toEqual(expected);
});

it('distinguishes the stable end, a spinor pair and opposite primitive forms on the image', () => {
  for (const quotient of [0, 1] as const) {
    const even: string[] = [];
    const odd: string[] = [];
    const swapped: string[] = [];
    for (const family of spinClassCatalog(8, 3).halfSpinFamilies(quotient, 0)) {
      if (family.volume !== 0) {
        throw new Error('Expected the image');
      }
      const { primary, orientation } = family.image.projection;
      if (primary.length !== 2 || !primary.every((p) => 'eigenvalue' in p)) {
        continue;
      }
      if (primary.every((p) => p.partition.join() === '2,2')) {
        if (orientation === 'even') {
          even.push(family.diagonal);
        } else {
          odd.push(family.diagonal);
        }
      }
      if (
        primary.every((p) => p.partition.join() === '3,1') &&
        primary[0].signs.join() === '1,1' &&
        primary[1].signs.join() === '-1,-1'
      ) {
        swapped.push(family.diagonal);
      }
    }
    const ends = [even, odd];
    expect(ends[quotient]).toEqual(Array<string>(4).fill('stable'));
    expect(ends[1 - quotient]).toEqual(['spinor']);
    expect(swapped).toEqual(['stable', 'stable']);
  }
});

it('pairs lifts on a matched negative return', () => {
  const families = spinClassCatalog(8, 5).halfSpinFamilies(0, 1);
  for (const f of families) {
    if (f.volume !== 1 || f.orderFourPartition.join() !== '2' || f.coordinates.length !== 1) {
      continue;
    }
    const [slot] = f.coordinates;
    if (
      slot.degree === 1 &&
      slot.sign === 1 &&
      !slot.exchanged &&
      slot.first.join() === '1' &&
      slot.second.join() === '1'
    ) {
      expect(f.negation).toBe('paired');
      expect(f.stabilizer).toHaveLength(4);
      expect(f.centralizerOrder.equals(q.mul(q.add(1)).mul(q.sub(1).pow(2)))).toBe(true);
      const c = f.specialize(5, [0]);
      expect(c.point.free.map((b) => b.phase)).toEqual([
        new Rational(1, 4),
        new Rational(1, 8),
        new Rational(5, 8),
      ]);
      return;
    }
  }
  throw new Error('Missing matched negative return');
});

it('keeps all four marks on a single even chain at high rank', () => {
  const rank = 14;
  for (const r of [5, 7] as const) {
    const catalog = spinClassCatalog(2 * rank, r);
    const expected = q
      .pow(rank - 1)
      .mul(q.add((-1) ** ((r - 1) / 2)))
      .mul(4);
    const marks: number[][] = [];
    for (const f of catalog.halfSpinFamilies(1, 1)) {
      if (f.volume !== 1) {
        throw new Error('Expected the nonlifting coset');
      }
      if (f.orderFourPartition[0] !== rank) {
        continue;
      }
      expect(f.orderFourPartition).toEqual([rank]);
      expect(f.negation).toBe('fixed');
      expect(f.volumeIndex).toBe(0);
      expect(f.centralizerOrder.equals(expected)).toBe(true);
      const c = f.specialize(r);
      checkLift(c);
      const point = c.point;
      marks.push([point.spinor, point.lift]);
      if (marks.length === 4) {
        break;
      }
    }
    expect(marks).toEqual([
      [1, 1],
      [1, -1],
      [-1, 1],
      [-1, -1],
    ]);
  }
});

// The order-eight test and the D6 Julia column in half-spin-core.test.ts
// fix the reference on the transferred regular pair for the first lattice.
it('uses the catalog points in the ordered nonlifting evaluator', () => {
  const half = new Rational(1, 2);
  const row = halfSpinCharacter(3, {
    dimension: 12,
    multiplier: half,
    end: 1,
    dualLift: 1,
    exceptional: { phase: half, partition: [3, 2, 1] },
    blocks: [],
  });
  if (row.kind !== 'staircase') {
    throw new Error('Expected the staircase pair');
  }
  const traces = [];
  for (const f of spinClassCatalog(12, 3).halfSpinFamilies(0, 1)) {
    if (f.volume === 1 && f.fixed?.partition.join() === '5,1' && f.fixed.signs[0] === 1) {
      traces.push(row.nonlifting(f.specialize(3).point).difference.toCanonical(4));
    }
  }
  expect(traces).toEqual([[[6, ['0', '2']]], [[6, ['0', '-2']]]]);
});
