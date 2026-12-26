import { expect, it } from 'vitest';
import * as api from '../src/index.js';

const { orthogonalSpinReturn, ClassicalSymbol, Rational, CyclotomicNumber } = api;
type Sign = 1 | -1;
const label = { symbol: [[0, 1], []], exceptional: [1] } as const;

function regular(s: Sign, side: Sign = 1, extra: number = 0): api.OrthogonalReturnPoint {
  return {
    primary: [{ eigenvalue: side, partition: [5 + 4 * extra, 1], signs: [s, s] }],
    lift: 1,
    spinor: 1,
  };
}

it('uses the two disjoint primitive patterns, the actual volume and the order-four diagonal', () => {
  for (const q of [3, 5, 7, 9, 27]) {
    const row = orthogonalSpinReturn(q, label);
    const opposite = orthogonalSpinReturn(q, { ...label, orientation: -1 });
    if (row.kind !== 'ordered' || opposite.kind !== 'ordered') {
      throw new Error('Expected two pairs');
    }
    expect(row.dimension).toBe(6);
    expect(row.cyclic).toBe(true);
    expect(row.weights[0].seedSign).toBe(-1);
    expect(row.form).toBe(q % 4 === 1 ? 'split' : 'nonsplit');
    expect(row.beta.mul(row.beta).toBigInt()).toBe(-1n);
    expect(row.beta.add(opposite.beta).isZero).toBe(true);
    const [a, b] = row.trace(regular(1)).differences;
    expect(b.isZero).toBe(true);
    let phase = ['1', '0'];
    if (q % 4 === 3) {
      phase = ['0', '1'];
    }
    expect(a.toCanonical(4)).toEqual([[3, phase]]);
    const t = row.trace(regular(-1));
    expect(t.differences[0].isZero).toBe(true);
    expect(t.differences[1]).toEqual(a);
    expect(t.diagonal[0]).toEqual(a);
    expect(row.trace(regular(1)).diagonal[1]).toEqual(a.scale(-1));
    // Translation changes the occupied eigenvalue and preserves the primitive form.
    expect(row.trace(regular(-1, -1)).differences[1]).toEqual(a.scale(row.beta));
    expect(row.trace(regular(1, -1)).differences[0]).toEqual(a.scale(row.beta));
    expect(row.trace({ ...regular(1, -1), lift: -1 }).differences[0]).toEqual(
      a.scale(row.beta.mul(-1)),
    );
    expect(row.trace({ ...regular(-1), conjugateSpinor: -1 }).differences[1]).toEqual(a.scale(-1));
    expect(
      row
        .trace({ primary: [{ eigenvalue: 1, partition: [3, 3], signs: [1] }], lift: 1, spinor: 1 })
        .differences.every((x) => x.isZero),
    ).toBe(true);
  }
});

it('normalizes the two axes on a lengthened marked chain in arbitrary relative rank', () => {
  for (const q of [3, 5, 9]) {
    for (const [l, m] of [
      [1, 0],
      [0, 1],
      [2, 2],
      [3, 1],
    ]) {
      const A: number[] = [];
      if (l !== 0) {
        A.push(l);
      }
      const symbol = ClassicalSymbol.fromBipartition([A, []], 2);
      const row = orthogonalSpinReturn(q, { symbol: symbol.rows, exceptional: [1 + 2 * m] });
      if (row.kind !== 'ordered') {
        throw new Error('Expected the positive-defect pair');
      }
      const t = row.trace(regular(1, 1, l + m));
      const value = t.differences[0];
      const exponent = l + m + 3;
      expect(t.first.column(t.first).toCanonical(1)).toEqual([[2 * exponent, ['1']]]);
      expect(t.differences[1].isZero).toBe(true);
      expect(row.trace(regular(1, -1, l + m)).differences[0]).toEqual(value.scale(row.beta));
      expect(row.trace({ ...regular(1, 1, l + m), lift: -1 }).differences[0]).toEqual(
        value.scale(-1),
      );
    }
  }
});

it('retains the input order in defect zero, including one selected end per word', () => {
  const point: api.OrthogonalReturnPoint = {
    primary: [{ degree: 1, sign: 1, phase: new Rational(1, 4), partition: [6] }],
    orientation: 'even',
    spinor: 1,
    lift: 1,
    transport: 1,
  };
  for (const symbol of [
    [[3], [0]],
    [[0], [3]],
  ] as const) {
    const row = orthogonalSpinReturn(5, { symbol });
    if (row.kind !== 'ordered') {
      throw new Error('Expected unequal rows');
    }
    expect(row.ordered[0].length).toBe(Number(symbol[0][0] !== 0));
    const t = row.trace(point);
    expect(t.first.column(t.first).toCanonical(1)).toEqual([[6, ['1']]]);
    expect(t.differences[1]).toEqual(t.differences[0].scale(row.beta));
    const u = row.trace({ ...point, orientation: 'odd' });
    expect(u.differences[1]).toEqual(u.differences[0].scale(row.beta.mul(-1)));
    const other = orthogonalSpinReturn(5, { symbol: [symbol[1], symbol[0]] });
    if (other.kind !== 'ordered') {
      throw new Error('Expected two ordered symbols');
    }
    expect(other.trace(point).differences).toEqual([t.differences[1], t.differences[0]]);
  }
});

it('checks the return Witt sign, field, and the orthogonal rank before class support', () => {
  expect(() => orthogonalSpinReturn(4, label)).toThrow(/odd/);
  expect(() => orthogonalSpinReturn(5, { symbol: [[0, 1], []] })).toThrow(/Witt/);
  expect(() => orthogonalSpinReturn(5, { symbol: [[1], []] })).toThrow(/even/);
  expect(() => orthogonalSpinReturn(5, { symbol: [[], []] })).toThrow(/rank/);
  expect(() => orthogonalSpinReturn(5, { ...label, orientation: 2 as Sign })).toThrow(
    /orientation/,
  );
});

// CTblLib 1.3.11, ctounit1.tbl (lines 5660–5669, 5713–5720).
// Projective rows 4–7 for 4.U4(3). The two pairs of opposite
// values over 16–19 admit independent exchanges of the lifts.
it('recovers the degree-224 residual Gram blocks over all twenty projective columns', () => {
  const row = orthogonalSpinReturn(3, label);
  if (row.kind !== 'ordered') {
    throw new Error('Expected two pairs');
  }
  const centralizers = [
    3265920, 1152, 5832, 972, 972, 81, 96, 16, 5, 72, 36, 36, 7, 7, 8, 27, 27, 27, 27, 12,
  ];
  const w = CyclotomicNumber.rootOfUnity(3);
  const expected = w.conjugate().sub(w).mul(3);
  const columns = [
    regular(1),
    { ...regular(1), spinor: -1 as const },
    regular(-1),
    { ...regular(-1), spinor: -1 as const },
  ];
  const residual = columns.map((p) => row.trace(p).differences);
  for (const [index, pair] of residual.entries()) {
    const active = Math.floor(index / 2);
    expect(pair[active].toCanonical(4)).toEqual([[3, ['0', String((-1) ** index)]]]);
    expect(pair[1 - active].isZero).toBe(true);
  }
  expect(expected.mul(expected.conjugate()).toBigInt()).toBe(27n);
  const rows = [0, 1, 2, 3].map((i) => {
    const a = [224, 0, 8, 8, -10, -1, 0, 0, -1, 0, 0, 0, 0, 0, 0, -1, -1, -1, -1, 0].map((x) =>
      CyclotomicNumber.of(x),
    );
    if (i >= 2) {
      [a[3], a[4]] = [a[4], a[3]];
    }
    for (const j of [0, 1]) {
      const index = 15 + 2 * Math.floor(i / 2) + j;
      a[index] = CyclotomicNumber.of(1)
        .add(expected.mul((-1) ** (i + j)))
        .div(2);
    }
    return a;
  });
  for (const [i, a] of rows.entries()) {
    for (const [j, b] of rows.entries()) {
      let gram = CyclotomicNumber.of(0);
      let reduced = new Rational(0);
      for (const [k, c] of centralizers.entries()) {
        gram = gram.add(a[k].mul(b[k].conjugate()).div(c));
        if (k >= 15 && k <= 18) {
          const pair = residual[k - 15];
          const product = pair[Math.floor(i / 2)].mul(pair[Math.floor(j / 2)]).scale(-1);
          reduced = reduced.add(
            new Rational(product.evaluate(3).toBigInt() * BigInt((-1) ** (i + j)), 4 * c),
          );
        }
      }
      expect(gram.toBigInt()).toBe(BigInt(Number(i === j)));
      expect(reduced.mul(2).toBigInt()).toBe(
        BigInt(2 * Number(i === j) - Number(Math.floor(i / 2) === Math.floor(j / 2))),
      );
    }
  }
});

it('separates the two triangular assignments in each higher defect', () => {
  for (const d of [4, 6, 8, 10, 12]) {
    const k = (d / 2) % 2;
    const symbol = ClassicalSymbol.fromBipartition([[], []], d);
    const row = orthogonalSpinReturn(3, {
      symbol: symbol.rows,
      exceptional: Array<number>(k).fill(1),
    });
    if (row.kind !== 'ordered') {
      throw new Error('Expected two initial lines');
    }
    let dimension = 0;
    let count = 0;
    const primary = [d + k, d - k - 1].map((n, j) => {
      const eigenvalue = ((-1) ** j) as Sign;
      const partition = Array.from({ length: Math.ceil(n / 2) }, (_, h) => 2 * n - 1 - 4 * h);
      for (const [h, b] of partition.entries()) {
        dimension += (b - 1) / 2 + h * b;
        count++;
      }
      return { eigenvalue, partition, signs: partition.map(() => eigenvalue) };
    });
    const t = row.trace({ primary, lift: 1, spinor: 1 });
    expect(t.first.column(t.first).toCanonical(1)).toEqual([
      [2 * dimension, [String(2n ** BigInt(count - 2))]],
    ]);
    expect(t.second.difference.isZero).toBe(true);
    const translated = primary.map((b) => ({ ...b, eigenvalue: -b.eigenvalue as Sign }));
    const u = row.trace({ primary: translated, lift: 1, spinor: 1 });
    expect(u.first.difference).toEqual(t.first.difference.scale(row.beta));
    expect(u.second.difference.isZero).toBe(true);
  }
});
