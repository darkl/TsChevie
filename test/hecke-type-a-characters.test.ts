import { expect, it, vi } from 'vitest';
import * as api from '../src/index.js';

const P = api.MultivariateLaurentPolynomial;

it('fixes the S3 partition order and standard (q,-1) traces', () => {
  const table = api.heckeCharacterTable(new api.HeckeAlgebra(new api.Coxeter('A', 2)));
  expect(table.rowLabels).toEqual(['111', '21', '3']);
  expect(table.columnLabels).toEqual(['111', '21', '3']);
  expect(table.classWords).toEqual([[], [0], [0, 1]]);
  const q = P.variable('q');
  const expected = [
    [P.of(1), P.of(-1), P.of(1)],
    [P.of(2), q.sub(1), q.neg()],
    [P.of(1), q, q.pow(2)],
  ];
  for (let i = 0; i < expected.length; i++) {
    for (let j = 0; j < expected[i].length; j++) {
      expect(table.value(i, j).equals(expected[i][j])).toBe(true);
    }
  }
});

it('gives hook-length dimensions and ordinary S6 row orthogonality at the group algebra', () => {
  const table = api.heckeCharacterTable(new api.HeckeAlgebra(new api.Coxeter('A', 5), 1));
  const entries = table.values.map((row) => row.map((p) => p.evaluate({}).numerator));
  let squaredDegrees = 0n;
  for (const [i, parameter] of table.rowParameters.entries()) {
    if (parameter.family !== 'A') {
      throw new Error('Expected A parameter');
    }
    const partition = parameter.partition;
    let hooks = 1n;
    for (let row = 0; row < partition.length; row++) {
      for (let column = 0; column < partition[row]; column++) {
        const below = partition.slice(row + 1).filter((n) => n > column).length;
        hooks *= BigInt(partition[row] - column + below);
      }
    }
    expect(entries[i][0]).toBe(720n / hooks);
    squaredDegrees += entries[i][0] ** 2n;
    for (let j = 0; j < entries.length; j++) {
      const inner = entries[i].reduce(
        (sum, x, k) => sum + x * entries[j][k] * table.classSizes[k],
        0n,
      );
      let expected = 0n;
      if (i === j) {
        expected = table.order;
      }
      expect(inner).toBe(expected);
    }
  }
  expect(squaredDegrees).toBe(table.order);
});

it('is homogeneous in the ordered roots and exchanges transposed partitions when roots swap', () => {
  const W = new api.Coxeter('A', 3);
  const a = P.variable('a');
  const b = P.variable('b');
  const x = P.variable('x');
  const table = (
    first: api.MultivariateLaurentPolynomial,
    second: api.MultivariateLaurentPolynomial,
  ) =>
    api.heckeCharacterTable(
      new api.HeckeAlgebra(
        W,
        W.rank.map(() => [first, second] as const),
      ),
    );
  const base = table(a, b);
  const scaled = table(a.mul(x), b.mul(x));
  const swapped = table(b, a);
  for (const [i, parameter] of base.rowParameters.entries()) {
    if (parameter.family !== 'A') {
      throw new Error('Expected A parameter');
    }
    const p = parameter.partition;
    const transpose = Array.from({ length: p[0] }, (_, j) => p.filter((n) => n > j).length);
    const index = base.rowParameters.findIndex(
      (r) => r.family === 'A' && r.partition.join(',') === transpose.join(','),
    );
    for (let j = 0; j < base.columnLabels.length; j++) {
      const length = base.classWords[j].length;
      expect(scaled.value(i, j).equals(base.value(i, j).mul(x.pow(length)))).toBe(true);
      expect(swapped.value(i, j).equals(base.value(index, j))).toBe(true);
      for (const term of base.value(i, j).terms) {
        expect(term.powers.reduce((sum, [, exponent]) => sum + exponent, 0)).toBe(length);
      }
    }
  }
});

it('retains generic traces at zero and repeated roots without division', () => {
  const W = new api.Coxeter('A', 2);
  const zero = api.heckeCharacterTable(new api.HeckeAlgebra(W, 0));
  expect(zero.values[0].map((p) => p.toCanonical([]))).toEqual([
    [[[], '1']],
    [[[], '-1']],
    [[[], '1']],
  ]);
  const nil = api.heckeCharacterTable(
    new api.HeckeAlgebra(W, [
      [0, 0],
      [0, 0],
    ]),
  );
  expect(nil.values.map((row) => row.map((p) => p.toCanonical([])))).toEqual([
    [[[[], '1']], [], []],
    [[[[], '2']], [], []],
    [[[[], '1']], [], []],
  ]);
  const repeated = api.heckeCharacterTable(
    new api.HeckeAlgebra(W, [
      [1, 1],
      [1, 1],
    ]),
  );
  expect(repeated.value(1, 1).equals(2)).toBe(true);
  expect(repeated.value(1, 2).equals(1)).toBe(true);
});

it('keeps metadata lazy beyond group-enumeration and safe-number order limits', () => {
  const H = new api.HeckeAlgebra(new api.Coxeter('A', 19));
  const spy = vi.spyOn(P.prototype, 'pow');
  try {
    const table = new api.HeckeCharacterTable(H);
    expect(table.order).toBe(2432902008176640000n);
    expect(table.rowParameters).toHaveLength(627);
    expect(table.rowLabels).toContain('(20)');
    expect(table.classSizes.reduce((sum, n) => sum + n, 0n)).toBe(table.order);
    for (const index of [-1, 0.5, NaN, Infinity, 627]) {
      expect(() => table.value(index, 0)).toThrow(RangeError);
      expect(() => table.value(0, index)).toThrow(RangeError);
    }
    expect(spy).not.toHaveBeenCalled();
  } finally {
    spy.mockRestore();
  }
});

it('preserves minimal class words in a reordered simple-root frame', () => {
  const original = new api.Coxeter('A', 4);
  const order = [2, 0, 3, 1];
  const W = new api.Coxeter(order.map((i) => order.map((j) => original.cartan[i][j])));
  const table = api.heckeCharacterTable(new api.HeckeAlgebra(W));
  const reference = api.heckeCharacterTable(new api.HeckeAlgebra(original));
  expect(table.values).toEqual(reference.values);
  const frame = W.cartantype[0][1];
  for (const [column, word] of table.classWords.entries()) {
    const parameter = table.columnParameters[column];
    if (parameter.family !== 'A') {
      throw new Error('Expected A parameter');
    }
    const cycleType = parameter.partition;
    expect(word.length).toBe(5 - cycleType.length);
    const letters = [0, 1, 2, 3, 4];
    for (const s of word) {
      const index = frame.indexOf(s);
      [letters[index], letters[index + 1]] = [letters[index + 1], letters[index]];
    }
    const unseen = new Set(letters);
    const cycles: number[] = [];
    while (unseen.size !== 0) {
      let letter = unseen.values().next().value!;
      let length = 0;
      while (unseen.delete(letter)) {
        length++;
        letter = letters[letter];
      }
      cycles.push(length);
    }
    expect(cycles.sort((a, b) => b - a)).toEqual(cycleType);
  }
});

it('supports the trivial group and rejects families awaiting a provider', () => {
  const trivial = api.heckeCharacterTable(new api.HeckeAlgebra(new api.Coxeter([])));
  expect(trivial.rowParameters).toEqual([{ family: 'A', partition: [1] }]);
  expect(trivial.classWords).toEqual([[]]);
  expect(trivial.value(0, 0).equals(1)).toBe(true);
  for (const W of [
    new api.Coxeter('G', 2),
    new api.Coxeter('D', 4),
    new api.Coxeter([
      [2, 0],
      [0, 2],
    ]),
  ]) {
    expect(() => api.heckeCharacterTable(new api.HeckeAlgebra(W))).toThrow(/provider|type-A/);
  }
});

it('returns immutable cached traces without constructing standard or C-prime basis elements', () => {
  const standard = vi.spyOn(api.HeckeAlgebra.prototype, 'basis');
  const cprime = vi.spyOn(api.KazhdanLusztigBasis.prototype, 'basis');
  try {
    const table = api.heckeCharacterTable(new api.HeckeAlgebra(new api.Coxeter('A', 3)));
    expect(table.values).toBe(table.values);
    expect(Object.isFrozen(table.rowLabels) && Object.isFrozen(table.columnLabels)).toBe(true);
    expect(Object.isFrozen(table.classSizes) && Object.isFrozen(table.centralizers)).toBe(true);
    expect(standard).not.toHaveBeenCalled();
    expect(cprime).not.toHaveBeenCalled();
  } finally {
    standard.mockRestore();
    cprime.mockRestore();
  }
});
