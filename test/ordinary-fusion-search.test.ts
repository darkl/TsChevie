import { expect, it } from 'vitest';
import {
  CyclotomicNumber as C,
  ordinaryCharacterTable as table,
  ordinaryClassFusion,
  possibleOrdinaryClassFusions as search,
  type OrdinaryCharacterTable,
  type OrdinaryCharacterTableInput,
} from '../src/characters/index.js';
import { alternatingFour, atlas, cyclicThree, elementaryEight } from './fixtures/OrdinaryTables.js';

it('keeps both C3 orientations in A4 and exposes the exact branching on each map', () => {
  const H = table(cyclicThree());
  const G = table(alternatingFour());
  const result = search(H, G);
  expect(result.complete).toBe(true);
  expect(result.limit).toBeUndefined();
  expect(result.fusions.map((f) => f.images)).toEqual([
    [2n, 0n, 3n],
    [3n, 0n, 2n],
  ]);
  for (const f of result.fusions) {
    let label = 'bar';
    if (f.image('g') === 2n) {
      label = 'omega';
    }
    expect(
      f
        .induce(H.character('lambda'))
        .decompose()
        .map((t) => t.label),
    ).toEqual([label, 'V']);
    expect(f.restrict(G.character(label)).multiplicity('lambda').toBigInt()).toBe(1n);
  }
  const partial = [undefined, 0n, '3A'];
  const chosen = search(H, G, { partial });
  partial[2] = '3B';
  expect(chosen.complete).toBe(true);
  expect(chosen.fusions.map((f) => f.images)).toEqual([[3n, 0n, 2n]]);
  expect(Object.isFrozen(result) && Object.isFrozen(result.fusions)).toBe(true);
  expect(Object.isFrozen(chosen.fusions[0].images)).toBe(true);
  const allow = search(H, G, { partial: [['3B', '3A', 2], '1A', undefined] });
  expect(allow.fusions.map((f) => f.images)).toEqual(result.fusions.map((f) => f.images));
});

it('distinguishes absence of a compatible fusion from invalid input and unfinished search', () => {
  const H = table(cyclicThree());
  const G = table(alternatingFour());
  const A5 = table(atlas);
  // The two order-three classes merge under the point stabilizer A4 < A5.
  expect(search(G, A5, { maxNodes: 1 }).fusions.map((f) => f.images)).toEqual([[0n, 1n, 2n, 2n]]);
  for (const r of [
    search(G, H),
    search(A5, G),
    search(H, G, { partial: [3, 0, 3] }),
    search(H, G, { partial: [0, 0, 2] }),
    search(H, G, { partial: [[], undefined, undefined] }),
    search(G, A5, { partial: [0, 1, 2, 4] }),
  ]) {
    expect(r.complete).toBe(true);
    expect(r.fusions).toEqual([]);
    expect(r.limit).toBeUndefined();
  }
  for (const partial of [[0], ['3A', 'missing', '3B'], [0, 1, [2, 4]], [1.2, 0, 3]]) {
    expect(() => search(H, G, { partial })).toThrow(RangeError);
  }
  for (const bound of [-1n, Number.MAX_SAFE_INTEGER + 1, 0.5]) {
    expect(() => search(H, G, { maxNodes: bound })).toThrow(RangeError);
    expect(() => search(H, G, { maxResults: bound })).toThrow(RangeError);
    expect(() => search(H, G, { maxWork: bound })).toThrow(RangeError);
  }
  expect(search(H, G, { maxNodes: 0n })).toMatchObject({
    complete: false,
    limit: 'maxNodes',
    nodes: 0n,
    fusions: [],
  });
  expect(search(H, G, { maxWork: 1 })).toMatchObject({
    complete: false,
    limit: 'maxWork',
    fusions: [],
  });
  expect(search(H, G, { maxResults: 0 })).toMatchObject({
    complete: false,
    limit: 'maxResults',
    fusions: [],
  });
  const prefix = search(H, G, { maxResults: 1n });
  expect(prefix.complete).toBe(false);
  expect(prefix.limit).toBe('maxResults');
  expect(prefix.fusions.map((f) => f.images)).toEqual([[2n, 0n, 3n]]);
  expect(search(H, G, { maxResults: 2 }).complete).toBe(true);
  expect(search(H, G, { maxNodes: 2 })).toMatchObject({
    complete: false,
    limit: 'maxNodes',
    nodes: 2n,
  });
  const full = search(H, G);
  expect(search(H, G, { maxWork: full.work })).toEqual(full);
  expect(search(H, G, { maxWork: full.work - 1n })).toMatchObject({
    complete: false,
    limit: 'maxWork',
  });
});

/** Cycle types of S4 with all irreducible rows intentionally omitted. */
function symmetricFour(): OrdinaryCharacterTableInput {
  return {
    order: 24,
    columns: [
      { label: 'e', order: 1, classSize: 1 },
      { label: 't', order: 2, classSize: 6 },
      { label: 'd', order: 2, classSize: 3 },
      { label: '3', order: 3, classSize: 8 },
      { label: '4', order: 4, classSize: 6 },
    ],
    rows: [],
  };
}

it('checks a known power against available evidence on the opposite axis', () => {
  // C4 has a unique involution. In C4 × C2 write j+4k for (g^j,h^k).
  const H = table({
    order: 4,
    columns: [1, 4, 2, 4].map((order, j) => ({ order, label: String(j), classSize: 1 })),
    rows: [],
  });
  const data: OrdinaryCharacterTableInput = {
    order: 8,
    columns: [1, 4, 2, 4, 2, 4, 2, 4].map((order, j) => ({
      order,
      label: String(j),
      classSize: 1,
    })),
    rows: [],
  };
  const powers = [{ exponent: 2, images: [0, 2, 0, 2, 0, 2, 0, 2] }];
  const G = table({ ...data, powerMaps: powers });
  // Missing square data on H cannot excuse omitting the square of g in G.
  expect(H.knownPower(1, 2)).toBeUndefined();
  expect(() => ordinaryClassFusion(H, G, [0, 1, 4, 3])).toThrow(/power/);
  expect(search(H, G, { partial: [0, 1, undefined, 3] }).fusions.map((f) => f.images)).toEqual([
    [0n, 1n, 2n, 3n],
  ]);

  // Conversely, on the target with no square map the second sign must
  // still be +1 on squares, even without all irreducible rows.
  const sign = { label: 'sign', values: [1, 1, 1, 1, -1, -1, -1, -1] };
  const partial = table({ ...data, rows: [sign] });
  const swap = [0, 1, 4, 3, 2, 5, 6, 7];
  expect(search(G, partial, { partial: swap }).fusions).toEqual([]);
  expect(() => ordinaryClassFusion(G, partial, swap)).toThrow(/power/);
  expect(() =>
    table({
      ...data,
      rows: [sign],
      powerMaps: [{ exponent: 2, images: [0, 4, 0, 4, 0, 4, 0, 4] }],
    }),
  ).toThrow(/power/i);
});

it('prunes incompatible centralizers without branching on involutions', () => {
  // In S4 only the three double transpositions have centralizer divisible by eight.
  const E = table({ ...elementaryEight(), rows: [] });
  const S4 = table(symmetricFour());
  expect(search(E, S4, { maxNodes: 1 })).toMatchObject({ complete: true, fusions: [], nodes: 1n });
});

it('checks both induction and restriction with incomplete data, including the implicit trivial row', () => {
  const H = table({
    order: 4,
    columns: [1, 2, 2, 2].map((order, i) => ({ label: 'v' + i, order, classSize: 1 })),
    rows: [],
  });
  const G = table(symmetricFour());
  // The Klein four subgroups of S4 consist of all double transpositions or
  // two disjoint transpositions and their product. Odd counts t are impossible:
  // the permutation character has norm 6 - 3t + 3t²/4.
  expect(() => ordinaryClassFusion(H, G, [0, 1, 2, 2])).toThrow(/Induction/);
  const result = search(H, G);
  expect(result.complete).toBe(true);
  expect(result.fusions.map((f) => f.images)).toEqual([
    [0n, 1n, 1n, 2n],
    [0n, 1n, 2n, 1n],
    [0n, 2n, 1n, 1n],
    [0n, 2n, 2n, 2n],
  ]);
  expect(
    result.fusions.map((f) => f.induce(H.constant(1)).values.map((x) => x.toBigInt())),
  ).toEqual([...Array<bigint[]>(3).fill([6n, 2n, 2n, 0n, 0n]), [6n, 0n, 6n, 0n, 0n]]);
  const S = table({ ...elementaryEight(), rows: [] });
  const T = table(elementaryEight());
  const transposition = [0, 2, 1, 3, 4, 5, 6, 7];
  expect(search(S, S, { partial: transposition }).fusions).toHaveLength(1);
  // With all rows supplied a permutation of the underlying set must be linear.
  expect(search(T, T, { partial: transposition }).fusions).toHaveLength(0);
});

it('propagates linear restrictions and injectivity before enumerating all completions', () => {
  const E = table(elementaryEight());
  // Fix the first two basis vectors. The last can be any of the four
  // vectors outside their plane, with all other images then determined.
  const result = search(E, E, {
    partial: [undefined, 1, 2, undefined, undefined, undefined, undefined, undefined],
    maxNodes: 5,
  });
  expect(result.complete).toBe(true);
  expect(result.fusions.map((f) => f.images)).toEqual(
    [4, 5, 6, 7].map((k) => [
      0n,
      1n,
      2n,
      3n,
      BigInt(k),
      BigInt(k ^ 1),
      BigInt(k ^ 2),
      BigInt(k ^ 3),
    ]),
  );
});

it('uses unit powers detected by cyclotomic rows even without supplied maps', () => {
  const indices = Array.from({ length: 11 }, (_, j) => j);
  const T = table({
    order: 11,
    columns: indices.map((j) => ({ label: 'u' + j, order: j === 0 ? 1 : 11, classSize: 1 })),
    rows: [{ label: 'faithful', values: indices.map((j) => C.rootOfUnity(11, j)) }],
  });
  // Both f and f - id permute F11. This preserves inversion and makes the
  // pulled-back row orthogonal to the known row, yet f(2) differs from 2f(1).
  const f = [0, 2, 5, 7, 10, 3, 8, 1, 4, 6, 9];
  expect(new Set(f.map((j, i) => (j + 11 - i) % 11)).size).toBe(11);
  expect(T.knownPower(1, 2)).toBe(2n);
  expect(() => ordinaryClassFusion(T, T, f)).toThrow(/power/);
  const choices = search(T, T, { maxNodes: 11 });
  expect(choices.complete).toBe(true);
  expect(choices.fusions.map((m) => m.images)).toEqual(
    indices.slice(1).map((k) => indices.map((j) => BigInt((k * j) % 11))),
  );
});

it('combines the independent unit actions modulo eight and three', () => {
  const indices = Array.from({ length: 24 }, (_, j) => j);
  const T = table({
    order: 24,
    columns: indices.map((j) => ({
      label: 'a' + j,
      classSize: 1,
      order: [1, 2, 3, 4, 6, 8, 12, 24].find((d) => (j * d) % 24 === 0) ?? 0,
    })),
    rows: [{ label: 'z', values: indices.map((j) => C.rootOfUnity(24, j)) }],
  });
  // Fix one generator and all non-generators. The remaining seven labels
  // follow by the order-eight, noncyclic unit group of Z/24.
  const partial = indices.map((j) => (j !== 1 && T.column(j).order === 24n ? undefined : j));
  const r = search(T, T, { partial, maxNodes: 1 });
  expect(r.complete).toBe(true);
  expect(r.fusions.map((m) => m.images)).toEqual([indices.map(BigInt)]);
});

it('checks a fixed map within a linear budget and stops before a large open scan', () => {
  const indices = Array.from({ length: 128 }, (_, i) => i);
  const E = table({
    order: 128,
    columns: indices.map((i) => ({ label: 'v' + i, order: i === 0 ? 1 : 2, classSize: 1 })),
    rows: [],
  });
  const maxWork = 4096;
  expect(search(E, E, { maxWork })).toMatchObject({
    complete: false,
    limit: 'maxWork',
    fusions: [],
  });
  const prescribed = search(E, E, { partial: indices, maxWork });
  expect(prescribed.complete).toBe(true);
  expect(prescribed.fusions[0].images).toEqual(indices.map(BigInt));
});

it('propagates a supplied power cycle even with no characters and a tight node bound', () => {
  const indices = Array.from({ length: 7 }, (_, i) => i);
  const C7 = table({
    order: 7,
    columns: indices.map((i) => ({ label: 'x' + i, order: i === 0 ? 1 : 7, classSize: 1 })),
    rows: [],
    powerMaps: [{ exponent: 3, images: indices.map((i) => (3 * i) % 7) }],
  });
  const result = search(C7, C7, { maxNodes: 7 });
  expect(result.complete).toBe(true);
  expect(result.fusions.map((f) => f.images)).toEqual(
    indices.slice(1).map((k) => indices.map((i) => BigInt((i * k) % 7))),
  );
  const contradiction = search(C7, C7, {
    partial: [0, 1, undefined, 4, undefined, undefined, undefined],
    maxNodes: 1,
  });
  expect(contradiction).toMatchObject({ complete: true, fusions: [] });
});

// Keep the opaque labels independent of both order and column index.
const positions = [7, 4, 6, 15, 1, 9, 12, 11, 0, 10, 8, 13, 5, 3, 14, 2];
const names = 'QBTYOSAGEINKJLRP';
/** C16 with known odd powers and fourth power, and one optional faithful row. */
function sixteen(square: boolean, faithful: boolean): OrdinaryCharacterTable {
  const rows: OrdinaryCharacterTableInput['rows'][number][] = [0, 1, 2, 3].map((k) => ({
    label: 'i' + k,
    values: positions.map((j) => C.rootOfUnity(4, k * j)),
  }));
  if (faithful) {
    rows.push({ label: 'faithful', values: positions.map((j) => C.rootOfUnity(16, j)) });
  }
  const powers = [1, 3, 5, 7, 9, 11, 13, 15, 4];
  if (square) {
    powers.push(2);
  }
  return table({
    order: 16,
    columns: positions.map((j) => ({
      label: names[j],
      order: j === 0 ? 1 : 16 / (j & -j),
      centralizer: 16,
    })),
    rows,
    powerMaps: powers.map((k) => ({
      exponent: k,
      images: positions.map((j) => names[(k * j) % 16]),
    })),
  });
}

it('preserves the four compatible C16 relabelings until a faithful row distinguishes them', () => {
  const partial = positions.map((j) => (j % 4 === 2 ? undefined : names[j]));
  for (const faithful of [false, true]) {
    const H = sixteen(true, faithful),
      G = sixteen(false, faithful);
    const result = search(H, G, { partial, maxNodes: 5 });
    expect(result.complete).toBe(true);
    const squares = (j: number): string[] =>
      result.fusions.map((f) => G.column(f.image(H.power(names[j], 2))).label);
    const expected = [names[2]];
    if (!faithful) {
      expected.push(names[6], names[10], names[14]);
    }
    expect(squares(1).sort()).toEqual(expected.sort());
    expect([...new Set(squares(4))]).toEqual([names[8]]);
    for (const f of result.fusions) {
      const b = positions[Number(f.image(names[2]))] / 2;
      expect(f.images).toEqual(
        positions.map((j) => G.column(names[j % 4 === 2 ? (j * b) % 16 : j]).index),
      );
    }
  }
});
