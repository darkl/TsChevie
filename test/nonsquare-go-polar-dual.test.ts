import { expect, it } from 'vitest';
import * as a from '../src/index.js';

const forms = ['split', 'nonsplit'] as const;
const rows = ['polar-r-dual', 'polar-s-dual'] as const;
const mu = a.symbolicElement('mu', { fieldDegree: 1 });
const c = a.symbolicElement('c', { fieldDegree: 2 });
const x = a.symbolicElement('x', { fieldDegree: 1 });
const z = a.symbolicElement('z', { fieldDegree: 2, norm: mu });
const zero = a.q.mul(0);

function group(n: number, form: (typeof forms)[number], projective: boolean = false) {
  if (projective) {
    if (form === 'split') {
      return a.rootdatum('pso', 2 * n);
    }
    return a.rootdatum('pso-', 2 * n);
  }
  if (form === 'split') {
    return a.rootdatum('so', 2 * n);
  }
  return a.rootdatum('so-', 2 * n);
}
function character(
  row: (typeof rows)[number] | 'steinberg',
  extension: 1 | -1 = 1,
): a.GONonsquareOuterCharacter {
  return { row, extension, multiplierCharacter: 'omega' };
}
function primary(sign: 1 | -1, partition: readonly number[]): a.SignedJordanCycle {
  let element = x;
  if (sign === -1) {
    element = z;
  }
  return {
    length: 1,
    sign,
    element,
    multiplicity: partition.reduce((s, p) => s + p, 0),
    unipotentPartition: partition,
  };
}
function point(cycles: readonly a.SignedJordanCycle[], rank: number = 0): a.GONonsquareOuterClass {
  return { multiplier: mu, scalarRoot: c, exchanged: { rank }, cycles };
}
function expression(
  n: number,
  form: (typeof forms)[number],
  row: (typeof rows)[number] | 'steinberg',
  parameter: a.GONonsquareOuterClass,
  projective: boolean = false,
  extension: 1 | -1 = 1,
) {
  if (projective) {
    return a.projectiveOrthogonalOuterCharacterExpression(
      group(n, form, true),
      character(row, extension),
      parameter,
    );
  }
  return a.goNonsquareOuterCharacterExpression(
    group(n, form),
    character(row, extension),
    parameter,
  );
}
function expectCoefficient(f: ReturnType<typeof expression>, expected: a.LaurentPolynomial) {
  if (expected.isZero) {
    expect(f.terms).toEqual([]);
    return;
  }
  expect(f.terms).toHaveLength(1);
  expect(f.terms[0].coefficient.equals(expected)).toBe(true);
  expect(f.terms[0].theta.argument).toEqual([f.parameter.multiplier.expression]);
  expect(f.characterCoordinates.map((c) => c.name)).toEqual(['omega']);
}
function coefficient(f: ReturnType<typeof expression>): a.LaurentPolynomial {
  return f.terms.reduce((sum, term) => {
    if (term.coefficient instanceof a.RationalLaurentPolynomial) {
      expect(term.coefficient.denominator).toBe(1n);
      return sum.add(term.coefficient.numerator);
    }
    return sum.add(term.coefficient);
  }, zero);
}

it('orders both polar duals and the positive Steinberg summand by exact coefficient fixtures', () => {
  // The norm cases are also the independent Hermitian flag calculation in the proof.
  const fixtures = [
    { sign: 1, partition: [1, 1], r: [1, 1], s: [1], st: [0, 1] },
    { sign: 1, partition: [2], r: [1], s: [1], st: [] },
    { sign: 1, partition: [1, 1, 1], r: [0, 1, 1, 1], s: [0, 1, 1], st: [0, 0, 0, 1] },
    { sign: 1, partition: [2, 1], r: [0, 1], s: [0, 1], st: [] },
    { sign: 1, partition: [3], r: [], s: [], st: [] },
    { sign: -1, partition: [1, 1], r: [-1, 1], s: [1], st: [0, -1] },
    { sign: -1, partition: [2], r: [-1], s: [1], st: [] },
    { sign: -1, partition: [1, 1, 1], r: [0, -1, 1, -1], s: [0, 1, -1], st: [0, 0, 0, 1] },
    { sign: -1, partition: [2, 1], r: [0, -1], s: [0, 1], st: [] },
    { sign: -1, partition: [3], r: [], s: [], st: [] },
    {
      sign: -1,
      partition: [1, 1, 1, 1],
      r: [0, 0, 0, 1, -1, 1, -1],
      s: [0, 0, 0, -1, 1, -1],
      st: [0, 0, 0, 0, 0, 0, 1],
    },
    { sign: -1, partition: [2, 1, 1], r: [0, 0, 0, 1], s: [0, 0, 0, -1], st: [] },
  ] as const;
  for (const { sign, partition, r, s, st } of fixtures) {
    const n = 1 + partition.reduce<number>((sum, part) => sum + part, 0);
    for (const form of forms) {
      for (const projective of [false, true]) {
        for (const extension of [1, -1] as const) {
          for (const [i, row] of ([...rows, 'steinberg'] as const).entries()) {
            const f = expression(
              n,
              form,
              row,
              point([primary(sign, partition)]),
              projective,
              extension,
            );
            expectCoefficient(f, new a.LaurentPolynomial([r, s, st][i]).mul(extension));
          }
        }
      }
    }
  }
});

it('separates mixed singleton contributions and recovers the canonical induced sum', () => {
  const cases = [
    {
      split: [1, 1],
      norm: [1, 1, 1],
      r: a.q.pow(3).mul(2).sub(a.q.pow(2)),
      s: a.q.pow(4).add(a.q.pow(2)),
      st: a.q.pow(4),
    },
    { split: [2], norm: [1, 1, 1], r: a.q.pow(3), s: a.q.pow(3), st: zero },
    { split: [1, 1], norm: [2, 1], r: a.q.pow(2).neg(), s: a.q.pow(2), st: zero },
    { split: [2], norm: [2, 1], r: zero, s: zero, st: zero },
  ];
  for (const { split, norm, r, s, st } of cases) {
    const parameter = point([primary(1, split), primary(-1, norm)]);
    for (const form of forms) {
      const values = [...rows, 'steinberg'] as const;
      const results = values.map((row) => expression(6, form, row, parameter));
      results.forEach((f, i) => expectCoefficient(f, [r, s, st][i]));
      const induced = a.goNonsquareOuterCharacterExpression(
        group(6, form),
        {
          row: 'weighted-line-steinberg',
          lineCharacter: 'lambda',
          multiplierCharacter: 'omega',
          extension: 1,
        },
        parameter,
      );
      // Forget only the formal line phases to compare the trivial-line induction trace.
      const sum = results.reduce((s, f) => s.add(coefficient(f)), zero);
      expect(sum.equals(coefficient(induced))).toBe(true);
      const repeated = {
        ...parameter,
        cycles: [primary(1, [1]), primary(1, [1]), primary(-1, norm)],
      };
      if (split.length === 2) {
        expect(expression(6, form, rows[0], repeated).terms).toEqual(results[0].terms);
      }
    }
  }
});

it('uses all return-field powers in general rank and vanishes on unsupported mixed support', () => {
  const longer = a.symbolicElement('longer', { fieldDegree: 4, norm: mu, normToDegree: 2 });
  const parameter = point(
    [
      primary(1, [1, 1]),
      primary(-1, [2, 1, 1]),
      { length: 2, sign: -1, element: longer, multiplicity: 2 },
    ],
    4,
  );
  for (const form of forms) {
    expectCoefficient(expression(19, form, rows[0], parameter), a.q.pow(38).neg());
    expectCoefficient(expression(19, form, rows[1], parameter), a.q.pow(38));
    for (const partition of [
      [3, 1],
      [2, 2],
    ]) {
      for (const row of rows) {
        expectCoefficient(
          expression(19, form, row, {
            ...parameter,
            cycles: [parameter.cycles[0], primary(-1, partition), parameter.cycles[2]],
          }),
          zero,
        );
      }
    }
    const zeros: readonly (readonly [number, a.GONonsquareOuterClass])[] = [
      [
        5,
        point([{ length: 2, sign: -1, element: longer, multiplicity: 2, unipotentPartition: [2] }]),
      ],
      [7, { ...point([primary(1, [1, 1])], 2), exchanged: { rank: 2, unipotentLabel: '311(11)' } }],
      [7, { ...point([primary(1, [1, 1])], 2), exchanged: { rank: 2, unipotentLabel: '311(2)' } }],
    ];
    for (const [n, p] of zeros) {
      for (const row of rows) {
        expectCoefficient(expression(n, form, row, p), zero);
      }
    }
  }
});

it('keeps involution signs and the self-dual rank-three R in arbitrary odd ranks', () => {
  for (const form of forms) {
    for (const r of [1, 2, 5, 9]) {
      const parameter = point([], r);
      const st = a.q.pow(2 * r * r).mul((-1) ** r);
      expectCoefficient(expression(2 * r + 1, form, rows[0], parameter), zero);
      expectCoefficient(expression(2 * r + 1, form, rows[1], parameter), st.neg());
      expectCoefficient(expression(2 * r + 1, form, 'steinberg', parameter), st);
    }
    for (const sign of [1, -1] as const) {
      for (const partition of [[1, 1], [2]]) {
        const parameter = point([primary(sign, partition)]);
        const original = a.goNonsquareOuterCharacterExpression(
          group(3, form),
          {
            row: 'polar-r',
            extension: 1,
            multiplierCharacter: 'omega',
          },
          parameter,
        );
        expect(expression(3, form, rows[0], parameter).terms).toEqual(original.terms);
      }
    }
  }
});

it('specializes at small odd fields and preserves full PGO descent under scalar relifts', () => {
  const nu = a.symbolicElement('nu', { fieldDegree: 1 });
  const d = a.symbolicElement('d', { fieldDegree: 2 });
  const w = a.symbolicElement('w', { fieldDegree: 2, norm: nu });
  for (const form of forms) {
    for (const [i, row] of rows.entries()) {
      for (const extension of [1, -1] as const) {
        const parameter = point([primary(-1, [2])]);
        const f = expression(3, form, row, parameter, true, extension);
        expect(f.characterConditions).toEqual([
          { kind: 'scalar-trivial', weights: [2], modulus: a.q.sub(1) },
        ]);
        const relift = expression(
          3,
          form,
          row,
          {
            multiplier: nu,
            scalarRoot: d,
            exchanged: { rank: 0 },
            cycles: [{ ...parameter.cycles[0], element: w }],
          },
          true,
          extension,
        );
        for (const q of [3, 5, 7, 9]) {
          for (const exponent of [0, (q - 1) / 2]) {
            const options = {
              fieldSize: q,
              character: [exponent],
              eigenvalues: {
                mu: new a.Rational(1, q - 1),
                c: new a.Rational(1, 2 * (q - 1)),
                z: new a.Rational(1, q * q - 1),
              },
            };
            let twist = 1;
            if (exponent > 0) {
              twist = -1;
            }
            const value = f.specialize(options).value;
            expect(value.equals([-1, 1][i] * extension * twist)).toBe(true);
            for (const root of [
              new a.Rational(3, 2 * (q - 1)),
              new a.Rational(3, 2 * (q - 1)).add(new a.Rational(1, 2)),
            ]) {
              expect(
                relift
                  .specialize({
                    ...options,
                    eigenvalues: {
                      nu: new a.Rational(3, q - 1),
                      d: root,
                      w: new a.Rational(q + 2, q * q - 1),
                    },
                  })
                  .value.equals(value),
              ).toBe(true);
            }
          }
        }
      }
    }
  }
});

it('validates rank, native labels, partitions and scalar conditions even on zero traces', () => {
  for (const form of forms) {
    for (const row of rows) {
      const f = expression(4, form, row, point([primary(-1, [3])]), true);
      expect(f.terms).toEqual([]);
      const options = {
        fieldSize: 5,
        character: [0],
        eigenvalues: {
          mu: new a.Rational(1, 4),
          c: new a.Rational(1, 8),
          z: new a.Rational(1, 24),
        },
      };
      expect(f.specialize(options).value.equals(0)).toBe(true);
      expect(() => f.specialize({ ...options, character: [1] })).toThrow(/scalar/);
      expect(() => f.specialize({ ...options, eigenvalues: { mu: 0, c: 0, z: 0 } })).toThrow();
      expect(() => f.specialize({ ...options, fieldSize: 4 })).toThrow();
      expect(() => expression(2, form, row, point([primary(1, [1])]))).toThrow(
        /rank.*three|rank.*3/,
      );
      expect(() =>
        expression(3, form, row, {
          ...point([], 1),
          exchanged: { rank: 1, unipotentLabel: 'bad' },
        }),
      ).toThrow(/native/);
      expect(() =>
        expression(3, form, row, point([{ ...primary(-1, [2]), unipotentPartition: [1] }])),
      ).toThrow(/partition/);
      expect(() =>
        a.goNonsquareOuterCharacterExpression(
          group(3, form),
          { ...character(row), multiplierCharacter: 'bad-name' },
          point([primary(-1, [2])]),
        ),
      ).toThrow(/canonical|certified/);
    }
  }
});
