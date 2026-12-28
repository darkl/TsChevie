import { expect, it } from 'vitest';
import * as api from '../src/index.js';
import * as hecke from '../src/hecke/index.js';
import { commonRootParameter } from '../src/hecke/characters/SplittingRoot.js';

const P = api.MultivariateLaurentPolynomial;

it('recognizes the native root after exact cancellation of polynomial common factors', () => {
  const x = P.variable('x');
  const y = P.variable('y');
  const common = x.add(y);
  const H = algebra(common.mul(x.pow(2)), common.mul(y.pow(2)).neg());
  expect(commonRootParameter(H.parameters[0], undefined)?.equals(common.mul(x).mul(y))).toBe(true);
  const scaled = algebra(common.mul(x.pow(2)).mul(-9), common.mul(y.pow(2)).mul(4));
  expect(
    commonRootParameter(scaled.parameters[0], undefined)?.equals(common.mul(x).mul(y).mul(-6)),
  ).toBe(true);
  const proportional = algebra(common, common.neg());
  expect(commonRootParameter(proportional.parameters[0], undefined)?.equals(common)).toBe(true);
  const nonsquare = algebra(common.mul(x.pow(2)).mul(2), common.mul(y.pow(2)).neg());
  expect(commonRootParameter(nonsquare.parameters[0], undefined)).toBeUndefined();
});

it('evaluates root-free E7 entries at formal q before a splitting root is supplied', () => {
  const table = api.heckeCharacterTable(new api.HeckeAlgebra(new api.Coxeter('E', 7)));
  const q = P.variable('q');
  expect(table.value(0, 0).equals(1)).toBe(true);
  expect(table.value(3, 31).equals(q.mul(6).sub(1))).toBe(true);
  expect(table.value(58, 31).equals(q.sub(1).mul(256))).toBe(true);
  expect(table.value(3, 31)).toBe(table.value(3, 31));
  expect(() => table.value(58, 30)).toThrow(/rootParameter|splitting/);
});

/** Put the common ordered roots into the seven Bourbaki generators. */
function algebra(a: api.MultivariateInput, b: api.MultivariateInput): api.HeckeAlgebra {
  return new api.HeckeAlgebra(
    new api.Coxeter('E', 7),
    Array.from({ length: 7 }, () => [a, b] as const),
  );
}

it('selects native E7 metadata without requiring the splitting root', () => {
  const table = api.heckeCharacterTable(new api.HeckeAlgebra(new api.Coxeter('E', 7)));
  expect(table).toBeInstanceOf(hecke.HeckeCharacterTable);
  expect(table.family).toBe('E7');
  expect(table.order).toBe(2903040n);
  expect(table.rowLabels).toHaveLength(60);
  expect(table.columnLabels).toHaveLength(60);
  expect(table.rowParameters[58]).toEqual({
    family: 'E7',
    kind: 'character',
    degree: 512,
    bInvariant: 12,
  });
  expect(table.rowParameters[59]).toEqual({
    family: 'E7',
    kind: 'character',
    degree: 512,
    bInvariant: 11,
  });
  expect(table.classWords[31]).toEqual([6]);
  expect(table.columnLabels[31]).toBe('A_1');
  expect(table.classWords[30]).toHaveLength(63);
  expect(table.classWords[54]).toEqual([6, 5, 4, 3, 2, 1, 0]);
  expect(table.columnParameters[54]).toEqual({
    family: 'E7',
    kind: 'class',
    name: 'E_7',
    order: 18,
  });
  expect(table.schurElements).toHaveLength(60);
  expect(() => table.values).toThrow(/rootParameter|splitting/);
});

it('retains both root signs on the ordered 512-dimensional labels', () => {
  const v = P.variable('v');
  const H = algebra(v.pow(2), -1);
  const positive = api.heckeCharacterTable(H, { rootParameter: v });
  const negative = api.heckeCharacterTable(H, { rootParameter: v.neg() });
  expect(positive.value(58, 54).equals(v.pow(7).neg())).toBe(true);
  expect(positive.value(59, 54).equals(v.pow(7))).toBe(true);
  expect(positive.value(58, 30).equals(v.pow(63).mul(512))).toBe(true);
  expect(negative.rowLabels).toEqual(positive.rowLabels);
  expect(negative.values.slice(0, 58)).toEqual(positive.values.slice(0, 58));
  expect(negative.values[58]).toEqual(positive.values[59]);
  expect(negative.values[59]).toEqual(positive.values[58]);
  expect(negative.schurElements).toEqual(positive.schurElements);
});

it('validates r squared equals -ab and preserves the native normalized default', () => {
  const v = P.variable('v');
  expect(
    () => api.heckeCharacterTable(algebra(v.pow(2), -1), { rootParameter: v.add(1) }).values,
  ).toThrow(/square|-ab/);
  expect(() =>
    api.heckeCharacterTable(algebra(v.pow(2), -1), { rootParameter: v.add(1) }).value(0, 0),
  ).toThrow(/square|-ab/);
  const native = api.heckeCharacterTable(algebra(v.neg(), v.pow(-1)));
  const explicit = api.heckeCharacterTable(algebra(v.neg(), v.pow(-1)), { rootParameter: -1 });
  expect(native.values).toEqual(explicit.values);
  expect(native.value(58, 54).equals(1)).toBe(true);
});

it('snapshots an explicit root choice before the caller changes the options', () => {
  const v = P.variable('v');
  const options = { rootParameter: v };
  const table = api.heckeCharacterTable(algebra(v.pow(2), -1), options);
  options.rootParameter = v.neg();
  expect(table.value(58, 30).equals(v.pow(63).mul(512))).toBe(true);
});

it('has the native Weyl specialization and exact row orthogonality', () => {
  const table = api.heckeCharacterTable(algebra(1, -1));
  const values = table.values.map((row) => row.map((p) => p.evaluate({}).toBigInt()));
  for (let i = 0; i < 60; i++) {
    expect(
      table.schurElement(i).evaluate({}).equals(new api.Rational(table.order, values[i][0])),
    ).toBe(true);
    for (let j = 0; j < 60; j++) {
      const inner = values[i].reduce(
        (sum, value, k) => sum + value * values[j][k] * table.classSizes[k],
        0n,
      );
      expect(inner).toBe(i === j ? table.order : 0n);
    }
  }
  expect(values[58][30]).toBe(512n);
  expect(values[59][30]).toBe(-512n);
});

it('checks all reflection traces against their Weyl eigenspace multiplicities', () => {
  const u = P.variable('u');
  const w = P.variable('w');
  const table = api.heckeCharacterTable(algebra(u.pow(2), w.pow(2).neg()), {
    rootParameter: u.mul(w),
  });
  const group = api.heckeCharacterTable(algebra(1, -1));
  for (let i = 0; i < 60; i++) {
    const d = group.value(i, 0).evaluate({}).toBigInt();
    const t = group.value(i, 31).evaluate({}).toBigInt();
    const expected = u
      .pow(2)
      .mul((d + t) / 2n)
      .sub(w.pow(2).mul((d - t) / 2n));
    expect(table.value(i, 31).equals(expected)).toBe(true);
  }
});

it('transports the exact native words to a reordered paired Cartan frame', () => {
  const W = new api.Coxeter('E', 7);
  const indices = [4, 1, 6, 0, 5, 3, 2];
  const reordered = new api.Coxeter(indices.map((i) => indices.map((j) => W.cartan[i][j])));
  const native = api.heckeCharacterTable(new api.HeckeAlgebra(W, 1));
  const table = api.heckeCharacterTable(new api.HeckeAlgebra(reordered, 1));
  const frame = reordered.cartantype[0][1];
  expect(table.classWords).toEqual(native.classWords.map((word) => word.map((s) => frame[s])));
  expect(table.values).toEqual(native.values);
  expect(Object.isFrozen(table.values[58])).toBe(true);
});
