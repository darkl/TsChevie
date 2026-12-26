import { expect, it } from 'vitest';
import {
  q,
  LaurentPolynomial,
  Rational,
  RationalLaurentPolynomial,
  spinClassCatalog,
  spinPacket,
  CyclotomicHalfPolynomial,
  spinCharacterCatalog,
  type SpinClassFamily,
  type SpinImage,
  type SpinFieldResidue,
} from '../src/index.js';
import { evenJordanTotals } from './fixtures/verify-even-orthogonal-jordan.ts';

function unitaryOrder(rank: number): LaurentPolynomial {
  let order = q.pow((rank * (rank - 1)) / 2);
  for (let j = 1; j <= rank; j++) {
    order = order.mul(q.pow(j).sub((-1) ** j));
  }
  return order;
}

function mass(families: Iterable<SpinClassFamily>): RationalLaurentPolynomial {
  let sum = new RationalLaurentPolynomial(0);
  for (const { multiplicity: m, classSize: s } of families) {
    const d = m.denominator * s.denominator;
    sum = new RationalLaurentPolynomial(
      sum.numerator.mul(d).add(s.numerator.mul(m.numerator).mul(sum.denominator)),
      sum.denominator * d,
    );
  }
  return sum;
}

it('recovers the exact class numbers and class equations of Spin3 and both Spin4 forms', () => {
  for (const r of [1, 3, 5, 7] as const) {
    for (const [dimension, form, count, order] of [
      [3, 'split', q.add(4), q.mul(q.pow(2).sub(1))],
      [4, 'split', q.add(4).pow(2), q.pow(2).mul(q.pow(2).sub(1).pow(2))],
      [4, 'nonsplit', q.pow(2).add(4), q.pow(2).mul(q.pow(4).sub(1))],
    ] as const) {
      const catalog = spinClassCatalog(dimension, r, form);
      expect(catalog.classNumber().equals(count)).toBe(true);
      expect(mass(catalog.families()).equals(order)).toBe(true);
      expect(mass(catalog.families('omega'))).toEqual(new RationalLaurentPolynomial(order, 2));
      if (dimension === 3) {
        expect(catalog.classNumber('projectiveOmega')).toEqual(
          new RationalLaurentPolynomial(q.add(5), 2),
        );
      }
    }
  }
});

// CTblLib 1.3.11 split D4(3). Triality permutes three order-two kernels.
// Trace of each translation on class functions equals the sum of its central phases.
it('recovers the four central stabilizer traces, all five finite image counts and the symbolic D4 mass', () => {
  const c = spinClassCatalog(8, 3);
  const order = q.pow(12).mul(q.pow(2).sub(1)).mul(q.pow(4).sub(1).pow(2)).mul(q.pow(6).sub(1));
  const spin = [...c.families()];
  for (const z of ['1', 'z', 'V0', 'V1'] as const) {
    const n = spin
      .filter((f) => f.branch.projectiveOmega.stabilizer.includes(z))
      .reduce((s, f) => s + f.multiplicity.evaluate(3).toBigInt(), 0n);
    if (z === '1') {
      expect(n).toBe(354n);
    } else {
      expect(n).toBe(34n);
    }
  }
  const images: readonly [SpinImage, number, bigint][] = [
    ['spin', 1, 354n],
    ['omega', 2, 194n],
    ['projectiveOmega', 4, 114n],
    [{ quotient: 0 }, 2, 194n],
    [{ quotient: 1 }, 2, 194n],
  ];
  for (const [target, index, count] of images) {
    let families = spin;
    if (target !== 'spin') {
      families = [...c.families(target)];
    }
    expect(families.reduce((sum, f) => sum + f.multiplicity.evaluate(3).toBigInt(), 0n)).toBe(
      count,
    );
    expect(c.order(target)).toEqual(new RationalLaurentPolynomial(order, index));
    expect(mass(families)).toEqual(c.order(target));
  }
  const columns = [...c.classes(3, 'projectiveOmega')];
  expect(columns).toHaveLength(114);
  const regular = columns.find(({ point }) => {
    const block = point.primary[0];
    return (
      'eigenvalue' in block &&
      block.eigenvalue === 1 &&
      block.partition.join() === '7,1' &&
      block.signs.join() === '1,1' &&
      point.spinor === 1
    );
  })!;
  // The native column is independently marked in the SO8 vector frame.
  const packet = spinPacket(3, { kind: 'paired', symbol: [[2], [0]], multiplier: new Rational(0) });
  expect(packet.centre.projectiveOmega).toBe(true);
  const a = CyclotomicHalfPolynomial.of(q.add(1)).scale(new Rational(1, 4));
  const b = a.add(CyclotomicHalfPolynomial.of(q.neg()));
  expect(packet.values({ ...regular.point, column: { plusOne: '71(2)' } })).toEqual([b, a, a, a]);
  expect(columns.reduce((s, f) => s + f.classSize, 0n)).toBe(4952179814400n);
  for (const { classSize, centralizerOrder } of columns) {
    expect(classSize * centralizerOrder).toBe(4952179814400n);
  }
});

it('matches individual character counts and degree masses across both Witt forms and nonprime fields', () => {
  for (const [d, form, size] of [
    [3, 'split', 9],
    [5, 'split', 5],
    [6, 'nonsplit', 3],
    [6, 'split', 7],
  ] as const) {
    const residue = (size % 8) as SpinFieldResidue;
    const catalog = spinClassCatalog(d, residue, form);
    const rows = spinCharacterCatalog(d, residue, form);
    for (const image of ['spin', 'omega', 'projectiveOmega'] as const) {
      const classes = [...catalog.classes(size, image)];
      const characters = [...rows.rows(size, image)];
      expect(classes.length).toBe(characters.length);
      expect(catalog.classNumber(image).evaluate(size).toBigInt()).toBe(BigInt(classes.length));
      expect(classes.reduce((s, c) => s + c.classSize, 0n)).toBe(
        characters.reduce((s, r) => s + r.degree ** 2n, 0n),
      );
    }
  }
});

it('selects the canonical square primary on the linear torus of Spin3', () => {
  const catalog = spinClassCatalog(3, 1);
  const linear = [...catalog.families()].find((f) => f.coordinates[0]?.sign === 1)!;
  expect(linear.coordinates[0].quadratic).toBe(1);
  expect(linear.multiplicity).toEqual(new RationalLaurentPolynomial(q.sub(9), 8));
  expect(() => linear.specialize(9, [1])).toThrow(/canonical|quadratic/);
  expect(linear.specialize(17, [2]).point.primary).toContainEqual({
    degree: 1,
    sign: 1,
    phase: new Rational(1, 8),
    partition: [1],
  });
  expect(() => linear.specialize(17, [6])).toThrow(/canonical/);
  expect(() => linear.specialize(7, [2])).toThrow(/residue/);
  expect(() => [...spinClassCatalog(8, 3, 'nonsplit').families({ quotient: 0 })]).toThrow(
    /half-spin/i,
  );
});

it('separates the exact degree-two quadratic supplies and exchanges the signs in unitary degree two', () => {
  const profiles = [...spinClassCatalog(7, 7).families()].filter(
    (f) => f.coordinates.length === 1 && f.coordinates[0].degree === 2,
  );
  for (const quadratic of [1, -1] as const) {
    const f = profiles.find(
      (f) => f.coordinates[0].sign === 1 && f.coordinates[0].quadratic === quadratic,
    )!;
    expect(f.multiplicity).toEqual(
      new RationalLaurentPolynomial(q.sub(3).mul(q.sub(1 + 2 * quadratic)), 16),
    );
  }
  // At q=7 the unitary return has q²+1 ≡ 2 mod 4. Mark the square side even when
  // only the opposite nonsquare primary is occupied.
  const other = profiles.find(
    (f) => f.coordinates[0].sign === -1 && f.coordinates[0].first.length === 0,
  )!;
  expect(other.coordinates[0].quadratic).toBe(1);
  expect(other.multiplicity).toEqual(new RationalLaurentPolynomial(q.pow(2).sub(1), 8));
  const r = other.specialize(7, [2]);
  expect(r.point.primary).toContainEqual({
    degree: 2,
    sign: -1,
    partition: [1],
    phase: new Rational(27, 50),
  });
  expect(() => other.specialize(7, [1])).toThrow(/canonical/);
});

it('keeps the volume branch and the reduced half determinant on both sides of mixed classes', () => {
  const classes = spinClassCatalog(6, 3, 'nonsplit');
  const columns = [...classes.classes(3)];
  const seen = new Set<string>();
  for (const { family, fieldSize, eigenvalues, point } of columns) {
    const { fusion, branch, marks } = family;
    expect(fusion.specialize({ fieldSize, eigenvalues })).toBe(branch);
    if (marks.side === 1) {
      expect(point.lift).toBe(
        marks.lift * fusion.oppositeLift!.specialize({ fieldSize, eigenvalues }),
      );
    }
    const label = JSON.stringify({
      ...point,
      primary: point.primary.map((b) => {
        if ('eigenvalue' in b) {
          return b;
        }
        return { ...b, phase: String(b.phase) };
      }),
    });
    expect(seen.has(label)).toBe(false);
    seen.add(label);
  }
  // CTblLib 4.U4(3), the four regular projective columns 16–19.
  const regular = columns.filter(
    (c) => c.point.primary.length === 1 && c.point.primary[0].partition.join() === '5,1',
  );
  expect(regular).toHaveLength(16);
  for (const c of regular) {
    expect(c.centralizerOrder).toBe(108n);
    expect(c.family.branch.projectiveOmega.centralizerOrder.equals(q.pow(3))).toBe(true);
  }
});

it('retains a unique SO end representative for an improper matching in nonsplit rank thirteen', () => {
  const rank = 13;
  const catalog = spinClassCatalog(2 * rank, 7, 'nonsplit');
  const order = unitaryOrder(rank);
  const [first, second, third, fourth] = catalog.families();
  expect(first.fusion.soCentralizerOrder).toEqual(order);
  expect(first.branch.kind).toBe('distinct');
  expect([first, second, third, fourth].map((f) => f.marks.side)).toEqual([0, 0, 1, 1]);
  for (const f of [first, second, third, fourth]) {
    expect(f.projection.orientation).toBe('even');
    expect(f.orderFour).toBe(true);
    const c = f.specialize(7);
    expect(c.family.fusion.specialize(c)).toBe(first.branch);
  }
  expect(first.specialize(7).point.primary[0]).toMatchObject({ phase: new Rational(1, 4) });
  expect(third.specialize(7).point.primary[0]).toMatchObject({ phase: new Rational(3, 4) });
});

// At rank six the quotient lattice η kills V_{1−η}. On the even end
// of the unitary order-four class, (n+R)/2=6, so V₀ fixes each lift.
it('uses the dual volume for the kernel, class size and stabilizer in rank six', () => {
  const catalog = spinClassCatalog(12, 7);
  const [first] = catalog.families({ quotient: 0 });
  const [second] = catalog.families({ quotient: 1 });
  expect(first.quotient.kernel).toEqual(['1', 'V1']);
  expect(second.quotient.kernel).toEqual(['1', 'V0']);
  expect(first.quotient.stabilizer).toEqual(['1']);
  expect(second.quotient.stabilizer).toEqual(['1', 'V0']);
  expect(first.orbit).toHaveLength(2);
  expect(second.orbit).toHaveLength(1);
  // The centralizer projects onto the spinor signs of U6, so its order
  // in Spin equals the SO centralizer order before the kernel quotient.
  const unitary = unitaryOrder(6);
  expect(first.centralizerOrder).toEqual(new RationalLaurentPolynomial(unitary, 2));
  expect(second.centralizerOrder).toEqual(new RationalLaurentPolynomial(unitary));
  expect(first.classSize).toEqual(
    new RationalLaurentPolynomial(second.classSize.numerator.mul(2), second.classSize.denominator),
  );
});

// The split D4 diagram identifies either full rational quotient with SO8+.
// Test the Fulman–Guralnick coefficient polynomial before assigning q.
for (const residue of [1, 3, 5, 7] as const) {
  it('separates the two rational half-spin cosets for q ≡ ' + residue + ' modulo eight', () => {
    const c = spinClassCatalog(8, residue);
    const quotient = Number(residue > 4) as 0 | 1;
    const counts = c.halfSpinCounts(quotient);
    expect(counts.total.equals(new LaurentPolynomial(evenJordanTotals[3][0]))).toBe(true);
    if (residue === 3) {
      expect(counts.image.evaluate(3).toBigInt()).toBe(194n);
      expect(counts.exchangedPairs.evaluate(3).toBigInt()).toBe(46n);
      expect(counts.fusedImage.evaluate(3).toBigInt()).toBe(148n);
      expect(counts.nonlifting.evaluate(3).toBigInt()).toBe(102n);
    }
  });
}
