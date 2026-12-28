import { expect, it } from 'vitest';
import * as api from '../src/index.js';
import * as hecke from '../src/hecke/index.js';
import { lcm } from '../src/algebra/Rational.js';
import {
  ambientTori,
  reflectionData,
} from '../src/unipotent/class-functions/irreducible/e8/Reflection.js';

const P = api.MultivariateLaurentPolynomial;
const W = new api.Coxeter('E', 8);
const v = P.variable('v');
const H = new api.HeckeAlgebra(W, v.pow(2));

it('preserves ordered E8 labels and lifts before the coefficient ring splits', () => {
  const table = api.heckeCharacterTable(new api.HeckeAlgebra(W));
  expect(table).toBeInstanceOf(hecke.HeckeCharacterTable);
  expect(table.family).toBe('E8');
  expect(table.order).toBe(696729600n);
  expect(table.rowLabels).toHaveLength(112);
  expect(table.columnLabels).toHaveLength(112);
  expect([61, 62, 104, 105].map((i) => table.rowLabels[i])).toEqual([
    '\\phi_{4096,12}',
    '\\phi_{4096,26}',
    '\\phi_{4096,11}',
    '\\phi_{4096,27}',
  ]);
  expect(table.rowParameters[61]).toEqual({
    family: 'E8',
    kind: 'character',
    degree: 4096,
    bInvariant: 12,
  });
  expect(table.columnParameters[64]).toEqual({
    family: 'E8',
    kind: 'class',
    name: 'E_8',
    order: 30,
  });
  expect(table.classWords[64]).toEqual([0, 1, 2, 3, 4, 5, 6, 7]);
  expect(table.classWords[65]).toEqual([2]);
  expect(table.classWords[1]).toHaveLength(120);
  expect(table.centralizers[1]).toBe(table.order);
  const q = P.variable('q');
  expect(table.value(67, 65).equals(q.mul(7).sub(1))).toBe(true);
  expect(table.value(61, 65).equals(q.mul(2304).sub(1792))).toBe(true);
  expect(table.value(61, 65)).toBe(table.value(61, 65));
  expect(() => table.value(61, 103)).toThrow(/rootParameter|splitting/);
  expect(() => table.values).toThrow(/rootParameter|splitting/);
  expect(table.schurElements).toHaveLength(112);
  expect(table.schurElement(61)).toBe(table.schurElements[61]);
  expect(table.schurElement(61).equals(table.schurElement(104))).toBe(true);
  expect(table.schurElement(61).equals(table.schurElement(62))).toBe(false);
});

it('distinguishes sign twist from the Galois action, including mixed even and odd powers', () => {
  const options = { rootParameter: v };
  const plus = api.heckeCharacterTable(H, options);
  options.rootParameter = v.neg();
  const minus = api.heckeCharacterTable(H, options);
  expect(plus.value(61, 64).equals(v.pow(9).neg())).toBe(true);
  expect(plus.value(62, 64).equals(v.pow(7).neg())).toBe(true);
  expect(minus.value(61, 64).equals(v.pow(9))).toBe(true);
  expect(minus.value(62, 64).equals(v.pow(7))).toBe(true);
  const even = v.pow(12).sub(v.pow(10));
  expect(plus.value(61, 103).equals(even.add(v.pow(9)))).toBe(true);
  expect(minus.value(61, 103).equals(even.sub(v.pow(9)))).toBe(true);
  expect(plus.value(62, 103).equals(v.pow(8).sub(v.pow(9)).sub(v.pow(6)))).toBe(true);
  expect(
    plus
      .value(61, 93)
      .equals(
        v.pow(20).sub(v.pow(18).mul(3)).add(v.pow(16).mul(3)).add(v.pow(15).mul(2)).sub(v.pow(14)),
      ),
  ).toBe(true);
  expect(plus.rowLabels).toEqual(minus.rowLabels);
  const swap = new Map([
    [61, 104],
    [62, 105],
    [104, 61],
    [105, 62],
  ]);
  for (const [i, row] of plus.values.entries()) {
    const other = minus.values[swap.get(i) ?? i];
    expect(row.every((entry, j) => entry.equals(other[j]))).toBe(true);
  }
  expect(plus.value(61, 103)).toBe(plus.values[61][103]);
  expect(Object.isFrozen(plus.values[61])).toBe(true);
  expect(Object.isFrozen(plus.classWords[64])).toBe(true);
});

it('uses the normalized positive monomial by default and validates explicit choices on first trace', () => {
  const invalid = api.heckeCharacterTable(H, { rootParameter: v.add(1) });
  expect(invalid.schurElement(61).equals(invalid.schurElement(104))).toBe(true);
  expect(() => invalid.value(0, 0)).toThrow(/square|-ab/);
  expect(() => invalid.values).toThrow(/square|-ab/);
  const signed = new api.HeckeAlgebra(
    W,
    Array.from({ length: 8 }, () => [v.neg(), v.pow(-1)] as const),
  );
  expect(api.heckeCharacterTable(signed).value(61, 64).equals(v.neg())).toBe(true);
  expect(api.heckeCharacterTable(signed, { rootParameter: 1 }).value(61, 64).equals(v)).toBe(true);
  expect(() => api.heckeCharacterTable(signed).value(112, 0)).toThrow(RangeError);
});

it('transports the E8 word frame and checks reduced lengths, Weyl orders and class alignment', () => {
  const indices = [4, 1, 6, 0, 7, 5, 3, 2];
  const reordered = new api.Coxeter(indices.map((i) => indices.map((j) => W.cartan[i][j])));
  const table = hecke.heckeCharacterTable(new hecke.HeckeAlgebra(reordered, 1));
  const frame = reordered.cartantype[0][1];
  for (const [j, word] of table.classWords.entries()) {
    expect(word).toEqual(ambientTori[j].word.map((s) => frame[s]));
    const permutation = reordered.wordtoperm(word);
    expect(reordered.permtoword(permutation)).toHaveLength(word.length);
    const seen = new Set<number>();
    let order = 1n;
    for (let i = 0; i < permutation.length; i++) {
      if (seen.has(i)) {
        continue;
      }
      let point = i,
        length = 0n;
      do {
        seen.add(point);
        point = permutation[point];
        length++;
      } while (point !== i);
      order = lcm(order, length);
    }
    const label = table.columnParameters[j];
    expect(label.family === 'E8' && label.kind === 'class' ? label.order : null).toBe(
      Number(order),
    );
    expect(table.centralizers[j]).toBe(BigInt(ambientTori[j].denominator));
  }
});

it(
  'matches the independently constructed ordered Weyl characters and the two determinant formulas',
  { timeout: 30000 },
  () => {
    // The reflection ring uses exterior powers, root stabilizer induction and
    // tensor closure. Its numerical character values do not use the Hecke table.
    const ordinary = reflectionData();
    const group = api.heckeCharacterTable(new api.HeckeAlgebra(W, 1));
    const scale = P.variable('t');
    const a = scale.mul(v.pow(2)),
      b = scale.neg();
    const scaled = new api.HeckeAlgebra(
      W,
      Array.from({ length: 8 }, () => [a, b] as const),
    );
    const branches = [v, v.neg()].map((root) =>
      api.heckeCharacterTable(scaled, { rootParameter: scale.mul(root) }),
    );
    expect(group.order).toBe(ordinary.order);
    expect(group.classSizes).toEqual(ordinary.classSizes);
    const rows = group.values.map((row) => row.map((x) => x.evaluate({}).toBigInt()));
    expect(rows).toEqual(ordinary.characters);
    for (const [i, row] of ordinary.characters.entries()) {
      const d = row[0],
        t = row[65],
        central = row[1];
      expect(central === d || central === -d).toBe(true);
      expect((d + t) % 2n).toBe(0n);
      const p = (d + t) / 2n;
      expect((240n * p) % d).toBe(0n);
      const exponent = Number((240n * p) / d);
      for (const [k, table] of branches.entries()) {
        const normalized = k === 0 ? v : v.neg();
        expect(table.value(i, 65).equals(a.mul(p).add(b.mul(d - p)))).toBe(true);
        expect(
          table.value(i, 1).equals(normalized.pow(exponent).mul(scale.pow(120)).mul(central)),
        ).toBe(true);
      }
      expect(group.schurElement(i).evaluate({}).equals(new api.Rational(ordinary.order, d))).toBe(
        true,
      );
      for (let j = 0; j <= i; j++) {
        const inner = rows[i].reduce((s, x, k) => s + x * rows[j][k] * group.classSizes[k], 0n);
        expect(inner).toBe(i === j ? group.order : 0n);
      }
    }
  },
);
