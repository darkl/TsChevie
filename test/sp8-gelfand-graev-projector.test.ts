import { expect, it } from 'vitest';
import * as a from '../src/index.js';

const sp = a.rootdatum('sp', 8);
const symbols: readonly a.SymbolRows[] = [
  [[0, 1, 2, 3], []],
  [[], [0, 1, 2, 3]],
];

function point(label: string): a.SymplecticSemisimpleCycleParameter {
  return {
    kind: 'symplectic',
    stratum: 'semisimple-cycles',
    cycles: [],
    selfDualBlocks: [
      {
        rank: 4,
        element: a.symbolicConstant(1),
        unipotentClass: { characteristic: 0, label },
      },
    ],
  };
}

function rows(label: string) {
  return symbols.map((negative) =>
    a.symplecticInvolutionSeriesExpression(
      sp,
      { negative, factors: [], descent: 'psp' },
      point(label),
    ),
  );
}

const mark = (sign: number) => (sign === 1 ? '11' : '2');
const i = a.CyclotomicNumber.rootOfUnity(4);
const zeta = a.CyclotomicNumber.rootOfUnity(3);
const root = zeta.sub(zeta.mul(zeta)); // i * sqrt(3)

it('checks the unipotent inputs of the Sp8 projector in both symbolic branches', () => {
  const t = a.LaurentPolynomial.of(1).sub(a.q);
  const zero = a.LaurentPolynomial.of(0);
  const check = (label: string, sum: a.LaurentPolynomial, difference: a.LaurentPolynomial) => {
    // P,M in the proof. The actual difference carries epsilon * G0.
    for (const [j, row] of rows(label).entries()) {
      expect(row.branches.map((b) => b.qMod4)).toEqual([1, 3]);
      for (const { qMod4, terms } of row.branches) {
        expect(terms.length).toBeLessThanOrEqual(1);
        expect(terms[0]?.theta.argument ?? []).toEqual([]);
        const phase = qMod4 === 1 ? a.CyclotomicNumber.of(1) : i.neg();
        const expected = a.CyclotomicHalfPolynomial.of(sum)
          .add(
            a.CyclotomicHalfPolynomial.of(difference)
              .shift(0.5)
              .scale(phase.mul(1 - 2 * j)),
          )
          .shift(3)
          .scale(new a.Rational(1, 4));
        const actual = terms[0]?.coefficient ?? new a.CyclotomicHalfPolynomial([]);
        expect(actual.toCanonical(4), label).toEqual(expected.toCanonical(4));
      }
    }
  };
  check('221111(11)', t.pow(3), zero);
  check('3311', t.pow(2), zero);
  for (const sign of [1, -1]) {
    const key = mark(sign);
    check('41111(' + key + ')', t.pow(2), t.pow(2).mul(sign));
    check('332(' + key + ')', t, t.mul(-sign));
    check('22211(' + key + ')', t.pow(3), a.q.mul(t.pow(2)).mul(-sign));
    check('2222(' + key + ')', t.pow(3).sub(t.mul(a.q.pow(2)).mul(1 - sign)), zero);
    for (const four of [1, -1]) {
      const marks = '(' + key + ',' + mark(four) + ')';
      check('4211' + marks, t, t.mul(four));
      const p = a.LaurentPolynomial.of(1 - sign);
      check('422' + marks, p, p.mul(four));
    }
  }
});

// Work in Q(zeta_3) throughout the finite check, including the projector.
function atThree(value: a.CyclotomicRadicalValue) {
  if (!value.b.isZero && value.radicand !== 3n) {
    throw new Error('Unexpected square root at q = 3');
  }
  return value.a.add(value.b.mul(i.neg()).mul(root));
}

const at = { fieldSize: 3, eigenvalues: {} };

it('matches CTblLib S8(3) columns 76–79 relative to the row 2 Weil mark', () => {
  // CTblLib 1.3.11 ctosymp2.tbl. The upper shear acts by psi(a*x^2/2).
  for (const [column, cube, centralizer, exponent] of [
    [76, 5, 157464, 2],
    [77, 6, 157464, 1],
    [78, 5, 78732, 0],
    [79, 6, 78732, 0],
  ] as const) {
    const shear = cube === 5 ? 1 : -1;
    const weil = a.symplecticWeilExpression(
      sp,
      { parity: 'even', phase: -1, descent: 'psp' },
      point('2111111(' + mark(shear) + ')'),
    );
    expect(
      atThree(weil.specialize(at).value)
        .mul(2)
        .equals(root.mul(-27 * shear).add(1)),
    ).toBe(true);
    // At q=3 the cube has parameter 2*gamma_4 and a4 has sign gamma_4.
    const two = 3 - centralizer / (2 * 3 ** 9);
    const [A, B] = rows('422(' + mark(two) + ',' + mark(-shear) + ')');
    const expected =
      exponent === 0
        ? a.CyclotomicNumber.of(0)
        : a.CyclotomicNumber.rootOfUnity(3, exponent).mul(-27);
    expect(atThree(A.specialize(at).value).equals(expected), 'column ' + column).toBe(true);
    expect(atThree(B.specialize(at).value).equals(expected.conjugate()), 'column ' + column).toBe(
      true,
    );
  }
});

// The defining sum over U(F3), without cuspidal cancellation or Fourier reduction.
// F3 entries are represented by their quadratic signs 0,1,-1.
function sign(n: number): number {
  return (((n % 3) + 4) % 3) - 1;
}

// Diagonalize by congruence. If all diagonals vanish, add two paired vectors.
function form(M: number[][]): [number, number] {
  const pivot = M.findIndex((row, j) => sign(row[j]) !== 0);
  if (pivot < 0) {
    const j = M.findIndex((row) => row.some((x) => sign(x) !== 0));
    if (j < 0) {
      return [0, 1];
    }
    const k = M[j].findIndex((x) => sign(x) !== 0);
    M[j] = M[j].map((x, l) => x + M[k][l]);
    for (const row of M) {
      row[j] += row[k];
    }
    return form(M);
  }
  const d = sign(M[pivot][pivot]);
  const rest = M.map((_, j) => j).filter((j) => j !== pivot);
  const [r, u] = form(
    rest.map((j) => rest.map((k) => sign(M[j][k] - d * M[j][pivot] * M[pivot][k]))),
  );
  return [r + 1, d * u];
}

function squareZero(rank: number, det: number) {
  if (rank === 0) {
    return '11111111';
  }
  // T is the negative primitive matrix in the Cayley frame. The factor
  // from 2X cancels that negation over F3. The split origin alternates.
  return (
    '2'.repeat(rank) +
    '1'.repeat(8 - 2 * rank) +
    '(' +
    mark(det * (-1) ** ((rank * (rank - 1)) / 2)) +
    ')'
  );
}

function nonzero(b: number[], S: number[][], rank: number, det: number) {
  const h = S.map((row) => sign(row.reduce((x, y, j) => x + y * b[j], 0)));
  const s = sign(h.reduce((x, y, j) => x + y * b[j], 0));
  if (s !== 0) {
    if (rank === 1) {
      return '41111(' + mark(s) + ')';
    }
    const partition = rank === 2 ? '4211' : '422';
    return partition + '(' + mark(-det * s) + ',' + mark(s) + ')';
  }
  if (h.some((x) => x !== 0)) {
    return rank === 2 ? '3311' : '332(' + mark(-det) + ')';
  }
  return squareZero(rank + 2, -det);
}

function digits(code: number, size: number) {
  return Array.from({ length: size }, (_, j) => Math.floor(code / 3 ** j) % 3);
}

function distribution(delta: number) {
  const counts = new Map<string, number[]>();
  function add(label: string, exponent: number, count: number) {
    const bins = counts.get(label) ?? [0, 0, 0];
    bins[(sign(exponent) + 3) % 3] += count;
    counts.set(label, bins);
  }
  for (let code = 0; code < 3 ** 6; code++) {
    const [a, b, c, d, e, f] = digits(code, 6);
    const S = [
      [a, b, c],
      [b, d, e],
      [c, e, f],
    ];
    const [rank, det] = form(S.map((row) => row.slice()));
    const phase = a - d - delta * f;
    for (let j = 1; j < 27; j++) {
      const x = digits(j, 3);
      add(nonzero(x, S, rank, det), phase - 2 * x[0], 3 ** 4); // y,r arbitrary
    }
    // b=0. Include every y,r with the original phase.
    for (let j = 0; j < 81; j++) {
      const [r, ...y] = digits(j, 4);
      const T = [[r, ...y], ...S.map((row, k) => [y[k], ...row])];
      add(squareZero(...form(T)), phase, 1);
    }
  }
  return counts;
}

it('computes the exact F3 GGGR numerators on both fibres and both additive signs', () => {
  const counts = [distribution(1), distribution(-1)];
  const values = new Map(
    [...counts[0].keys()].map((label) => [
      label,
      rows(label).map((row) => atThree(row.specialize(at).value)),
    ]),
  );
  for (const [j, bins] of counts.entries()) {
    expect([...bins.values()].flat().reduce((x, y) => x + y, 0)).toBe(3 ** 13);
    for (const scale of [1, -1]) {
      const totals = [a.CyclotomicNumber.of(0), a.CyclotomicNumber.of(0)];
      for (const [label, [n0, n1, n2]] of bins) {
        const weight = a.CyclotomicNumber.rootOfUnity(3, scale)
          .mul(n1 - n2)
          .add(n0 - n2);
        const pair = values.get(label);
        if (!pair) {
          throw new Error('Missing rational Sp8 column ' + label);
        }
        pair.forEach((value, k) => {
          totals[k] = totals[k].add(weight.mul(value));
        });
      }
      const expected = scale === 1 ? [0n, 3n ** 13n] : [3n ** 13n, 0n];
      expect(totals.map((v) => v.toBigInt())).toEqual(j === 0 ? expected : [0n, 0n]);
    }
  }
});
