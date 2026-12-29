import { expect, it } from 'vitest';
import { classWords, leadingCharacters, checkF4Map } from './fixtures/F4LusztigReference.ts';
import { checkF4Models } from './fixtures/F4JReference.ts';
import { Coxeter, type Word } from '../src/coxeter/Coxeter.js';
import { Rational } from '../src/algebra/Rational.js';
import { HeckeAlgebra } from '../src/hecke/HeckeAlgebra.js';
import { MultivariateLaurentPolynomial as P } from '../src/algebra/MultivariateLaurentPolynomial.js';
import {
  KazhdanLusztigBasis,
  AsymptoticHeckeAlgebra,
  asymptoticCharacterTable,
  heckeCharacterAsymptotics,
  lusztigHomomorphism,
  AsymptoticLaurentElement,
} from '../src/hecke/asymptotic/index.js';
import { KazhdanLusztigCells } from '../src/hecke/cells/KazhdanLusztigCells.js';
import { weylCharacterTable } from '../src/hecke/weyl/WeylCharacterTable.js';
import {
  f4GeckRows,
  f4GeckInvariant,
  f4GeckFamilies,
  f4NativeLabel,
} from './fixtures/F4AsymptoticReference.ts';
import { asymptoticReference } from './fixtures/AsymptoticReference.ts';
import { dihedralChamberReference } from './fixtures/DihedralAsymptoticReference.ts';
const v = P.variable('v');
function basis(W: Coxeter, a: number, b: number): KazhdanLusztigBasis {
  const weights = [a, a, b, b];
  return new KazhdanLusztigBasis(
    new HeckeAlgebra(
      W,
      weights.map((d) => [v.pow(2 * d), -1] as const),
    ),
    weights,
  );
}
async function ordinaryAxes() {
  const table = await weylCharacterTable(new Coxeter('F', 4)),
    columns = [...table.columns()];
  const reversed = columns.map((c) => table.classOf(c.word.map((s) => 3 - s)));
  function locate(value: (j: number) => bigint): number {
    const matches = f4GeckRows.flatMap((_, i) =>
      columns.every((c, j) => table.value(i, c.index) === value(j)) ? [i] : [],
    );
    expect(matches.length).toBe(1);
    return matches[0];
  }
  const sign = f4GeckRows.map((_, i) =>
    locate((j) => table.value(i, columns[j].index) * (columns[j].word.length % 2 === 0 ? 1n : -1n)),
  );
  const reverse = f4GeckRows.map((_, i) => locate((j) => table.value(i, reversed[j])));
  for (let i = 0; i < 25; i++) {
    expect(reverse[reverse[i]]).toBe(i);
    expect(sign[sign[i]]).toBe(i);
    expect(sign[reverse[i]]).toBe(reverse[sign[i]]);
  }
  return { table, sign, reverse };
}
const axes = ordinaryAxes();
it.each([
  [1, 1],
  [1, 2],
  [2, 3],
  [1, 3],
  [2, 1],
  [3, 2],
  [3, 1],
] as const)(
  'matches Geck Tables 1-2 in native order at F4 weights (%i,%i)',
  async (a, b) => {
    const { table, sign, reverse } = await axes,
      B = basis(table.group, a, b);
    const X = await heckeCharacterAsymptotics(B),
      small = Math.min(a, b),
      big = Math.max(a, b);
    const expected = f4GeckRows.map((_, i) => f4GeckInvariant(a <= b ? i : reverse[i], small, big));
    for (let i = 0; i < 25; i++) {
      expect(X.row(i).label).toBe(f4NativeLabel(i));
      expect(X.row(i).a).toBe(expected[i].a);
      expect(X.row(i).leadingSchurCoefficient.equals(expected[i].f)).toBe(true);
      expect(X.row(i).A).toBe(12 * (a + b) - expected[sign[i]].a);
    }
    // Check the published partition independently of the word-cell calculation below.
    const families = f4GeckFamilies(small, big).map((g) => g.map((i) => (a <= b ? i : reverse[i])));
    expect(families.length).toBe(small === big ? 11 : big === 2 * small ? 15 : 21);
    expect([...new Set(families.flat())].sort((a, b) => a - b)).toEqual(
      Array.from({ length: 25 }, (_, i) => i),
    );
    for (const family of families) {
      expect(new Set(family.map((i) => X.row(i).a)).size).toBe(1);
    }
    expect(
      families.reduce((n, g) => n + g.reduce((s, i) => s + f4GeckRows[i].native[0] ** 2, 0), 0),
    ).toBe(1152);
    for (const s of [0, 2]) {
      const ca = await X.lusztigaw([s]),
        A = await X.lusztigAw([s]),
        d = B.weights[s];
      const column = table.classOf([s]);
      for (let i = 0; i < 25; i++) {
        const dimension = X.row(i).degree,
          t = table.value(i, column);
        expect(ca.coefficient(i)).toBe(expected[i].a === d ? (dimension - t) / 2n : 0n);
        expect(A.coefficient(i)).toBe(expected[sign[i]].a === d ? (dimension + t) / 2n : 0n);
      }
    }
  },
  15000,
);
it.each([
  [1, 1],
  [1, 2],
  [2, 3],
  [1, 3],
  [2, 1],
  [3, 2],
  [3, 1],
] as const)(
  'checks selected actual F4 leading products at (%i,%i) without global cell construction',
  (a, b) => {
    const J = new AsymptoticHeckeAlgebra(
      new KazhdanLusztigCells(basis(new Coxeter('F', 4), a, b)),
      { maximumProducts: 10 },
    );
    const ref = a === b ? asymptoticReference('B2') : dihedralChamberReference('B', a > b ? 0 : 1);
    const pairs = [
      [1, 1],
      [2, 2],
      [1, 2],
      [3, 4],
      [5, 5],
      [6, 6],
    ] as const;
    for (const [x, y] of pairs) {
      const move = (w: readonly number[]) => w.map((s) => s + 1);
      const expected = ref
        .leading(x, y)
        .map(([z, coefficient]) => ({ word: move(ref.words[z]), coefficient }));
      expect(J.structureConstants(move(ref.words[x]), move(ref.words[y]))).toEqual(expected);
      const degree = ref.a[x];
      expect(J.a(move(ref.words[x]))).toBe(
        typeof degree === 'number'
          ? degree
          : degree[0] * Math.min(a, b) + degree[1] * Math.abs(a - b),
      );
    }
  },
  10000,
);
it('transports the F4 parabolic values and invariant rows through a reversed Cartan frame', async () => {
  const W = new Coxeter('F', 4),
    R = new Coxeter([...W.cartan].reverse().map((r) => [...r].reverse()));
  const J = new AsymptoticHeckeAlgebra(new KazhdanLusztigCells(basis(R, 2, 1)), {
    maximumProducts: 1,
  });
  expect(J.a([1, 2, 1])).toBe(3);
  expect(J.structureConstants([1, 2, 1], [1, 2, 1])).toEqual([
    { word: [1, 2, 1], coefficient: -1n },
  ]);
  const X = await heckeCharacterAsymptotics(basis(W, 1, 2)),
    Y = await heckeCharacterAsymptotics(basis(R, 2, 1));
  for (let i = 0; i < 25; i++) {
    expect([Y.row(i).a, Y.row(i).A]).toEqual([X.row(i).a, X.row(i).A]);
  }
});

/** Reverse all four nodes and switch to normalized generators. Neither
 * image computation needs an integral J multiplication allowance. */
async function checkTransport(J: AsymptoticHeckeAlgebra): Promise<void> {
  const C = J.cells,
    W = C.basis.algebra.group;
  const R = new Coxeter([...W.cartan].reverse().map((r) => [...r].reverse()));
  const weights = [...C.basis.weights].reverse();
  const normalized = new KazhdanLusztigBasis(
    new HeckeAlgebra(
      R,
      weights.map((d) => [v.pow(d), v.pow(-d).neg()] as const),
    ),
    weights,
    { normalization: 'normalized' },
  );
  const transported = new AsymptoticHeckeAlgebra(new KazhdanLusztigCells(normalized), {
    maximumProducts: 0,
  });
  const original = lusztigHomomorphism(J, { maximumElements: 1152 }),
    other = lusztigHomomorphism(transported, { maximumElements: 1152 });
  const reverse = (word: Word): Word => word.map((s) => 3 - s);
  for (const w of [[], [0], [1], [2], [3], [0, 2, 1, 2, 3]]) {
    for (const label of ['normalized', 'cprime', 'cprime-dagger'] as const) {
      const x = original.basisImage(w, label);
      const expected = new AsymptoticLaurentElement(
        transported,
        x.terms.map((t) => ({
          word: reverse(t.word),
          coefficient: t.coefficient,
        })),
      );
      const y = other.basisImage(reverse(w), label === 'normalized' ? 'standard' : label);
      expect(y.equals(expected)).toBe(true);
    }
  }
  const table = await asymptoticCharacterTable(transported, { maximumElements: 1152 });
  const high = await table.representation(24);
  expect(high.matrix(reverse([0, 2, 3, 2]))[0][0].equals(new Rational(1, 3))).toBe(true);
  const d = reverse([2, 1, 2]);
  expect(table.value(4, d)).toBe(-1n);
  expect((await table.representation(4)).trace(d).equals(-1)).toBe(true);
}

/** Specialize the public sign-dual quotient columns at v=1 and trace the
 * resulting integer matrices. No generic row or constituent lookup. */
function leftCharacter(C: KazhdanLusztigCells, w: Word): readonly bigint[] {
  const R = C.leftCellRepresentation(w, 'sign-dual');
  const action = C.basis.algebra.group.rank.map((s) =>
    R.cell.map((_, j) =>
      R.column([s], j).map(
        ({ row, coefficient }) => [row, coefficient.evaluate({ v: 1 }).toBigInt()] as const,
      ),
    ),
  );
  return classWords.map((word) => {
    let trace = 0n;
    for (let j = 0; j < R.dimension; j++) {
      let column = new Map([[j, 1n]]);
      for (let k = word.length - 1; k >= 0; k--) {
        const next = new Map<number, bigint>();
        for (const [i, c] of column) {
          for (const [r, x] of action[word[k]][i]) {
            next.set(r, (next.get(r) ?? 0n) + c * x);
          }
        }
        column = next;
      }
      trace += column.get(j) ?? 0n;
    }
    return trace;
  });
}

it.each([
  [1, 1],
  [1, 2],
  [2, 3],
  [1, 3],
] as const)(
  'certifies full F4 cells, signed unit, Lusztig map and all J models at (%i,%i)',
  async (a, b) => {
    const { table } = await axes;
    const B = basis(table.group, a, b);
    const C = new KazhdanLusztigCells(B);
    const J = new AsymptoticHeckeAlgebra(C, { maximumProducts: 0 });
    const leading = leadingCharacters(table, C, a, b);
    const characters = new Map<Word, readonly bigint[]>();
    const expected: { word: Word; coefficient: bigint }[] = [];
    let involutions = 0;
    for (const w of C.words) {
      if (C.wordIndex([...w].reverse()) === C.wordIndex(w)) {
        involutions++;
        const { coefficient, values } = leading(w);
        if (coefficient !== 0n) {
          expected.push({ word: w, coefficient });
          // The left ideal J n_d t_d has multiplicities tr_E(n_d t_d).
          const multiplicities = values.map((c) => c * coefficient);
          expect(multiplicities.every((m) => m >= 0n)).toBe(true);
          characters.set(
            w,
            classWords.map((_, j) =>
              multiplicities.reduce((s, m, i) => s + m * table.value(i, j), 0n),
            ),
          );
        }
      }
    }
    expect(involutions).toBe(140);
    expect(J.one.terms).toEqual(expected);
    expect(C.leftCells.length).toBe(expected.length);
    expect(C.rightCells.length).toBe(expected.length);
    const sums = C.twoSidedCells.map(() => classWords.map(() => 0n));
    for (const part of C.leftCells) {
      const distinguished = part.filter((w) => characters.has(w));
      expect(distinguished).toHaveLength(1);
      const character = leftCharacter(C, part[0]);
      expect(character).toEqual(characters.get(distinguished[0]));
      const sum = sums[C.cellIndex('two-sided', part[0])];
      for (const [i, n] of character.entries()) {
        sum[i] += n;
      }
    }
    const families = f4GeckFamilies(a, b);
    expect(C.twoSidedCells.length).toBe(families.length);
    const seen = new Set<number>();
    for (const family of families) {
      // Each E occurs dim(E) times in the regular character. Match all
      // ordered columns to separate equal a-values and equal degrees.
      const vector = classWords.map((_, j) =>
        family.reduce((sum, i) => sum + table.row(i).degree * table.value(i, j), 0n),
      );
      const index = sums.findIndex((v) => v.every((n, j) => n === vector[j]));
      expect(index).toBeGreaterThanOrEqual(0);
      seen.add(index);
      const members = C.twoSidedCells[index];
      const block = J.cell(members[0]);
      expect(block.index).toBe(index);
      expect(block.words).toBe(members);
      expect(block.a).toBe(f4GeckInvariant(family[0], a, b).a);
      expect(block.one.terms).toEqual(
        expected.filter((t) => C.cellIndex('two-sided', t.word) === index),
      );
      for (const w of members) {
        expect(J.a(w)).toBe(block.a);
        expect(J.cell(w)).toBe(block);
      }
    }
    expect(seen.size).toBe(families.length);
    const order = C.cellPreorder('two-sided');
    for (const [i, row] of order.entries()) {
      for (const [j, below] of row.entries()) {
        if (i !== j && below) {
          expect(J.a(C.twoSidedCells[i][0])).toBeGreaterThan(J.a(C.twoSidedCells[j][0]));
        }
      }
    }
    // Exercise both signed projections on every basis label without a dense product table.
    const ring = new AsymptoticHeckeAlgebra(C);
    const vector = ring.element(C.words.map((word, i) => ({ word, coefficient: i + 1 })));
    expect(ring.one.mul(vector).equals(vector)).toBe(true);
    expect(vector.mul(ring.one).equals(vector)).toBe(true);
    // P3/P5/P13 recover the signed term through an actual C-prime product.
    // Both inputs have full support and neither input is a projection.
    for (const w of [
      [0, 1, 2, 3],
      [0, 2, 1, 2, 3],
    ]) {
      expect(J.one.coefficient(w)).toBe(0n);
      const product = ring.structureConstants([...w].reverse(), w);
      const left = C.cell('left', w);
      expect(product.filter((t) => characters.has(t.word))).toEqual(
        expected.filter((d) => left.includes(d.word)),
      );
    }
    checkF4Map(C, leading);
    await checkF4Models(J, ring, leading);
    if (a === 1 && b === 2) {
      await checkTransport(J);
    }
  },
  30000,
);
