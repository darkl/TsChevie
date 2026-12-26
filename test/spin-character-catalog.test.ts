import { expect, it } from 'vitest';
import {
  CyclotomicNumber,
  q,
  Rational,
  spinCharacterCatalog,
  spinClassFusion,
  spinPacket,
  LaurentPolynomial,
  RationalLaurentPolynomial,
  CyclotomicHalfPolynomial,
  type SpinCharacterFamily,
  type SpinCharacterRow,
} from '../src/index.js';

import { evenJordanTotals } from './fixtures/verify-even-orthogonal-jordan.ts';

function total(families: readonly SpinCharacterFamily[], squared: boolean): readonly Rational[] {
  const result: Rational[] = [];
  for (const { multiplicity, degree, rowCount } of families) {
    let numerator = multiplicity.numerator.mul(rowCount);
    let denominator = multiplicity.denominator;
    if (squared) {
      numerator = numerator.mul(degree.numerator.pow(2));
      denominator *= degree.denominator ** 2n;
    }
    for (let i = 0; i <= numerator.degree; i++) {
      result[i] = (result[i] ?? new Rational(0)).add(
        new Rational(numerator.coefficient(i), denominator),
      );
    }
  }
  while (result.length > 0 && result[result.length - 1].equals(0)) {
    result.pop();
  }
  return result;
}

function coefficients(p: LaurentPolynomial): Rational[] {
  return Array.from({ length: p.degree + 1 }, (_, i) => new Rational(p.coefficient(i)));
}

it('recovers the symbolic class numbers and degree masses of A1 and the two D2 forms', () => {
  for (const residue of [1, 3, 5, 7] as const) {
    for (const [dimension, form, count, order] of [
      [3, 'split', q.add(4), q.mul(q.pow(2).sub(1))],
      [4, 'split', q.add(4).pow(2), q.pow(2).mul(q.pow(2).sub(1).pow(2))],
      [4, 'nonsplit', q.pow(2).add(4), q.pow(2).mul(q.pow(4).sub(1))],
    ] as const) {
      const catalog = spinCharacterCatalog(dimension, residue, form);
      const families = [...catalog.families()];
      expect(total(families, false)).toEqual(coefficients(count));
      expect(total(families, true)).toEqual(coefficients(order));
    }
  }
});

function mass(rows: readonly SpinCharacterRow[]): bigint {
  return rows.reduce((sum, row) => sum + row.degree ** 2n, 0n);
}

// CTblLib 1.3.11, split Spin8+(3) and the three triality-related images.
// Central translation permutes the columns, and its eigenvalues on rows
// are the central phases. This check requires neither triality origin.
it('counts all four D4 sectors independently, including equal-degree rows and fixed columns', () => {
  const catalog = spinCharacterCatalog(8, 3);
  const rows = [...catalog.rows(3)];
  const sectors: SpinCharacterRow[][] = [[], [], [], []];
  for (const row of rows) {
    const { coveringSign, volumes } = row.centre;
    expect(volumes![1]).toEqual(volumes![0].mul(coveringSign));
    const i = 2 * Number(coveringSign === -1) + Number(volumes![0].equals(-1));
    sectors[i].push(row);
  }
  expect(rows).toHaveLength(354);
  expect(sectors.map((s) => s.length)).toEqual([114, 80, 80, 80]);
  expect(sectors.map(mass)).toEqual(Array<bigint>(4).fill(4952179814400n));
  const orders = sectors.slice(1).map((s) => s.map((row) => String(row.degree)).sort());
  expect(orders[0]).toEqual(orders[1]);
  expect(orders[0]).toEqual(orders[2]);
  for (const phase of [
    (r: SpinCharacterRow) => CyclotomicNumber.of(r.centre.coveringSign),
    (r: SpinCharacterRow) => r.centre.volumes![0],
    (r: SpinCharacterRow) => r.centre.volumes![1],
  ]) {
    expect(rows.reduce((sum, row) => sum.add(phase(row)), CyclotomicNumber.of(0)).toBigInt()).toBe(
      34n,
    );
  }
  for (const target of ['omega', { quotient: 0 }, { quotient: 1 }] as const) {
    const image = [...catalog.rows(3, target)];
    expect(image).toHaveLength(194);
    expect(mass(image)).toBe(9904359628800n);
    expect(image.filter((r) => r.centre.projectiveOmega)).toHaveLength(114);
  }
  expect([...catalog.rows(3, 'projectiveOmega')]).toHaveLength(114);
  const identity = spinClassFusion(
    { primary: [{ eigenvalue: 1, partition: Array<number>(8).fill(1), signs: [1] }] },
    3,
  );
  const families = [...catalog.families()];
  expect(total(families, true)).toEqual(coefficients(identity.soCentralizerOrder));
  expect(
    families.reduce(
      (sum, f) => sum + f.multiplicity.evaluate(3).toBigInt() * BigInt(f.rowCount),
      0n,
    ),
  ).toBe(354n);
});

it('keeps both frames of the unequal nonsquare return and conditions the diagonal matching on its cocycle', () => {
  const catalog = spinCharacterCatalog(8, 3);
  const families = [...catalog.families()].filter(
    (f) =>
      f.coveringSign === -1 &&
      f.source.kind === 'paired' &&
      f.rowCount === 4 &&
      f.coordinates.length === 0 &&
      (f.source.label.exceptional?.length ?? 0) === 0,
  );
  const first = families[0];
  expect(first).toBeDefined();
  const unmarked = first.specialize(3);
  expect(unmarked.rows.map((r) => r.member)).toEqual([0, 1, 2, 3]);
  expect(unmarked.centre.halfSpin[0].orbits).toBeUndefined();
  const pairs = ([0, 1] as const).map((j) => {
    const p = first.specialize(3, [], j);
    const row = p.rows[0];
    expect(p.centre).toEqual(spinPacket(3, row.parameter).centre);
    return p.centre.halfSpin[0].orbits;
  });
  expect(pairs).toContainEqual([
    [0, 2],
    [1, 3],
  ]);
  expect(pairs).toContainEqual([
    [0, 3],
    [1, 2],
  ]);
  expect(
    families.some(
      (f) => f.specialize(3).centre.halfSpin[0].quotient !== unmarked.centre.halfSpin[0].quotient,
    ),
  ).toBe(true);
});

it('separates the field branch, determinant twists and proper forms', () => {
  expect(() => spinCharacterCatalog(5, 3, 'nonsplit')).toThrow(/form/);
  expect(() => [...spinCharacterCatalog(5, 1).rows(3)]).toThrow(/residue/);
  expect(() => [...spinCharacterCatalog(8, 3, 'nonsplit').rows(3, { quotient: 0 })]).toThrow(
    /half-spin/i,
  );
  for (const [dimension, form, size] of [
    [3, 'split', 9],
    [5, 'split', 3],
    [6, 'nonsplit', 3],
    [6, 'split', 5],
  ] as const) {
    const residue = Number(BigInt(size) % 8n) as 1 | 3 | 5;
    const catalog = spinCharacterCatalog(dimension, residue, form);
    const rows = [...catalog.rows(size)];
    const n = Math.floor(dimension / 2);
    let order = q.pow(n * (n - Number(dimension % 2 === 0)));
    for (let i = 1; i <= n - Number(dimension % 2 === 0); i++) {
      order = order.mul(q.pow(2 * i).sub(1));
    }
    if (dimension % 2 === 0) {
      order = order.mul(q.pow(n).sub(1 - 2 * Number(form === 'nonsplit')));
    }
    expect(mass(rows)).toBe(order.evaluate(size).toBigInt());
    expect(mass([...catalog.rows(size, 'omega')])).toBe(mass(rows) / 2n);
    const expected = [...catalog.families()].reduce(
      (s, f) => s + f.multiplicity.evaluate(size).toBigInt() * BigInt(f.rowCount),
      0n,
    );
    expect(BigInt(rows.length)).toBe(expected);
  }
});

it('groups the two half-spin images by the actual diagonal permutations', () => {
  const catalog = spinCharacterCatalog(8, 3);
  for (const quotient of [0, 1] as const) {
    const orbits = [...catalog.halfSpinOrbits(3, quotient)];
    let fixed = 0,
      paired = 0,
      unknown = 0;
    for (const o of orbits) {
      expect(o.rows[0].centre.halfSpin.some((k) => k.quotient === quotient)).toBe(true);
      if (o.kind === 'stable') {
        fixed++;
      } else if (o.kind === 'exchanged') {
        expect(o.rows[0].index).not.toBe(o.rows[1].index);
        paired++;
      } else {
        expect(o.rows).toHaveLength(4);
        unknown++;
      }
    }
    expect(unknown).toBeGreaterThan(0);
    expect(fixed + 2 * paired + 4 * unknown).toBe(194);
    // By triality the full rational quotient has the SO8+(3) class number
    // of Fulman–Guralnick, Theorem 3.16. Only stable rows extend twice.
    const count = new LaurentPolynomial(evenJordanTotals[3][0]);
    expect(BigInt(2 * fixed + paired + 2 * unknown)).toBe(count.evaluate(3).toBigInt());
  }
  const marked = [...catalog.halfSpinOrbits(3, 0, () => 1)];
  expect(marked.filter((o) => o.kind === 'exchanged')).toHaveLength(46);
  expect(marked.filter((o) => o.kind === 'stable')).toHaveLength(102);
  expect(marked.find((o) => o.kind === 'unmarked')).toBeUndefined();
});

it('sends the four ordered rows on a regular class through the packet evaluator and preserves cyclic central sectors', () => {
  const target = [...spinCharacterCatalog(8, 3).rows(3, { quotient: 0 })].filter(
    (row) =>
      row.family.coveringSign === -1 &&
      row.degree === 1456n &&
      row.parameter.kind === 'paired' &&
      row.parameter.symbol[0].join() === '2' &&
      row.parameter.symbol[1].join() === '0',
  );
  expect(target.map((row) => row.member)).toEqual([0, 1, 2, 3]);
  const regular = {
    primary: [{ eigenvalue: 1, partition: [7, 1], signs: [1, 1] }],
    lift: 1,
    spinor: 1,
  } as const;
  const first = target[0];
  const v = spinPacket(3, first.parameter).values(regular);
  const common = CyclotomicHalfPolynomial.of(q.add(1)).scale(new Rational(1, 4));
  expect(v).toEqual([common.add(new CyclotomicHalfPolynomial([-1], 1)), common, common, common]);
  const rows = [...spinCharacterCatalog(6, 3, 'nonsplit').rows(3)];
  for (const k of [1, 3]) {
    const i = CyclotomicNumber.rootOfUnity(4, k);
    const primitive = rows.filter((r) => r.degree === 224n && r.centre.volumes?.[0].equals(i));
    expect(primitive).toHaveLength(4);
    expect(primitive.every((r) => r.centre.halfSpin.length === 0)).toBe(true);
  }
});

it('counts a repeated linear pool exactly and checks the two determinant starts before evaluation', () => {
  const catalog = spinCharacterCatalog(5, 1);
  const f = [...catalog.families()].find(
    (row) =>
      row.coveringSign === 1 &&
      row.capacities.length === 1 &&
      row.capacities[0].sign === 1 &&
      row.capacities[0].required === 2 &&
      row.coordinates.every((c) => c.first.length === 1),
  )!;
  // Two increasing four-sets out of (q−5)/4.
  expect(f.capacities[0].available).toEqual(new RationalLaurentPolynomial(q.sub(5), 4));
  expect(f.multiplicity).toEqual(new RationalLaurentPolynomial(q.sub(5).mul(q.sub(9)), 32));
  expect(f.degree).toEqual(new RationalLaurentPolynomial(q.add(1).pow(2).mul(q.pow(2).add(1))));
  expect(() => f.specialize(9, [1, 1])).toThrow(/canonical/);
  expect(() => f.specialize(17, [2, 1])).toThrow(/canonical/);
  expect(() => f.specialize(17, [1, 4])).toThrow(/canonical/);
  expect(() => f.specialize(17, [1])).toThrow(/residue/);
  const r = f.specialize(17, [1, 2]).rows[0];
  expect(r.parameter).toMatchObject({ kind: 'vector', character: [1n, 2n] });
  expect(spinPacket(17, r.parameter).dimension).toBe(5);
});

it('filters symbolic families by a volume congruence before choosing the field', () => {
  const catalog = spinCharacterCatalog(8, 1);
  // A single GL1(q^4) orbit, with its other side empty.
  const row = Array.from(catalog.families('projectiveOmega')).find(
    (f) =>
      f.source.kind === 'vector' && f.coordinates[0]?.degree === 4 && f.coordinates[0].sign === 1,
  )!;
  expect(row.eligibility).toEqual({ modulus: 4, weights: [2], offset: 0 });
  expect(row.multiplicity).toEqual(
    new RationalLaurentPolynomial(q.pow(4).sub(q.pow(2).mul(4)).add(3), 16),
  );
  expect(() => row.specialize(9, [1])).toThrow(/kernel/);
  const { parameter, centre } = row.specialize(9, [2]).rows[0];
  expect(centre.projectiveOmega).toBe(true);
  expect(spinPacket(9, parameter).centre.volumes).toEqual(centre.volumes);
  const h = Array.from(catalog.families({ quotient: 1 })).find(
    (f) =>
      f.source.kind === 'vector' && f.coordinates[0]?.degree === 4 && f.coordinates[0].sign === 1,
  )!;
  expect(h.diagonalOrbits).toEqual([[0]]);
  expect(h.eligibility).toEqual(row.eligibility);
  expect(() => [...spinCharacterCatalog(4, 5).families({ quotient: 1 })]).toThrow(/half-spin/i);
});

it('retains the proper-frame test at odd rank with the full unitary Steinberg degree', () => {
  const n = 7;
  let paired = q.pow((n * (n - 1)) / 2);
  for (let i = 1; i < n; i++) {
    paired = paired.mul(q.pow(i).add((-1) ** i));
  }
  const odd = spinCharacterCatalog(2 * n + 1, 3)
    .families('omega')
    .next().value!;
  const even = spinCharacterCatalog(2 * n, 3, 'nonsplit')
    .families('omega')
    .next().value!;
  expect(odd.rowCount).toBe(2);
  expect(odd.degree).toEqual(new RationalLaurentPolynomial(paired.mul(q.pow(n).sub(1)), 2));
  expect(even.rowCount).toBe(1);
  expect(even.degree).toEqual(new RationalLaurentPolynomial(paired));
});

it('transports a mixed nonsquare four-set through both ordinary determinant charts over F9', () => {
  const catalog = spinCharacterCatalog(8, 1);
  const family = [...catalog.families()].find((f) => {
    const [a, b] = f.coordinates;
    return (
      f.source.kind === 'faithful' &&
      f.source.rows[0].orientation === 1 &&
      a?.degree === 1 &&
      a.sign === 1 &&
      !a.exchanged &&
      a.first.join() === '2' &&
      b?.degree === 1 &&
      b.sign === -1 &&
      b.exchanged
    );
  })!;
  expect(family.source.kind).toBe('faithful');
  if (family.source.kind !== 'faithful') {
    throw new Error('Expected a faithful ordinary row');
  }
  const weight = family.source.weights[1];
  expect(weight.slope).toEqual(q.sub(1));
  expect(weight.offset).toEqual(new RationalLaurentPolynomial(q.add(1), 2));
  expect(family.centre.volume).toEqual({ modulus: 4, offset: 2, weights: [0, 0] });
  const selection = family.specialize(9, [0, 1]);
  const { parameter } = selection.rows[0];
  expect(parameter).toMatchObject({
    kind: 'faithful',
    multiplier: new Rational(1, 8),
    factors: [
      { degree: 1, sign: 1, phase: new Rational(0) },
      { degree: 2, sign: 1, phase: new Rational(13, 80) },
    ],
  });
  expect(spinPacket(9, parameter).centre.volumes).toEqual(selection.centre.volumes);
});

it('uses the same canonical phases in the iterator and direct specialization over F9', () => {
  const sectors = new Set<number>();
  for (const packet of spinCharacterCatalog(5, 1).packets(9)) {
    const { family, residues, rows } = packet;
    if (family.source.kind !== 'paired' || residues.length === 0) {
      continue;
    }
    const direct = family.specialize(9, residues);
    sectors.add(family.coveringSign);
    expect(direct.rows.map((r) => r.parameter)).toEqual(rows.map((r) => r.parameter));
    expect(direct.centre).toEqual(packet.centre);
    expect(spinPacket(9, rows[0].parameter).centre).toEqual(packet.centre);
  }
  expect(sectors).toEqual(new Set([1, -1]));
});
