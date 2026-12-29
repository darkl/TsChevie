import { expect, it } from 'vitest';
import { CyclotomicNumber as C } from '../src/algebra/CyclotomicNumber.js';
import { Rational } from '../src/algebra/Rational.js';
import {
  ordinaryCharacterTable,
  ordinaryClassFusion,
  type OrdinaryCharacterTableInput,
} from '../src/characters/index.js';

const z = C.rootOfUnity(3);
const z2 = C.rootOfUnity(3, 2);

/** Classes (g²,1,g), rows (lambda,1,lambda²). Neither trivial label comes first. */
function cyclicThree(): OrdinaryCharacterTableInput {
  return {
    name: 'C3',
    order: 3,
    columns: [
      { label: 'g2', order: 3, centralizer: 3 },
      { label: '1', order: 1, classSize: 1 },
      { label: 'g', order: 3, classSize: 1, centralizer: 3 },
    ],
    rows: [
      { label: 'lambda', values: [z2, 1, C.rootOfUnity(6, 2)] },
      { label: 'one', values: [1, 1, 1] },
      { label: 'dual', values: [z, 1, z2] },
    ],
  };
}

/** A4 abelianizes onto C3. The 3-dimensional row comes from the natural
 * permutation action on four points with its constant summand removed. */
function alternatingFour(): OrdinaryCharacterTableInput {
  return {
    name: 'A4',
    order: 12n,
    columns: [
      { label: '1A', order: 1, centralizer: 12 },
      { label: '2A', order: 2, centralizer: 4 },
      { label: '3A', order: 3, classSize: 4 },
      { label: '3B', order: 3, classSize: 4 },
    ],
    rows: [
      { label: '1', values: [1, 1, 1, 1] },
      { label: 'omega', values: [1, 1, z, z2] },
      { label: 'bar', values: [1, 1, z2, z] },
      { label: 'V', degree: 3, values: [3, -1, 0, 0] },
    ],
  };
}

// ATLAS A5, checked against GAP3 64365f3 tbl/ctoalter.tbl:2407–2415.
// Preserve its first 3-dimensional character and the ordering of 5A,5B.
const r = C.rootOfUnity(5);
const a = r.add(r.pow(4)).neg(),
  b = r.pow(2).add(r.pow(3)).neg();
const atlas: OrdinaryCharacterTableInput = {
  name: 'A5',
  order: 60,
  columns: [
    { label: '1A', order: 1, centralizer: 60 },
    { label: '2A', order: 2, centralizer: 4 },
    { label: '3A', order: 3, centralizer: 3 },
    { label: '5A', order: 5, centralizer: 5 },
    { label: '5B', order: 5, centralizer: 5 },
  ],
  rows: [
    { label: '1', values: [1, 1, 1, 1, 1] },
    { label: '3a', values: [3, -1, 0, a, b] },
    { label: '3b', values: [3, -1, 0, b, a] },
    { label: '4', values: [4, 0, 1, -1, -1] },
    { label: '5', values: [5, 1, -1, 0, 0] },
  ],
  powerMaps: [
    { exponent: 2, images: [0, 0, 2, 4, 3] },
    { exponent: 3, images: [0, 1, 0, 4, 3] },
    { exponent: 5, images: [0, 1, 2, 0, 0] },
  ],
};

it('keeps separate native axes and a Hermitian pairing linear in the first argument', () => {
  const T = ordinaryCharacterTable(cyclicThree());
  expect(T.isComplete).toBe(true);
  expect([T.rowCount, T.classCount, T.identity]).toEqual([3n, 3n, 1n]);
  expect([...T.rows()].map((x) => x.label)).toEqual(['lambda', 'one', 'dual']);
  expect([...T.columns()].map((x) => x.label)).toEqual(['g2', '1', 'g']);
  expect(T.value(0n, 'g').equals(z)).toBe(true);
  expect(T.row('lambda').degree).toBe(1n);
  expect(T.column(0)).toEqual({
    index: 0n,
    label: 'g2',
    order: 3n,
    centralizer: 3n,
    classSize: 1n,
  });
  expect(T.powerMap(-1)).toEqual([2n, 1n, 0n]);
  expect(T.power('g', 3n ** 90n + 2n)).toBe(0n);
  expect(T.powerMap(0)).toEqual([1n, 1n, 1n]);
  const x = T.character('lambda'),
    y = T.character('dual');
  expect(x.scalarProduct(y).isZero).toBe(true);
  expect(x.scalarProduct(x).equals(1)).toBe(true);
  expect(x.scale(z).scalarProduct(x).equals(z)).toBe(true);
  expect(x.scalarProduct(x.scale(z)).equals(z2)).toBe(true);
  expect(
    x
      .conjugate()
      .sub(y)
      .values.every((c) => c.isZero),
  ).toBe(true);
  expect(
    x
      .tensor(x)
      .add(x)
      .sub(T.constant(2))
      .decompose()
      .map((c) => [c.label, c.multiplicity]),
  ).toEqual([
    ['lambda', 1n],
    ['one', -2n],
    ['dual', 1n],
  ]);
  const indicator = T.classFunction([0, 0, 1]);
  expect(indicator.degree.isZero).toBe(true);
  expect(indicator.multiplicity(0).mul(3).equals(z2)).toBe(true);
  expect(indicator.coefficients().map((c) => c.index)).toEqual([0n, 1n, 2n]);
  expect(() => indicator.decompose()).toThrow(/integral/);
  expect(() => x.scale(new Rational(1, 2)).decompose()).toThrow(/integral/);
});

it('validates the ordered ATLAS values, power maps and a nonrational tensor square', () => {
  const T = ordinaryCharacterTable(atlas);
  expect([...T.columns()].map((c) => c.classSize)).toEqual([1n, 15n, 20n, 12n, 12n]);
  expect(T.value('3a', '5A').toCanonical(5)).toEqual(['1', '0', '1', '1']);
  expect(T.powerMap(2)).toEqual([0n, 0n, 2n, 4n, 3n]);
  expect(T.power('5A', -2n)).toBe(4n);
  expect(T.power('5B', -1)).toBe(4n);
  for (const c of T.columns()) {
    for (const d of T.columns()) {
      let value = C.of(0);
      for (const row of T.rows()) {
        value = value.add(T.value(row.index, c.index).mul(T.value(row.index, d.index).conjugate()));
      }
      expect(value.toBigInt()).toBe(c.index === d.index ? c.centralizer : 0n);
    }
  }
  const x = T.character('3a');
  expect(
    x
      .tensor(x)
      .decompose()
      .map((t) => [t.label, t.multiplicity]),
  ).toEqual([
    ['1', 1n],
    ['3a', 1n],
    ['5', 1n],
  ]);
  expect(
    x
      .tensor(T.character('3b'))
      .decompose()
      .map((t) => t.label),
  ).toEqual(['4', '5']);
});

it('distinguishes projections on partial rows from an exact decomposition', () => {
  const T = ordinaryCharacterTable({ ...atlas, rows: [atlas.rows[0], atlas.rows[3]] });
  expect(T.isComplete).toBe(false);
  expect([T.rowCount, T.classCount]).toEqual([2n, 5n]);
  const x = T.character('4');
  expect(x.add(x).decompose()[0].multiplicity).toBe(2n);
  expect(
    x
      .tensor(x)
      .coefficients()
      .map((c) => c.label),
  ).toEqual(['1', '4']);
  expect(() => x.tensor(x).decompose()).toThrow(/span/);
  expect(T.power('5A', 2)).toBe(4n);
  const sparse = ordinaryCharacterTable({ ...cyclicThree(), rows: [] });
  expect(() => sparse.power('g', -1)).toThrow(/undetermined/);
  expect(sparse.constant(0).decompose()).toEqual([]);
  expect(() => sparse.constant(1).decompose()).toThrow(/span/);
});

it('checks both orientations of C3 in A4, induction, and complex Frobenius reciprocity', () => {
  const H = ordinaryCharacterTable(cyclicThree()),
    G = ordinaryCharacterTable(alternatingFour());
  for (const [images, linear] of [
    [['3B', '1A', '3A'], 'omega'],
    [[2n, 0, 3], 'bar'],
  ] as const) {
    const F = ordinaryClassFusion(H, G, images);
    expect(F.subgroupIndex).toBe(4n);
    expect(F.image('1')).toBe(0n);
    expect(F.preimages('2A')).toEqual([]);
    expect(
      F.restrict(G.character(linear))
        .decompose()
        .map((t) => t.label),
    ).toEqual(['lambda']);
    const induced = F.induce(H.character('lambda'));
    expect(induced.degree.equals(4)).toBe(true);
    expect(induced.value('2A').isZero).toBe(true);
    expect(induced.value(F.image('g')).equals(z)).toBe(true);
    expect(induced.decompose().map((t) => [t.label, t.multiplicity])).toEqual([
      [linear, 1n],
      ['V', 1n],
    ]);
    expect(F.inductionCoefficient('lambda', linear)).toBe(1n);
    const x = H.classFunction([1, z, 2]),
      y = G.classFunction([z2, 1, 0, z]);
    expect(
      F.induce(x)
        .scalarProduct(y)
        .equals(x.scalarProduct(F.restrict(y))),
    ).toBe(true);
    expect(
      F.restrict(G.character('V'))
        .decompose()
        .map((t) => t.multiplicity),
    ).toEqual([1n, 1n, 1n]);
    expect(() => F.restrict(x)).toThrow(/target/);
    expect(() => F.induce(y)).toThrow(/source/);
  }
});

it('reproduces degree-five and degree-fifteen inductions along A4 < A5', () => {
  const H = ordinaryCharacterTable(alternatingFour()),
    G = ordinaryCharacterTable(atlas);
  const F = ordinaryClassFusion(H, G, [0, 1, 2, 2]);
  expect(F.preimages('3A')).toEqual([2n, 3n]);
  expect(F.induce(H.constant(1)).values.map((x) => x.toBigInt())).toEqual([5n, 1n, 2n, 0n, 0n]);
  expect(
    F.induce(H.character('omega'))
      .decompose()
      .map((t) => t.label),
  ).toEqual(['5']);
  expect(
    F.induce(H.character('V'))
      .decompose()
      .map((t) => t.label),
  ).toEqual(['3a', '3b', '4', '5']);
  expect(
    F.restrict(G.character('5'))
      .decompose()
      .map((t) => t.label),
  ).toEqual(['omega', 'bar', 'V']);
  const partial = ordinaryCharacterTable({ ...atlas, rows: [atlas.rows[0], atlas.rows[4]] });
  expect(ordinaryClassFusion(H, partial, [0, 1, 2, 2]).inductionCoefficient('bar', 1)).toBe(1n);
});

it('snapshots dense inputs, bounds both axes, and keeps parent identity', () => {
  const input = cyclicThree(),
    numbers = [1, 1, 1],
    images = [2, 1, 0];
  const T = ordinaryCharacterTable({
    ...input,
    rows: [{ label: 'const', values: numbers }],
    powerMaps: [{ exponent: -1, images }],
  });
  const f = T.classFunction(numbers);
  numbers[2] = 7;
  images[0] = 0;
  expect(f.value('g').toBigInt()).toBe(1n);
  expect(T.value(0, 2).toBigInt()).toBe(1n);
  expect(T.power(0, -1)).toBe(2n);
  for (const x of [T, T.row(0), T.column(1), T.powerMap(-1), f, f.values, f.decompose()]) {
    expect(Object.isFrozen(x)).toBe(true);
  }
  for (const bad of [-1, 1.5, 2n ** 66n, 'missing']) {
    expect(() => T.row(bad)).toThrow(RangeError);
    expect(() => T.column(bad)).toThrow(RangeError);
  }
  expect(() => T.row('g')).toThrow(RangeError);
  expect(() => T.column('const')).toThrow(RangeError);
  expect(() => f.scalarProduct(ordinaryCharacterTable(input).constant(1))).toThrow(/same table/);
  expect(() => T.classFunction([1])).toThrow(RangeError);
  expect(() => T.classFunction(new Array<number>(3))).toThrow(RangeError);
  expect(() => T.classFunction([1, 2, Number.MAX_SAFE_INTEGER + 1])).toThrow(RangeError);
});

it('rejects malformed class data, invalid degrees, noncharacters and inconsistent powers', () => {
  const C3 = cyclicThree(),
    [x, e, y] = C3.columns,
    [u, t] = C3.rows;
  const bad: OrdinaryCharacterTableInput[] = [
    { ...C3, order: 0 },
    { ...C3, columns: [] },
    { ...C3, columns: [x, e] },
    { ...C3, columns: [x, x, e] },
    { ...C3, columns: [{ ...x, order: 2 }, e, y] },
    { ...C3, columns: [{ ...x, order: 1 }, e, y] },
    { ...C3, columns: [{ ...x, classSize: 2 }, e, y] },
    { ...C3, columns: [{ ...x, centralizer: 0 }, e, y] },
    { ...C3, rows: [u, u] },
    { ...C3, rows: [u, { ...u, label: 'copy' }] },
    { ...C3, rows: [{ ...t, degree: 2 }] },
    { ...C3, rows: [{ ...t, values: [1, 1] }] },
    { ...C3, rows: [{ ...t, values: [1, -1, 1] }] },
    { ...C3, rows: [{ ...t, values: [-1, 1, -1] }] },
    { ...C3, rows: [{ ...t, values: [new Rational(1, 2), 1, 1] }] },
    { ...C3, rows: [{ ...t, values: new Array<number>(3) }] },
    { ...C3, columns: new Array<typeof x>(3) },
    { ...C3, powerMaps: [{ exponent: 2, images: [0, 1, 2] }] },
    { ...atlas, powerMaps: [{ exponent: 2, images: [0, 0, 2, 3, 4] }] },
    // Even without the irrational rows, squaring must permute the two 5-classes.
    { ...atlas, rows: [], powerMaps: [{ exponent: 2, images: [0, 0, 2, 3, 3] }] },
    { ...atlas, powerMaps: [{ exponent: 5, images: [0, 1, 2, 1, 1] }] },
    { ...C3, powerMaps: [{ exponent: 3, images: [1, 1] }] },
  ];
  for (const input of bad) {
    expect(() => ordinaryCharacterTable(input)).toThrow(RangeError);
  }
});

it('checks supplied fusions beyond class sizes and the image of the identity', () => {
  const T = ordinaryCharacterTable(cyclicThree()),
    G = ordinaryCharacterTable(alternatingFour());
  for (const bad of [[3, 0], [3, 0, 4], [0, 0, 2], [3, 0, 3], new Array<number>(3)]) {
    expect(() => ordinaryClassFusion(T, G, bad)).toThrow(RangeError);
  }
  expect(() => ordinaryClassFusion(G, T, [1, 2, 0, 2])).toThrow(RangeError);
  // C2^3, ordered by binary coordinates. Every nonidentity class has
  // order two. Swapping just two classes respects powers but is not linear.
  const v = Array.from({ length: 8 }, (_, i) => i);
  const E = ordinaryCharacterTable({
    name: 'E8',
    order: 8,
    columns: v.map((i) => ({ label: String(i), order: i === 0 ? 1 : 2, classSize: 1 })),
    rows: v.map((i) => ({
      label: String(i),
      values: v.map((j) => (-1) ** ((i & j).toString(2).split('1').length - 1)),
    })),
  });
  expect(() => ordinaryClassFusion(E, E, [0, 2, 1, 3, 4, 5, 6, 7])).toThrow(
    /restriction|multiplicit/,
  );
  const P = ordinaryCharacterTable({ ...atlas, rows: [] });
  expect(() => ordinaryClassFusion(P, P, [0, 1, 2, 3, 3])).toThrow(/fiber|power|size/);
});

it('handles the unit group and supplied nonunit powers at arbitrary integer exponents', () => {
  const one = ordinaryCharacterTable({
    order: 1,
    columns: [{ label: 'e', order: 1, centralizer: 1 }],
    rows: [{ label: 'id', values: [1] }],
  });
  expect(ordinaryClassFusion(one, one, [0]).induce(one.constant(z)).degree.equals(z)).toBe(true);
  // C4 without its square map. Inverse is visible, other powers need data.
  const c4 = {
    order: 4,
    columns: [1, 4, 2, 4].map((order, i) => ({ order, label: 'g' + i, centralizer: 4 })),
    rows: [0, 1, 2, 3].map((i) => ({
      label: 'x' + i,
      values: [0, 1, 2, 3].map((j) => C.rootOfUnity(4, i * j)),
    })),
  };
  expect(() => ordinaryCharacterTable(c4).power(1, 2)).toThrow(/undetermined/);
  const T = ordinaryCharacterTable({ ...c4, powerMaps: [{ exponent: 2, images: [0, 2, 0, 2] }] });
  expect(T.power(3, -2)).toBe(2n);
  expect(T.power(3, -1)).toBe(1n);
  expect(T.power(1, 2n ** 128n)).toBe(0n);
  expect(T.power(1, 2n ** 128n + 2n)).toBe(2n);
});
