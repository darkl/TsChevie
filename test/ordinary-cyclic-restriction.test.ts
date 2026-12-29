import { expect, it } from 'vitest';
import {
  CyclotomicNumber as C,
  ordinaryCharacterTable as table,
  ordinaryCyclicRestriction as restrict,
  type OrdinaryCharacterTable,
  type OrdinaryCharacterTableInput,
} from '../src/characters/index.js';
import {
  atlas,
  cyclicThree,
  dihedralProduct,
  sixteen,
  sixteenNames as names,
} from './fixtures/OrdinaryTables.js';

/** C12 ⋊ C2 with t g t = g^5. Rotation classes are orbits under 5,
 * and g^i t has class i mod 4 and square g^(6i). The row is induced
 * from the faithful linear character taking g to exp(2 pi i / 12). */
function semidirect(): OrdinaryCharacterTable {
  const rotations = [7, 2, 6, 0, 1, 4, 9, 3];
  function label(i: number): string {
    return 'g' + Math.min(i % 12, (5 * i) % 12);
  }
  const offsets = [0, 1, 2, 3];
  return table({
    order: 24,
    columns: [
      ...rotations.map((i, j) => ({
        label: label(i),
        order: [12, 6, 2, 1, 12, 3, 4, 4][j],
        classSize: i % 3 === 0 ? 1 : 2,
      })),
      ...offsets.map((i) => ({ label: 't' + i, order: i % 2 === 0 ? 2 : 4, classSize: 3 })),
    ],
    rows: [
      {
        label: 'ind',
        values: [
          ...rotations.map((j) => C.rootOfUnity(12, j).add(C.rootOfUnity(12, 5 * j))),
          0,
          0,
          0,
          0,
        ],
      },
    ],
    powerMaps: [2, 3].map((p) => ({
      exponent: p,
      images: [
        ...rotations.map((i) => label(i * p)),
        ...offsets.map((i) => (p === 2 ? label(6 * i) : 't' + ((7 * i) % 4))),
      ],
    })),
  });
}

it('matches char_powers_class order and the inverse Fourier sign on a rotated C3 axis', () => {
  const T = table(cyclicThree());
  const r = restrict(T, 'lambda', 'g');
  expect(r.generator).toBe(T.column('g'));
  expect(r.row).toBe(T.row('lambda'));
  expect(r.order).toBe(3n);
  expect(r.complete).toBe(true);
  expect(r.unresolvedDivisors).toEqual([]);
  expect(r.knownClass(-1)).toBe(0n);
  const z = C.rootOfUnity(3);
  expect(r.values().every((x, i) => x.equals(z.pow(i + 1)))).toBe(true);
  expect(r.value(0).equals(1)).toBe(true);
  expect(r.value(-100000000000000000000n).equals(z.conjugate())).toBe(true);
  expect(r.multiplicities()).toEqual([0n, 1n, 0n]);
  expect(r.multiplicity(-2n)).toBe(1n);
  expect(restrict(T, 'lambda', 'g2').multiplicities()).toEqual([0n, 0n, 1n]);
  expect(restrict(T, 'lambda', '1').multiplicities()).toEqual([1n]);
  expect(
    Object.isFrozen(r) && Object.isFrozen(r.values()) && Object.isFrozen(r.multiplicities()),
  ).toBe(true);
});

it('composes 2 and 3 on the nonlinear partial C12 ⋊ C2 table and agrees with explicit diagonal matrices', () => {
  const T = semidirect();
  const r = restrict(T, 'ind', 'g1');
  expect(T.isComplete).toBe(false);
  expect(T.knownPower('g1', 4)).toBeUndefined();
  expect(T.knownPower('g1', 6)).toBeUndefined();
  expect(r.knownClass(4)).toBe(T.column('g4').index);
  expect(r.knownClass(6)).toBe(T.column('g6').index);
  expect(r.knownClass(0)).toBe(T.identity);
  expect(r.complete).toBe(true);
  const expected = Array.from({ length: 12 }, (_, j) =>
    C.rootOfUnity(12, j).add(C.rootOfUnity(12, 5 * j)),
  );
  for (const [k, x] of expected.entries()) {
    expect(r.value(k).equals(x)).toBe(true);
    const m = expected
      .reduce((s, v, j) => s.add(v.mul(C.rootOfUnity(12, -k * j))), C.of(0))
      .div(12);
    expect(r.multiplicity(k)).toBe(m.toBigInt());
  }
  expect(r.multiplicities()).toEqual([0n, 1n, 0n, 0n, 0n, 1n, 0n, 0n, 0n, 0n, 0n, 0n]);
  expect(T.knownPower('g1', 4)).toBeUndefined();
});

it('keeps the two ATLAS rotation orientations and their nonrational trace fields', () => {
  const T = table(atlas);
  expect(restrict(T, '3a', '5A').multiplicities()).toEqual([1n, 0n, 1n, 1n, 0n]);
  expect(restrict(T, '3a', '5B').multiplicities()).toEqual([1n, 1n, 0n, 0n, 1n]);
  const sum = T.character('3a').add(T.character('3b')).add(T.constant(2));
  const r = restrict(T, sum, '5A');
  expect(r.row).toBeUndefined();
  expect(r.multiplicities()).toEqual([4n, 1n, 1n, 1n, 1n]);
  expect(restrict(T, T.constant(0), '1A').multiplicities()).toEqual([0n]);
});

it('uses a new complex class function as a hypothesis on an otherwise empty row axis', () => {
  const T = table({ ...cyclicThree(), rows: [] });
  // Q(zeta_15) has relative degree four over Q(zeta_3). The trace
  // calculation must compensate for the enlarged represented field.
  const z = C.rootOfUnity(15, 5);
  const f = T.classFunction([z.conjugate(), 1, z]);
  const r = restrict(T, f, 'g');
  expect(T.knownPower('g', 2)).toBeUndefined();
  expect(r.knownClass(2)).toBe(T.column('g2').index);
  expect(r.multiplicities()).toEqual([0n, 1n, 0n]);
  // These values have integral norm and are orthogonal to the trivial
  // character, but inversion cannot fix g and must conjugate the trace.
  expect(() => restrict(T, T.classFunction([-3, 3, 0]), 'g')).toThrow(RangeError);
});

it('uses scalar powers of a linear input even without supplied prime maps on C9', () => {
  const T = table({
    order: 9,
    rows: [],
    columns: [1, 9, 9, 3, 9, 9, 3, 9, 9].map((order, i) => ({
      order,
      label: 'c' + i,
      classSize: 1,
    })),
  });
  const f = T.classFunction(Array.from({ length: 9 }, (_, i) => C.rootOfUnity(9, i)));
  const r = restrict(T, f, 'c1');
  expect(r.knownClass(3)).toBe(3n);
  expect(r.value(-3).equals(C.rootOfUnity(3, -1))).toBe(true);
  expect(r.multiplicity(1)).toBe(1n);
});

it('distinguishes an unresolved class label from a common trace on the C16 fixture', () => {
  const T = sixteen(false, false);
  const r = restrict(T, 'i1', names[1]);
  expect(T.knownPower(names[1], 2)).toBeUndefined();
  expect(r.knownClass(2)).toBeUndefined();
  expect(r.knownValue(2)?.equals(-1)).toBe(true);
  expect(r.complete).toBe(true);
  expect(r.multiplicity(4)).toBe(1n);
  expect(r.multiplicity(1)).toBe(0n);
  expect(r.values().every((v, i) => v.equals(C.rootOfUnity(4, i + 1)))).toBe(true);
});

it('leaves undetermined powers explicit and rejects inconsistent local spectra', () => {
  const input = dihedralProduct();
  const T = table(input);
  const r = restrict(T, 'rho', 'a2');
  expect(r.complete).toBe(false);
  expect(r.unresolvedDivisors).toEqual([2n]);
  expect(r.knownClass(-2)).toBeUndefined();
  expect(r.knownValue(2)).toBeUndefined();
  expect(r.value(3).equals(0)).toBe(true);
  expect(() => r.value(2)).toThrow(/undetermined/i);
  expect(() => r.values()).toThrow(/undetermined/i);
  expect(() => r.multiplicity(1)).toThrow(/undetermined/i);
  expect(() => r.multiplicities()).toThrow(/undetermined/i);

  // Sending both order-four classes to a noncentral involution leaves
  // integral Adams coordinates on the supplied row but gives 1/2 per root.
  const withSquare = (j: number): OrdinaryCharacterTableInput => ({
    ...input,
    powerMaps: [{ exponent: 2, images: [0, 0, j, 0, 0, 0, 0, j, 0, 0] }],
  });
  const bad = table(withSquare(3));
  expect(() => restrict(bad, 'rho', 'a2')).toThrow(/multiplicit/i);
  expect(restrict(table(withSquare(1)), 'rho', 'a2').multiplicities()).toEqual([0n, 1n, 0n, 1n]);
});

it('avoids expanding a large degree and separates resource limits from missing evidence', () => {
  const T = table({
    order: 1009,
    columns: Array.from({ length: 1009 }, (_, i) => ({
      label: 'c' + i,
      order: i === 0 ? 1 : 1009,
      classSize: 1,
    })),
    rows: [],
  });
  const degree = 1n << 84n;
  const r = restrict(T, T.constant(degree), 1n);
  expect(r.multiplicity(0)).toBe(degree);
  expect(
    r
      .multiplicities()
      .slice(1)
      .every((m) => m === 0n),
  ).toBe(true);
  expect(() => restrict(T, T.constant(1), 1, { maxOrder: 1008 })).toThrow(/maxOrder/);
  expect(() => restrict(T, T.constant(1), 1, { maxWork: 1n })).toThrow(/maxWork/);
  expect(() => restrict(T, T.constant(1), 1, { maxWork: -1 })).toThrow(RangeError);
});

it('validates the class and character axes and rejects unsafe exponents', () => {
  const T = table(cyclicThree());
  expect(() => restrict(T, '?', 1)).toThrow(RangeError);
  expect(() => restrict(T, 0, '?')).toThrow(RangeError);
  expect(() => restrict(T, table(cyclicThree()).character(0), 2)).toThrow(RangeError);
  expect(() => restrict(T, T.constant(-1), 2)).toThrow(RangeError);
  expect(() => restrict(T, T.character(0).sub(T.character(1)), 2)).toThrow(RangeError);
  const r = restrict(T, 0, 0);
  expect(() => r.multiplicity(1.5)).toThrow(RangeError);
  expect(() => r.knownValue(Number.MAX_SAFE_INTEGER + 1)).toThrow(RangeError);
});
