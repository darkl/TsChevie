import { expect, it } from 'vitest';
import {
  CyclotomicHalfPolynomial as Polynomial,
  ordinaryCharacterSelector,
  ordinaryF4SpinClass,
  q,
  spinFlagCompletion,
  spinSplitFlagValues,
  spinorNorm,
} from '../src/index.js';

function table(n: number, entry: (i: number, j: number) => number): number[][] {
  return Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => entry(i, j)));
}

// L e_i = e_(i+1). Even lengths come in alternating pairs.
function model(parts: readonly number[], fieldSize: number, indices: readonly number[]) {
  const n = parts.reduce((s, r) => s + r, 0);
  const gram = table(n, () => 0);
  const cayley = table(n, () => 0);
  const unit = table(n, (i, j) => Number(i === j));
  let start = 0;
  for (let j = 0; j < parts.length; j++) {
    const r = parts[j];
    const extent = r + Number(r % 2 === 0) * r;
    for (let i = 0; i < r; i++) {
      const a = start + i;
      const b = start + extent - 1 - i;
      gram[a][b] = gram[b][a] = (-1) ** i;
      if (i !== 0) {
        cayley[a][a - 1] = 1;
        if (extent !== r) {
          cayley[a + r][a + r - 1] = 1;
        }
      }
    }
    if (extent !== r) {
      j++;
    }
    start += extent;
  }
  const origin = indices.map((k) => unit[k].slice());
  if (parts.join() === '5,3,1') {
    origin[1][8] = 1;
  }
  return { gram, cayley, fieldSize, origin };
}

it('compares ordered maximal frames by the Wall norm of a completion, including odd intersections', () => {
  for (const fieldSize of [3, 5, 7, 11]) {
    const gram = table(5, (i, j) => Number(i + j === 4) * (1 + Number(i === 2)));
    const unit = table(5, (i, j) => Number(i === j));
    for (const permutation of [
      [0, 1, 2, 3, 4],
      [4, 1, 2, 3, 0],
      [3, 4, 2, 0, 1],
    ]) {
      const matrix = permutation.map((k, i) =>
        unit[k].map((x) => x * (i === 2 && permutation[1] === 1 && permutation[0] === 4 ? -1 : 1)),
      );
      const image = [0, 1].map((i) => matrix.map((r) => r[i]));
      expect(spinFlagCompletion({ fieldSize, gram, image })).toEqual({
        family: 1,
        spinor: spinorNorm({ fieldSize, gram, matrix }),
      });
    }
  }
});

it('recovers both Spin₉ split marks and all coefficients of the F₄ split row', () => {
  // Proposition 8.2, D₁ = d_j P_{11.,j}. The ordered planes are
  // (Lw,w) on the two indicated chains. Scaling one
  // coordinate of the frame by 2 reverses the sign over F₃ and F₅.
  const a = q.mul(q.add(1).pow(2));
  const data = [
    [[9], [8, 7, 6, 5], q.pow(0)],
    [[5, 3, 1], [7, 6, 4, 3], q.pow(2).mul(4).add(q.mul(2))],
    [[5, 2, 2], [4, 3, 6, 5], a],
    [[4, 4, 1], [3, 2, 1, 0], a],
    [[2, 2, 2, 2, 1], [1, 0, 5, 4], q.pow(3).mul(a).mul(q.pow(2).add(1))],
  ] as const;
  for (const fieldSize of [3, 5] as const) {
    const s = ordinaryCharacterSelector({ kind: 'f4', qMod12: fieldSize });
    for (const [parts, indices, d] of data) {
      const data = model(parts, fieldSize, indices);
      for (const sign of [1, -1]) {
        const input = {
          ...data,
          origin: data.origin.map((r, i) => r.map((x) => x * (i === 0 && sign < 0 ? 2 : 1))),
        };
        const values = spinSplitFlagValues(input);
        expect(values.positive.toCanonical(1), parts.join()).toEqual(
          Polynomial.of(d).scale(sign).toCanonical(1),
        );
        expect(values.negative.isZero).toBe(true);
        const c = ordinaryF4SpinClass(s, input);
        expect(c.label.startsWith(parts.join('') + '(')).toBe(true);
        expect(c.marks).toContainEqual({ kind: 'split-flag', sign });
      }
    }
  }
}, 20000);

it('counts every second line over a given bottom on 221', () => {
  // q+1 first lines. The fixed-line parameter is free and isotropy
  // determines the remaining hyperbolic coordinate uniquely.
  for (const fieldSize of [3, 5, 7, 11]) {
    const x = model([2, 2, 1], fieldSize, [0, 1]);
    // In this order the first plane has determinant −2.
    const expected = fieldSize === 5 || fieldSize === 7 ? -1 : 1;
    expect(spinSplitFlagValues(x).positive.toCanonical(1)).toEqual([
      [2, [String(expected)]],
      [4, [String(expected)]],
    ]);
  }
});

it('separates the two D ends and includes both nonzero diagonal square classes on 44', () => {
  for (const fieldSize of [3, 5, 7]) {
    // On 31 there are exactly two graph directions. The two frames
    // differ by reflection in the last, square line. Each initial
    // frame has first coordinate multiplied by 2.
    const x = model([3, 1], fieldSize, [2, 1]);
    x.origin[1][3] = 1;
    const a = spinSplitFlagValues(x);
    const k = fieldSize === 7 ? 1 : -1;
    expect(a.positive.toCanonical(1)).toEqual([[0, [String(k)]]]);
    expect(a.negative.toCanonical(1)).toEqual(a.positive.toCanonical(1));

    // For 44 the first bottom has q+1 choices. The zero diagonal
    // gives q+1 planes on 22. Each nonzero diagonal gives the two
    // ends on 31, adding q−1 on one end and cancelling on the other.
    const y = model([4, 4], fieldSize, [3, 2, 1, 0]);
    const b = spinSplitFlagValues(y);
    expect(b.positive.toCanonical(1)).toEqual([
      [2, ['2']],
      [4, ['2']],
    ]);
    expect(b.negative.isZero).toBe(true);
    // Replace the first vector by its reflection in e₃−e₄/2
    // (a square line as the cross-pairing is −1).
    y.origin[0][3] = 0;
    y.origin[0][4] = (fieldSize + 1) / 2;
    const c = spinSplitFlagValues(y);
    expect(c.positive.isZero).toBe(true);
    expect(c.negative.toCanonical(1)).toEqual(b.positive.toCanonical(1));
  }
});

it('uses the trace discriminant and the norm of an F₉ basis change on a regular flag', () => {
  const generator = table(
    10,
    (i, j) => Number(j % 2 === 0 && i === j + 1) - Number(i % 2 === 0 && j === i + 1),
  );
  const gram = table(
    10,
    (i, j) =>
      Number(Math.floor(i / 2) + Math.floor(j / 2) === 4 && i % 2 === j % 2) *
      (2 - (i % 2)) *
      (-1) ** Math.floor(i / 2),
  );
  const cayley = table(10, (i, j) => Number(i === j + 2));
  const frame = table(10, (i, j) => Number(i === j));
  const x = { fieldSize: 9, gram, cayley, generator, origin: [frame[8], frame[6]] };
  expect(spinSplitFlagValues(x).positive.toCanonical(1)).toEqual([[0, ['1']]]);
  frame[8][9] = 1; // Norm(1+i)=−1 over F₃.
  expect(spinSplitFlagValues(x).positive.toCanonical(1)).toEqual([[0, ['-1']]]);
  expect(() => spinSplitFlagValues({ ...x, origin: [frame[8], frame[9]] })).toThrow(/isotropic/);
  expect(() => spinSplitFlagValues({ fieldSize: 9, gram, cayley })).toThrow(/generator/);
});

it('recognizes a conjugated 531 primary through the public F₄ evaluator in characteristic three', () => {
  const s = ordinaryCharacterSelector({ kind: 'f4', qMod12: 3 });
  const x = model([5, 3, 1], 3, [7, 6, 4, 3]);
  // Negating the first hyperbolic pair has Wall discriminant −1.
  const t = [-1, 1, 1, 1, -1, 1, 1, 1, 1];
  const cayley = table(9, (i, j) => x.cayley[i][j] * t[i] * t[j]);
  const c = ordinaryF4SpinClass(s, { ...x, cayley });
  expect(c.label).toBe('531(z)');
  const r = s
    .characters({ limit: 500 })
    .items.find((row) => row.series === '1.2.3.13:1' && row.label === 'B2:1.1')!;
  const pair = { characterId: r.id, classId: c.id };
  expect(s.nextComparison(pair)).toBeNull();
  expect(s.specialize(pair, { fieldSize: 3 }).a.coefficients).toEqual(['-36']);
  x.gram[8][8] = -1;
  expect(() => ordinaryF4SpinClass(s, x)).toThrow(/unequal/);
});
