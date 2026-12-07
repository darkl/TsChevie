import { expect, it, vi } from 'vitest';
import { bigInverse, multiply, toBig, toNumbers, transpose } from '../src/algebra/Matrix.js';
import * as kernel from '../src/unipotent/green/GreenKernel.js';
import * as api from '../src/index.js';
import { readFixture } from './fixtures/FixtureIO.ts';
import {
  verifyDeligneLusztigGLInventory,
  verifyDeligneLusztigGLRow,
} from './fixtures/verify-deligne-lusztig-gl.ts';

const fixture = readFixture(
  'deligne-lusztig-gl.json',
  new URL('./fixtures/oracles/deligne-lusztig-gl.json', import.meta.url),
);
it('pins exact full-class descent oracles and their independent construction', () => {
  verifyDeligneLusztigGLInventory(fixture);
});
for (const c of fixture.cases) {
  for (const [row, partition] of c.torusPartitions.entries()) {
    it(`GL${c.dimension} torus ${partition}: every stored full-class polynomial and class count`, () => {
      verifyDeligneLusztigGLRow(api, c, row);
    });
  }
}

it('gives non-unipotent GL2(3) values and the complete eight-class mass', () => {
  const split = api.deligneLusztigCharacter(api.rootdatum('gl', 2));
  const elliptic = api.deligneLusztigCharacter(api.rootdatum('gl', 2), [0]);
  const distinct = [
    { degree: 1, partition: [1] },
    { degree: 1, partition: [1] },
  ];
  const irreducible = [{ degree: 2, partition: [1] }];
  expect(split.value(distinct).toString()).toBe('2');
  expect(elliptic.value(distinct).toString()).toBe('0');
  expect(split.value(irreducible).toString()).toBe('0');
  expect(elliptic.value(irreducible).toString()).toBe('2');
  const numeric = split.specialize(3);
  expect(numeric.classTypes.reduce((n, c) => n + c.classMultiplicity, 0n)).toBe(8n);
  expect(numeric.classTypes.reduce((n, c) => n + c.classMultiplicity * c.classSize, 0n)).toBe(48n);
  expect(numeric.value(distinct)).toBe(2n);
  expect(() => split.specialize(2).value(distinct)).toThrow(/realiz/);
});

for (const n of [2, 3, 4, 5]) {
  for (const field of [2, 3, 4]) {
    it(`GL${n}(${field}): every class contributes to mass and full scalar products`, () => {
      const c = fixture.cases.find((record) => record.dimension === n)!;
      const functions = c.torusWords.map((word) =>
        api.deligneLusztigCharacter(api.rootdatum('gl', n), word),
      );
      const tables = functions.map((f) => f.specialize(field));
      const order = functions[0].groupOrder.evaluate(field).toBigInt();
      const classes = tables[0].classTypes;
      expect(classes.reduce((sum, cl) => sum + cl.classMultiplicity * cl.classSize, 0n)).toBe(
        order,
      );

      for (const [i, first] of functions.entries()) {
        for (const [j, second] of functions.entries()) {
          const numerator = classes.reduce(
            (sum, cl, k) =>
              sum + cl.classMultiplicity * cl.classSize * tables[i].values[k] * tables[j].values[k],
            0n,
          );
          expect(numerator % order).toBe(0n);
          expect(numerator / order).toBe(first.scalarProduct(second));
          if (i !== j) {
            expect(first.scalarProduct(second)).toBe(0n);
          }
        }
      }
    });
  }
}

it('recovers every stored ordinary Green row on central unipotent classes', () => {
  for (const c of fixture.cases.filter((record) => record.dimension <= 5)) {
    const G = api.rootdatum('gl', c.dimension);
    const green = api.greenTable(G);
    const partitions = c.characterPartitions;
    for (const [row, word] of c.torusWords.entries()) {
      const f = api.deligneLusztigCharacter(G, word);
      for (const [column, partition] of partitions.entries()) {
        expect(f.value([{ degree: 1, partition }]).toJSON()).toEqual(
          green.scalar[row][column].toJSON(),
        );
      }
    }
  }
});

it('certifies transported natural lattices, reordered roots and an explicit identity coset', () => {
  const original = api.rootdatum('gl', 4);
  const change = [
    [1, 2, 0, 0],
    [0, 1, 0, 0],
    [0, 0, 1, 3],
    [0, 0, 0, 1],
  ];
  const order = [2, 0, 1];
  const G = new api.RootDatum(
    multiply(
      order.map((i) => original.simpleroots[i]),
      change,
    ),
    multiply(
      order.map((i) => original.simplecoroots[i]),
      transpose(toNumbers(bigInverse(toBig(change)))),
    ),
  );
  const coset = api.spets(G);
  const f = api.deligneLusztigCharacter(coset, [order.indexOf(0), order.indexOf(1)]);
  const canonical = api.deligneLusztigCharacter(original, [0, 1]);
  expect(f.group).toBe(G);
  expect(f.coset).toBe(coset);
  expect(f.torus.simpleroots).toEqual([]);
  expect(f.torus.rank).toBe(G.rank);
  expect(f.torusCoset.F).toEqual(api.lusztigInduction(coset, [], [1, 2]).leviCoset.F);
  expect(f.decomposition).toEqual(canonical.decomposition);
  expect(f.values.map((p) => p.toJSON())).toEqual(canonical.values.map((p) => p.toJSON()));
  expect(f.specialize(3).coset).toBe(coset);
});

it('normalizes primary order and freezes class records without conflating distinct polynomials', () => {
  const f = api.deligneLusztigCharacter(api.rootdatum('gl', 6), [0]);
  const first = [
    { degree: 2, partition: [1] },
    { degree: 1, partition: [1, 2, 1] },
  ];
  const second = [
    { degree: 1, partition: [2, 1, 1] },
    { degree: 2, partition: [1] },
  ];
  expect(f.value(first).toJSON()).toEqual(f.value(second).toJSON());
  expect(f.classInfo(first)).toEqual(f.classInfo(second));
  const info = f.classInfo(first);
  expect(
    Object.isFrozen(info) &&
      Object.isFrozen(info.parameter) &&
      Object.isFrozen(info.parameter[0].partition),
  ).toBe(true);
  expect(Object.isFrozen(f.classTypes) && Object.isFrozen(f.values)).toBe(true);
  expect(f.values).toBe(f.values);
  const numeric = f.specialize(4);
  expect(
    Object.isFrozen(numeric) &&
      Object.isFrozen(numeric.classTypes) &&
      Object.isFrozen(numeric.values),
  ).toBe(true);
});

it('keeps the decomposition, scalar product and class metadata independent of Green construction', () => {
  const spy = vi.spyOn(kernel, 'greenFactorization').mockImplementation(() => {
    throw new Error('Green construction');
  });
  try {
    const f = api.deligneLusztigCharacter(api.rootdatum('gl', 7), [0]);
    expect(f.decomposition.length).toBe(15);
    expect(f.scalarProduct(f)).toBe(240n);
    expect(f.classInfo([{ degree: 7, partition: [1] }]).name).toBe('7:[1]');
    expect(f.classTypes.length).toBeGreaterThan(100);
    expect(spy).not.toHaveBeenCalled();
  } finally {
    spy.mockRestore();
  }
});

it('rejects other isogenies, nontrivial Frobenius, malformed types, words and fields', () => {
  for (const G of [
    api.rootdatum('sl', 3),
    api.rootdatum('pgl', 3).product(api.rootdatum('gl', 1)),
    api.rootdatum('sl', 3).product(api.rootdatum('gl', 1)),
    api.rootdatum('sp', 4),
  ]) {
    expect(() => api.deligneLusztigCharacter(G)).toThrow(/certified split GL/);
  }
  const G = api.rootdatum('gl', 3);
  expect(() =>
    api.deligneLusztigCharacter(
      api.spets(G, [
        [0, 0, -1],
        [0, -1, 0],
        [-1, 0, 0],
      ]),
    ),
  ).toThrow(/certified split GL/);
  expect(() => api.deligneLusztigCharacter(G, [2])).toThrow();
  const f = api.deligneLusztigCharacter(G);
  for (const parameter of [
    [],
    [{ degree: 0, partition: [3] }],
    [{ degree: 1, partition: [0, 3] }],
    [{ degree: 1, partition: [2] }],
    [{ degree: 1.5, partition: [2] }],
  ]) {
    expect(() => f.value(parameter)).toThrow(RangeError);
    expect(() => f.classInfo(parameter)).toThrow(RangeError);
  }
  expect(() => f.specialize(6)).toThrow(RangeError);
  expect(() => f.scalarProduct(api.deligneLusztigCharacter(api.rootdatum('gl', 2)))).toThrow(
    /dimension/,
  );
});
