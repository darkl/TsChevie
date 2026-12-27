import { polynomial } from '../src/unipotent/class-functions/selection/Exact.js';
import { expect, it } from 'vitest';
import {
  q,
  Rational,
  CyclotomicHalfPolynomial as Polynomial,
  spinJordanTransport,
  spinorNorm,
  spinDiagonalCocycle,
  ordinaryF4SpinClass,
  ordinaryCharacterSelector,
} from '../src/index.js';

function table(n: number, entry: (i: number, j: number) => number) {
  return Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => entry(i, j)));
}
function diagonal(a: readonly number[]) {
  return table(a.length, (i, j) => Number(i === j) * a[i]);
}

it('recovers the proper isometry from a regular Jordan chain including an adjoint correction', () => {
  for (const n of [3, 5, 9]) {
    const gram = table(n, (i, j) => Number(i + j === n - 1) * (-1) ** i);
    const cayley = table(n, (i, j) => Number(i === j + 1));
    const powers = Array<number>(n).fill(1);
    powers[0] = 2;
    powers[n - 1] = 3;
    // L → L+L³ changes the generator with unit leading term.
    // Then apply the torus diag(2,1,…,1,1/2) of nonsquare spinor norm.
    const changed = table(
      n,
      (i, j) => Number(i - j === 1 || i - j === 3) * powers[i] * powers[n - 1 - j],
    );
    const pair = { fieldSize: 5, gram, reference: { cayley }, actual: { cayley: changed } };
    const h = spinJordanTransport(pair);
    expect(spinorNorm(h)).toBe(-1);
    expect(spinorNorm(spinJordanTransport({ ...pair, actual: { cayley } }))).toBe(1);
    if (n === 9) {
      const p = ordinaryCharacterSelector({ kind: 'f4', qMod12: 5 });
      expect(ordinaryF4SpinClass(p, [9], pair).label).toBe('9(z)');
      expect(() => ordinaryF4SpinClass(p, [5, 3, 1], pair)).toThrow(/partition/);
    }
  }
});
it('handles alternating primitive spaces and detects an improper very-even match', () => {
  const gram = table(4, (i, j) => Number(i + j === 3));
  const cayley = table(4, (i, j) => Number(i === 1 && j === 0) - Number(i === 3 && j === 2));
  const pair = { fieldSize: 5, gram, reference: { cayley } };
  const actual = { cayley: cayley.map((r) => r.map((x) => 2 * x)) };
  expect(spinorNorm(spinJordanTransport({ ...pair, actual }))).toBe(-1);
  const swap = [3, 1, 2, 0];
  expect(() =>
    spinJordanTransport({
      ...pair,
      actual: { cayley: table(4, (i, j) => cayley[swap[i]][swap[j]]) },
    }),
  ).toThrow(/proper/);
  const identity = { cayley: table(4, () => 0) };
  expect(() => spinJordanTransport({ ...pair, reference: identity, actual: identity })).toThrow(
    /spinor/,
  );
});
it('constructs a rational transporter on the restriction of scalars of a three-chain over F₉', () => {
  // Multiplication by i in F₉ and trace matrix in (1,i), i²=−1.
  const generator = table(
    6,
    (i, j) => Number(j % 2 === 0 && i === j + 1) - Number(i % 2 === 0 && j === i + 1),
  );
  const gram = table(
    6,
    (i, j) =>
      Number(Math.floor(i / 2) + Math.floor(j / 2) === 2 && i % 2 === j % 2) *
      (2 - (i % 2)) *
      (-1) ** Math.floor(i / 2),
  );
  const cayley = table(6, (i, j) => Number(i === j + 2));
  // diag(1−i,1,(1−i)⁻¹) has spinor sign −1. Both subdiagonal entries
  // become (1−i)⁻¹=−1−i.
  const adjusted = table(6, (i, j) => -cayley[i][j] - (generator[i][j + 2] ?? 0));
  const pair = {
    fieldSize: 9,
    generator,
    gram,
    reference: { cayley },
    actual: { cayley: adjusted },
  };
  expect(spinorNorm(spinJordanTransport(pair))).toBe(-1);
  expect(() =>
    spinJordanTransport({ ...pair, generator: diagonal(Array<number>(6).fill(1)) }),
  ).toThrow(/generator/);
});

it('derives the ambient volume bit of a nonsquare similitude in the chosen maximal family', () => {
  const gram = table(8, (i, j) => Number(i + j === 7));
  const reference = diagonal(Array<number>(8).fill(1)).slice(0, 4);
  const matrix = diagonal([2, 2, 2, 2, 1, 1, 1, 1]);
  const h = { fieldSize: 5, gram, matrix, reference };
  expect(spinDiagonalCocycle(h)).toBe(0);
  expect(spinDiagonalCocycle({ ...h, matrix: diagonal([4, 2, 2, 2, 1, 1, 1, 3]) })).toBe(1);
  const opposite = [...reference.slice(1), reference[0].slice().reverse()];
  expect(spinDiagonalCocycle({ ...h, reference: opposite })).toBe(1);
  expect(() => spinDiagonalCocycle({ ...h, matrix: diagonal(Array<number>(8).fill(1)) })).toThrow(
    /nonsquare/,
  );
});

it('recovers the cocycle from the two images of the regular (3,1) Jordan class', () => {
  const gram = [
    [0, 0, 1, 0],
    [0, -1, 0, 0],
    [1, 0, 0, 0],
    [0, 0, 0, 1],
  ];
  const reference = {
    cayley: [
      [0, 0, 0, 0],
      [1, 0, 0, 0],
      [0, 1, 0, 0],
      [0, 0, 0, 0],
    ],
  };
  // Scale <e₀,e₁+e₃> by −1, fixing <e₂,e₁−e₃> over F₃.
  const actual = {
    cayley: [
      [0, 0, 0, 0],
      [0, 0, 0, 0],
      [0, 0, 0, -1],
      [1, 0, 0, 0],
    ],
  };
  const point = { fieldSize: 3, gram, reference, actual };
  const first = [
    [1, 0, 0, 0],
    [0, 1, 0, 1],
  ];
  expect(spinDiagonalCocycle({ ...point, first })).toBe(0);
  expect(spinDiagonalCocycle({ ...point, first: [first[0], [0, 1, 0, -1]] })).toBe(1);
  expect(() => spinDiagonalCocycle({ ...point, first, actual: reference })).toThrow(/Jordan/);
});

// CTblLib 1.3.11, 2.O8+(3), degree-1456 quartet on the regular
// unipotent class. Three rows coincide. The matching is fixed on the
// inducing word, independently of this nonseparating column.
it('uses the formal vacuum cocycle before inducing the two half-spin rows', () => {
  const p = ordinaryCharacterSelector({
    kind: 'half-spin',
    dimension: 8,
    form: 'split',
    quotient: 0,
    qMod8: 3,
    sector: 'split',
    volume: 0,
  });
  const rows = p
    .characters({ limit: 1000 })
    .items.filter(
      (r) =>
        r.inputs.length === 0 &&
        r.marks.some(
          (m) => m.kind === 'packet' && m.label.symbol.join('|') === '2|0' && m.coveringSign === -1,
        ),
    );
  expect(rows).toHaveLength(2);
  const c = p
    .classes({ limit: 3000 })
    .items.find(
      (x) =>
        x.marks.some(
          (m) =>
            m.kind === 'cayley' &&
            m.eigenvalue === 1 &&
            m.partition.join() === '7,1' &&
            m.signs.join() === '1,1',
        ) && x.marks.some((m) => m.kind === 'lift' && m.lift === 1 && m.spinor === 1),
    )!;
  const a = Polynomial.of(q.add(1)).scale(new Rational(1, 4));
  const b = a.add(Polynomial.of(q.neg()));
  const h = {
    fieldSize: 3,
    gram: table(8, (i, j) => Number(i + j === 7)),
    reference: diagonal(Array<number>(8).fill(1)).slice(0, 4),
    matrix: diagonal([-1, -1, -1, -1, 1, 1, 1, 1]),
  };
  for (const [i, r] of rows.entries()) {
    const pair = { characterId: r.id, classId: c.id };
    expect(p.nextComparison(pair)).toBeNull();
    const { value } = p.expression(pair);
    if (value.kind !== 'generic') {
      throw new Error('Expected one formula');
    }
    expect(value.terms.items.map((t) => t.coefficient)).toEqual(
      [
        [b, a],
        [a, a],
      ][i].map((x) => polynomial(x)),
    );
    expect(p.specialize(pair, { fieldSize: 3 }).a.coefficients).toEqual([['-1', '2'][i]]);
    const geometry = { 'diagonal-cocycle/{}': h };
    expect(p.expression({ ...pair, spin: { geometry } }).value).toEqual(value);
    expect(() => p.expression({ ...pair, spin: { diagonalCocycle: 1 } })).toThrow(/cocycle/);
  }
});
