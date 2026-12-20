import { expect, it } from 'vitest';
import * as a from '../src/index.js';
import { identity, matrixPower, multiply, transpose } from '../src/algebra/Matrix.js';

// The Sp8 GGGR calculation and relative table check are in
// sp8-gelfand-graev-projector.test.ts. Here we pin the input conventions.

function mixedPoint(): a.SymplecticSemisimpleCycleParameter {
  return {
    kind: 'symplectic',
    stratum: 'semisimple-cycles',
    cycles: [],
    selfDualBlocks: [
      {
        rank: 3,
        element: a.symbolicConstant(1),
        unipotentClass: { characteristic: 0, label: '42(11,11)' },
      },
      {
        rank: 1,
        element: a.symbolicConstant(-1),
        unipotentClass: { characteristic: 0, label: '2(2)' },
      },
    ],
  };
}

const orders: readonly a.SymbolRows[] = [
  [[0, 1, 2, 3], []],
  [[], [0, 1, 2, 3]],
];
it('preserves the ordered Sp8 mixed discriminator in both Gauss-root branches', () => {
  for (const [j, negative] of orders.entries()) {
    const value = a.symplecticInvolutionSeriesExpression(
      a.rootdatum('sp', 8),
      { negative, factors: [] },
      mixedPoint(),
    );
    const radical = j === 0 ? '-1/2' : '1/2';
    expect(
      value.branches.map(({ qMod4, terms }) => {
        expect(terms).toHaveLength(1);
        expect(terms[0].theta.argument).toEqual([]);
        return [qMod4, terms[0].coefficient.toCanonical(4)];
      }),
    ).toEqual([
      [
        1,
        [
          [2, ['-1/4', '0']],
          [3, [radical, '0']],
          [6, ['-1/4', '0']],
        ],
      ],
      [
        3,
        [
          [2, ['1/4', '0']],
          [3, ['0', radical]],
          [6, ['1/4', '0']],
        ],
      ],
    ]);
  }
});

/** Sum psi(c*x^2) on F_p[t]/(t^2-d), with psi(x)=E(p)^Tr(x). */
function quadraticTraceSum(p: number, d: number, scalar: 'one' | 't') {
  let sum = a.CyclotomicNumber.of(0);
  for (let x = 0; x < p; x++) {
    for (let y = 0; y < p; y++) {
      const trace = scalar === 'one' ? 2 * (x * x + d * y * y) : 4 * d * x * y;
      sum = sum.add(a.CyclotomicNumber.rootOfUnity(p, trace));
    }
  }
  return sum;
}

it('distinguishes the trace-compatible additive character from the positive square root', () => {
  // Both quadratics are irreducible. These are direct exact sums, with no
  // use of Hasse-Davenport or of the ordinary-character evaluator as oracle.
  expect(quadraticTraceSum(3, 2, 'one').equals(3)).toBe(true);
  expect(quadraticTraceSum(5, 2, 'one').equals(-5)).toBe(true);
  // In F25, t has nonsquare norm -2, so rescaling psi by t changes the sign.
  expect(quadraticTraceSum(5, 2, 't').equals(5)).toBe(true);
});

it('selects opposite Sp8 symbols at the square four-mark over F9 and F25', () => {
  // On these quadratic extensions eta(-2)=1 and G0=p. The independent
  // trace sum gives the sign of the difference on the anisotropic fibre.
  for (const [p, selected, expected] of [
    [3, 1, -171n],
    [5, 0, -3975n],
  ] as const) {
    const g = quadraticTraceSum(p, 2, 'one').toBigInt();
    const sign = -g / BigInt(p);
    expect(sign).toBe(selected === 0 ? 1n : -1n);
    const row = a.symplecticInvolutionSeriesExpression(
      a.rootdatum('sp', 8),
      { negative: orders[selected], factors: [] },
      mixedPoint(),
    );
    expect(row.specialize({ fieldSize: p * p, eigenvalues: {} }).value.toBigInt()).toBe(expected);
  }
});

for (const [weights, dimension] of [
  [[3, 1, 1, 1], 13],
  [[5, 3, 3, 3, 1, 1, 1, 1, 1], 68],
] as const) {
  it('pins the even wave-front grading in symplectic rank ' + weights.length, () => {
    // Positive C_n roots are 2e_i and e_i +/- e_j, with i<j.
    const grades: number[] = weights.map((x) => 2 * x);
    for (let i = 0; i < weights.length; i++) {
      for (let j = i + 1; j < weights.length; j++) {
        grades.push(weights[i] - weights[j], weights[i] + weights[j]);
      }
    }
    expect(grades.every((x) => x % 2 === 0)).toBe(true);
    expect(grades.filter((x) => x >= 2)).toHaveLength(dimension);
  });
}

for (const length of [2, 4, 6]) {
  it('retains the Cayley primitive-form scalar on a chain of length ' + length, () => {
    const e = identity(length).map((row, i) => row.map((_, j) => Number(j === i + 1)));
    const form = identity(length).map((row, i) =>
      row.map((_, j) => (i + j === length - 1 ? (-1) ** i : 0)),
    );
    const skew = multiply(transpose(e), form);
    const opposite = multiply(form, e);
    expect(skew.map((row, i) => row.map((x, j) => x + opposite[i][j]))).toEqual(
      e.map((row) => row.map(() => 0)),
    );

    // u=(1+e)(1-e)^-1=1+2e+...+2e^(length-1), over Z[1/2].
    const u = identity(length);
    for (let k = 1; k < length; k++) {
      const power = matrixPower(e, k);
      for (let i = 0; i < length; i++) {
        for (let j = 0; j < length; j++) {
          u[i][j] += 2 * power[i][j];
        }
      }
    }
    expect(multiply(multiply(transpose(u), form), u)).toEqual(form);
    const nilpotent = u.map((row, i) => row.map((x, j) => x - Number(i === j)));
    const primitive = multiply(transpose(matrixPower(nilpotent, length - 1)), form);
    // Last basis vector generates the chain. The Cayley-e form has value 1.
    expect(primitive[length - 1][length - 1]).toBe(2 ** (length - 1));
  });
}
