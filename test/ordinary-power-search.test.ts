import { expect, it } from 'vitest';
import {
  CyclotomicNumber as C,
  ordinaryCharacterTable as table,
  possibleOrdinaryPowerMaps as powers,
} from '../src/characters/index.js';
import {
  alternatingFour,
  atlas,
  dihedralProduct,
  sixteen,
  sixteenNames as names,
  sixteenPositions as positions,
} from './fixtures/OrdinaryTables.js';

it('finds all four label-sensitive square maps on the shared partial C16 table', () => {
  const T = sixteen(false, false);
  const result = powers(T, 2n);
  expect(result.complete).toBe(true);
  expect(result.status).toBe('ambiguous');
  expect(result.exponent).toBe(2n);
  expect(result.limit).toBeUndefined();
  expect(result.maps).toHaveLength(4);
  expect(T.knownPower(names[1], 2)).toBeUndefined();
  expect(result.entry(names[1])).toEqual({
    status: 'ambiguous',
    images: positions.filter((j) => j % 4 === 2).map((j) => T.column(names[j]).index),
    forced: undefined,
  });
  const c8 = T.column(names[8]).index;
  expect(result.entry(T.column(names[4]).index)).toEqual({
    status: 'forced',
    forced: c8,
    images: [c8],
  });
  // Transport the actual squaring law by each class relabeling on the
  // order-eight elements. The four possibilities are correlated whole maps.
  for (const b of [1, 3, 5, 7]) {
    const relabel = (j: number): number => (j % 4 === 2 ? (b * j) % 16 : j);
    const expected = positions.map((j) => T.column(names[relabel((2 * relabel(j)) % 16)]).index);
    expect(result.maps).toContainEqual(expected);
  }
  const prior = powers(T, 2, {
    partial: positions.map((j) => (j === 1 ? [names[10], names[2], names[2]] : undefined)),
  });
  expect(prior.maps).toHaveLength(2);
  expect(prior.entry(names[1]).images).toEqual([
    T.column(names[10]).index,
    T.column(names[2]).index,
  ]);
  expect(
    Object.isFrozen(result) && Object.isFrozen(result.maps) && Object.isFrozen(result.maps[0]),
  ).toBe(true);
  expect(Object.isFrozen(prior.entry(names[1]).images)).toBe(true);
  expect(() => prior.entry('missing')).toThrow(RangeError);
});

it('respects both supplied squares and independently determining faithful rows', () => {
  for (const T of [sixteen(true, false), sixteen(false, true)]) {
    const result = powers(T, 2);
    expect(result.status).toBe('unique');
    expect(result.maps).toEqual([positions.map((j) => T.column(names[(2 * j) % 16]).index)]);
    expect(result.entry(names[1]).forced).toBe(T.column(names[2]).index);
    const wrong = powers(T, 2, { partial: positions.map((j) => (j === 1 ? names[6] : undefined)) });
    expect(wrong).toMatchObject({ status: 'inconsistent', complete: true, maps: [] });
    expect(wrong.entry(names[1])).toEqual({
      status: 'inconsistent',
      images: [],
      forced: undefined,
    });
  }
});

it('recovers the ordered ATLAS A5 prime maps from the character rows alone', () => {
  const T = table({ ...atlas, powerMaps: [] });
  for (const map of atlas.powerMaps ?? []) {
    const result = powers(T, map.exponent);
    expect(result.status).toBe('unique');
    expect(result.maps).toEqual([map.images.map((i) => T.column(i).index)]);
    expect(
      table({ ...atlas, powerMaps: [{ exponent: map.exponent, images: result.maps[0] }] }).powerMap(
        map.exponent,
      ),
    ).toEqual(result.maps[0]);
  }
  expect(powers(table(alternatingFour()), 2).maps).toEqual([[0n, 0n, 3n, 2n]]);
  expect(powers(table(alternatingFour()), 3).maps).toEqual([[0n, 1n, 0n, 0n]]);
});

it('separates order-six squares by the nonreal degree-three row on A4 × C3', () => {
  // The two possible central columns have equal size and order. The tensor
  // product of the tetrahedral character with a faithful C3 row separates them.
  const T = table({
    order: 36,
    columns: Array.from({ length: 12 }, (_, j) => ({
      label: 'c' + j,
      order: [1, 2, 3, 3, 3, 6, 3, 3, 3, 6, 3, 3][j],
      classSize: [1, 3, 4, 4][j % 4],
    })),
    rows: [
      {
        label: 'X',
        values: [0, 1, 2].flatMap((k) => [3, -1, 0, 0].map((x) => C.rootOfUnity(3, k).mul(x))),
      },
    ],
    powerMaps: [{ exponent: -1, images: [0, 1, 3, 2, 8, 9, 11, 10, 4, 5, 7, 6] }],
  });
  const result = powers(T, 2, { maxNodes: 1 });
  expect(result.status).toBe('unique');
  expect(result.maps).toEqual([[0n, 0n, 3n, 2n, 8n, 8n, 11n, 10n, 4n, 4n, 7n, 6n]]);
  expect(result.entry('c5').forced).toBe(8n);
  expect(T.knownPower('c5', 2)).toBeUndefined();
});

it('detects an impossible supplied square by cyclic tensor symmetrisation on D8 × C2', () => {
  // The dihedral degree-two character is inflated from the first factor.
  // Sending both order-four classes to the second involution passes the
  // congruence modulo two but gives the exterior square trivial coefficient -1/2.
  const data = dihedralProduct();
  const wrong = [0, 0, 5, 0, 0, 0, 0, 5, 0, 0];
  const bad = table({ ...data, powerMaps: [{ exponent: 2, images: wrong }] });
  expect(powers(bad, 2)).toMatchObject({ complete: true, status: 'inconsistent', maps: [] });
  const good = powers(table(data), 2);
  expect(good.maps).toContainEqual([0n, 0n, 1n, 0n, 0n, 0n, 0n, 1n, 0n, 0n]);
  expect(good.maps).not.toContainEqual(wrong.map(BigInt));
});

it('requires coprime powers to permute classes with consistent iterates', () => {
  const data = {
    order: 5,
    columns: [1, 5, 5, 5, 5].map((order, i) => ({ label: 'z' + i, order, classSize: 1 })),
    rows: [],
  };
  const T = table(data);
  // Any labeling of the four generators gives a 4-cycle for squaring.
  const all = powers(T, 2);
  expect(all.complete).toBe(true);
  expect(all.maps).toHaveLength(6);
  for (const m of all.maps) {
    let j = 1;
    const orbit = new Set<number>();
    for (let i = 0; i < 4; i++) {
      orbit.add(j);
      j = Number(m[j]);
    }
    expect([orbit.size, j]).toEqual([4, 1]);
    const replay = table({ ...data, powerMaps: [{ exponent: 2, images: m }] });
    expect(powers(replay, 2).maps).toEqual([m]);
  }
  // Two transpositions are a permutation, but g^4 cannot equal g for
  // a generator of C5. The same obstruction applies to a supplied map.
  const twoPairs = [0, 2, 1, 4, 3];
  expect(powers(T, 2, { partial: twoPairs }).status).toBe('inconsistent');
  expect(() => table({ ...data, powerMaps: [{ exponent: 2, images: twoPairs }] })).toThrow(
    /orbit/i,
  );
});

it('checks signed power cycles only at orders preserved by the power', () => {
  // On C14 raising to -12 is squaring. The involution dies, every
  // generator enters an order-seven class, and 2 has order three mod 7.
  const indices = Array.from({ length: 14 }, (_, i) => i);
  const images = indices.map((i) => (2 * i) % 14);
  const T = table({
    order: 14,
    columns: indices.map((i) => ({
      label: 'x' + i,
      order: [1, 2, 7, 14].find((n) => (i * n) % 14 === 0) ?? 0,
      classSize: 1,
    })),
    rows: [],
    powerMaps: [{ exponent: -12, images }],
  });
  expect(T.powerMap(2)).toEqual(images.map(BigInt));
  expect(powers(T, 2).maps).toEqual([images.map(BigInt)]);
});

it('respects the cyclic normalizer action on the three rotation classes of D14', () => {
  const T = table({
    order: 14,
    columns: [
      { label: 'e', order: 1, classSize: 1 },
      { label: 't', order: 2, classSize: 7 },
      ...['a', 'b', 'c'].map((label) => ({ label, order: 7, classSize: 2 })),
    ],
    rows: [],
  });
  // The classes are inverse pairs among the nonzero residues modulo seven.
  // Squaring has order three on these pairs. Both orientations are possible.
  const result = powers(T, 2, { maxNodes: 3 });
  expect(result.complete).toBe(true);
  expect(result.maps).toEqual([
    [0n, 0n, 3n, 4n, 2n],
    [0n, 0n, 4n, 2n, 3n],
  ]);
});

it('composes smaller supplied powers after reduction modulo the class order', () => {
  const columns = Array.from({ length: 11 }, (_, i) => ({
    label: 'r' + i,
    order: i === 0 ? 1 : 11,
    classSize: 1,
  }));
  const T = table({
    order: 11,
    columns,
    rows: [],
    powerMaps: [{ exponent: 2, images: columns.map((_, j) => (2 * j) % 11) }],
  });
  // 19 reduces to 2^3 modulo 11. No character rows separate the generators.
  expect(T.knownPower('r1', 19)).toBeUndefined();
  const result = powers(T, 19, { maxNodes: 1 });
  expect(result.status).toBe('unique');
  expect(result.maps).toEqual([columns.map((_, j) => BigInt((19 * j) % 11))]);
  // There is no supplied third or fourth power. Nonetheless 31² ≡ 2²,
  // so both paths to the same residue must have the same image.
  expect(powers(T, 31).maps).toEqual([columns.map((_, j) => BigInt((31 * j) % 11))]);
});

it('uses Galois conjugation without expanding an enormous coprime tensor power', () => {
  const T = table(atlas);
  const p = 1000000007n;
  expect(powers(T, p).maps).toEqual([T.powerMap(p)]);
});

it('reports interruption separately from contradictions and enforces exact inputs', () => {
  const T = sixteen(false, false);
  for (const options of [{ maxNodes: 0 }, { maxWork: 1 }, { maxResults: 1n }]) {
    const r = powers(T, 2, options);
    expect(r.status).toBe('incomplete');
    expect(r.complete).toBe(false);
    expect(r.limit).toBe(Object.keys(options)[0]);
    expect(r.entry(names[1]).status).toBe('incomplete');
    expect(r.entry(names[1]).forced).toBeUndefined();
    expect(r.entry(names[4]).forced).toBeUndefined();
  }
  const one = powers(T, 2, { maxResults: 1n });
  expect(one.maps).toHaveLength(1);
  expect(one.entry(names[1]).images).toHaveLength(1);
  const all = powers(T, 2, { maxResults: 4 });
  expect(all.complete).toBe(true);
  expect(powers(T, 2, { maxWork: all.work - 1n }).limit).toBe('maxWork');
  expect(powers(T, 2, { maxWork: all.work }).maps).toEqual(all.maps);
  for (const p of [0, 1, -3n, 4, 9n, 2.5, Number.MAX_SAFE_INTEGER + 1]) {
    expect(() => powers(T, p)).toThrow(RangeError);
  }
  expect(() => powers(T, 2, { maxNodes: -1n })).toThrow(RangeError);
  expect(() => powers(T, 2, { partial: [0] })).toThrow(RangeError);
  expect(() => powers(T, 2, { partial: positions.map(() => ['?']) })).toThrow(RangeError);
});
