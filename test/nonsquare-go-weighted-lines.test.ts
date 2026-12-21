import { expect, it } from 'vitest';
import * as a from '../src/index.js';

const mu = a.symbolicElement('mu', { fieldDegree: 1 });
const c = a.symbolicElement('c', { fieldDegree: 2 });
const x = a.symbolicElement('x', { fieldDegree: 1 });
const z = a.symbolicElement('z', { fieldDegree: 2, norm: mu });
const forms = ['split', 'nonsplit'] as const;
const one = a.q.pow(0);
const row = {
  row: 'weighted-line',
  lineCharacter: 'lambda',
  multiplierCharacter: 'omega',
  extension: 1,
} as const;

function datum(n: number, form: 'split' | 'nonsplit', projective: boolean = false) {
  if (projective) {
    return form === 'split' ? a.rootdatum('pso', 2 * n) : a.rootdatum('pso-', 2 * n);
  }
  return form === 'split' ? a.rootdatum('so', 2 * n) : a.rootdatum('so-', 2 * n);
}
function point(
  partition: readonly number[],
  element: a.SymbolicElement = x,
): a.GONonsquareOuterClass {
  return {
    multiplier: mu,
    scalarRoot: c,
    exchanged: { rank: 0 },
    cycles: [
      {
        length: 1,
        sign: 1,
        element,
        multiplicity: partition.reduce((s, p) => s + p, 0),
        unipotentPartition: partition,
      },
    ],
  };
}
function reciprocal(
  element: a.SymbolicElement,
  multiplier: a.SymbolicElement = mu,
): a.EigenvalueExpression {
  return {
    kind: 'product',
    factors: [multiplier.expression, { kind: 'power', value: element.expression, exponent: -1 }],
  };
}

it('returns ordered formal line and multiplier arguments with exact mixed coefficients', () => {
  const cases = [
    { partition: [1, 1], coefficient: a.q.add(1) },
    { partition: [2], coefficient: one },
    { partition: [2, 1], coefficient: a.q.add(1) },
    { partition: [3, 2, 1], coefficient: a.q.pow(2).add(a.q).add(1) },
  ];
  for (const { partition, coefficient } of cases) {
    const n = 1 + partition.reduce((s, p) => s + p, 0);
    for (const form of forms) {
      for (const projective of [false, true]) {
        const evaluate = projective
          ? a.projectiveOrthogonalOuterCharacterExpression
          : a.goNonsquareOuterCharacterExpression;
        for (const extension of [1, -1] as const) {
          const f = evaluate(datum(n, form, projective), { ...row, extension }, point(partition));
          expect(f.terms.map((t) => t.theta.argument)).toEqual([
            [x.expression, mu.expression],
            [reciprocal(x), mu.expression],
          ]);
          expect(f.terms.every((t) => t.coefficient.equals(coefficient.mul(extension)))).toBe(true);
          expect(f.characterCoordinates).toEqual([
            { name: 'lambda', degree: 1, sign: 1, modulus: a.q.sub(1) },
            { name: 'omega', degree: 1, sign: 1, modulus: a.q.sub(1) },
          ]);
          expect(f.characterConditions[0]).toEqual({ kind: 'nontrivial-character', coordinate: 0 });
        }
      }
    }
  }
});

it('has the singular-line permutation degree and the coupled projective scalar condition', () => {
  for (const form of forms) {
    const f = a.projectiveOrthogonalOuterCharacterExpression(datum(3, form, true), row, point([2]));
    const degree = a.q.pow(4).add(a.q.pow(3)).add(a.q).add(1);
    expect(f.degree.equals(form === 'split' ? degree.add(a.q.pow(2).mul(2)) : degree)).toBe(true);
    expect(f.characterConditions).toEqual([
      { kind: 'nontrivial-character', coordinate: 0 },
      { kind: 'scalar-trivial', weights: [1, 2], modulus: a.q.sub(1) },
    ]);
  }
});

it('keeps each split eigenvalue pair and counts Jordan blocks after merging primary slots', () => {
  const b = a.symbolicElement('b', { fieldDegree: 1 });
  const y = a.symbolicElement('y', { fieldDegree: 4, norm: mu, normToDegree: 2 });
  const input = {
    ...point([2, 1]),
    cycles: [
      ...point([2, 1]).cycles,
      { ...point([2], b).cycles[0] },
      { length: 1, sign: -1, element: z, multiplicity: 2, unipotentPartition: [2] },
      { length: 2, sign: -1, element: y, multiplicity: 2, unipotentPartition: [2] },
    ],
  } as const;
  for (const form of forms) {
    const f = a.goNonsquareOuterCharacterExpression(datum(12, form), row, input);
    expect(f.terms.map((t) => t.theta.argument)).toEqual([
      [x.expression, mu.expression],
      [reciprocal(x), mu.expression],
      [b.expression, mu.expression],
      [reciprocal(b), mu.expression],
    ]);
    expect(f.terms.map((t) => String(t.coefficient))).toEqual(['q + 1', 'q + 1', '1', '1']);
    const divided = {
      ...input,
      cycles: [...point([2]).cycles, ...point([1]).cycles, ...input.cycles.slice(1)],
    };
    const g = a.goNonsquareOuterCharacterExpression(datum(12, form), row, divided);
    expect(g.terms).toEqual(f.terms);
    expect(g.parameter.cycles).toEqual(f.parameter.cycles);
  }
});

it('allows quadratic line characters with exact cancellation and validates their domain', () => {
  for (const form of forms) {
    for (const partition of [[1, 1], [2]]) {
      const f = a.goNonsquareOuterCharacterExpression(datum(3, form), row, point(partition));
      expect(f.terms).toHaveLength(2);
      for (const q of [3, 5, 7, 9]) {
        const values = {
          fieldSize: q,
          character: [(q - 1) / 2, 1],
          eigenvalues: { mu: new a.Rational(1, q - 1), c: new a.Rational(1, 2 * (q - 1)), x: 0 },
        };
        expect(f.specialize(values).value.equals(0)).toBe(true);
        for (const exponent of [0, q - 1]) {
          expect(() => f.specialize({ ...values, character: [exponent, 1] })).toThrow(/nontrivial/);
        }
        expect(() => f.specialize({ ...values, eigenvalues: { mu: 0, c: 0, x: 0 } })).toThrow();
      }
    }
    const p = a.projectiveOrthogonalOuterCharacterExpression(datum(3, form, true), row, point([2]));
    for (const q of [5, 9]) {
      expect(
        p
          .specialize({
            fieldSize: q,
            character: [(q - 1) / 2, (q - 1) / 4],
            eigenvalues: { mu: new a.Rational(1, q - 1), c: new a.Rational(1, 2 * (q - 1)), x: 0 },
          })
          .value.equals(0),
      ).toBe(true);
    }
    expect(() =>
      p.specialize({
        fieldSize: 7,
        character: [3, 2],
        eigenvalues: { mu: new a.Rational(1, 6), c: new a.Rational(1, 12), x: 0 },
      }),
    ).toThrow(/scalar/);
  }
});

it('checks character and class conditions even when no rational eigenline occurs', () => {
  for (const form of forms) {
    const input = {
      ...point([2]),
      cycles: [{ ...point([2]).cycles[0], sign: -1 as const, element: z }],
    };
    const f = a.projectiveOrthogonalOuterCharacterExpression(datum(3, form, true), row, input);
    expect(f.terms).toEqual([]);
    const options = {
      fieldSize: 7,
      character: [2, 2],
      eigenvalues: { mu: new a.Rational(1, 6), c: new a.Rational(1, 12), z: new a.Rational(1, 48) },
    };
    expect(f.specialize(options).value.equals(0)).toBe(true);
    expect(() => f.specialize({ ...options, character: [0, 0] })).toThrow(/nontrivial/);
    expect(() => f.specialize({ ...options, character: [2, 0] })).toThrow(/scalar/);
    expect(() => f.specialize({ ...options, fieldSize: 4 })).toThrow();
    expect(() =>
      a.goNonsquareOuterCharacterExpression(datum(3, form), row, {
        ...input,
        cycles: [{ ...input.cycles[0], unipotentPartition: [1] }],
      }),
    ).toThrow(/partition/);
    expect(() =>
      a.goNonsquareOuterCharacterExpression(datum(3, form), row, {
        ...input,
        cycles: [],
        exchanged: { rank: 1, unipotentLabel: 'not-a-label' },
      }),
    ).toThrow(/native/);
  }
});

it('uses exchanged unipotent labels without adding non-rational eigenlines', () => {
  for (const form of forms) {
    for (const unipotentLabel of ['311(11)', '311(2)']) {
      const input = { ...point([2]), exchanged: { rank: 2, unipotentLabel } };
      const f = a.goNonsquareOuterCharacterExpression(datum(7, form), row, input);
      expect(f.parameter.exchanged.unipotentLabel).toBe(unipotentLabel);
      expect(f.terms.map((t) => t.theta.argument)).toEqual([
        [x.expression, mu.expression],
        [reciprocal(x), mu.expression],
      ]);
      expect(f.terms.every((t) => t.coefficient.equals(1))).toBe(true);
    }
  }
});

it('preserves projective scalar relifts and both roots with the explicit component twist', () => {
  const nu = a.symbolicElement('nu', { fieldDegree: 1 });
  const d = a.symbolicElement('d', { fieldDegree: 2 });
  const b = a.symbolicElement('b', { fieldDegree: 1 });
  for (const form of forms) {
    for (const partition of [[1, 1], [2]]) {
      for (const extension of [1, -1] as const) {
        const f = a.projectiveOrthogonalOuterCharacterExpression(
          datum(3, form, true),
          { ...row, extension },
          point(partition),
        );
        const relift = {
          ...point(partition, b),
          multiplier: nu,
          scalarRoot: d,
        };
        const g = a.projectiveOrthogonalOuterCharacterExpression(
          datum(3, form, true),
          { ...row, extension },
          relift,
        );
        expect(g.terms.map((t) => t.theta.argument)).toEqual([
          [b.expression, nu.expression],
          [reciprocal(b, nu), nu.expression],
        ]);
        const options = {
          fieldSize: 7,
          character: [2, 2],
          eigenvalues: { mu: new a.Rational(1, 6), c: new a.Rational(1, 12), x: 0 },
        };
        const expected = -extension * (partition.length === 2 ? 8 : 1);
        expect(f.specialize(options).value.equals(expected)).toBe(true);
        for (const root of [1, 3]) {
          expect(
            g
              .specialize({
                ...options,
                eigenvalues: {
                  nu: new a.Rational(1, 2),
                  d: new a.Rational(root, 4),
                  b: new a.Rational(1, 6),
                },
              })
              .value.equals(expected),
          ).toBe(true);
        }
        expect(() => f.specialize({ ...options, character: [2, 0] })).toThrow(/scalar/);
      }
    }
  }
});

it('respects the opposite-line character equivalence in exact cyclotomic arithmetic', () => {
  for (const form of forms) {
    const f = a.goNonsquareOuterCharacterExpression(datum(4, form), row, point([2, 1]));
    for (const q of [7, 13]) {
      const options = {
        fieldSize: q,
        eigenvalues: {
          mu: new a.Rational(1, q - 1),
          c: new a.Rational(1, 2 * (q - 1)),
          x: new a.Rational(2, q - 1),
        },
      };
      expect(f.specialize({ ...options, character: [1, 3] }).value).toEqual(
        f.specialize({ ...options, character: [-1, 4] }).value,
      );
    }
  }
});

it('rejects invalid line-character names and rank two', () => {
  for (const lineCharacter of ['', 'not a name', 'omega']) {
    expect(() =>
      a.goNonsquareOuterCharacterExpression(
        datum(3, 'split'),
        { ...row, lineCharacter },
        point([2]),
      ),
    ).toThrow(/line character|distinct/);
  }
  expect(() => a.goNonsquareOuterCharacterExpression(datum(2, 'split'), row, point([1]))).toThrow(
    /rank.*three|rank.*3/,
  );
});

it('agrees with the independently marked F7 weighted matrix action', () => {
  // Q=x²+3y²+e*xy+uv+wz, where e=0/6 gives split/nonsplit.
  // g=(3y,x,u,3v,w,3z), or (3y,x,u+w,3v,w,3z-3v).
  for (const form of forms) {
    for (const mixed of [false, true]) {
      const counts = new Map<number, number>();
      const extra = form === 'split' ? 0 : 6;
      for (let index = 1; index < 7 ** 6; index++) {
        let rest = index;
        const v = Array.from({ length: 6 }, () => {
          const t = rest % 7;
          rest = Math.floor(rest / 7);
          return t;
        });
        const Q = (v[0] ** 2 + 3 * v[1] ** 2 + extra * v[0] * v[1] + v[2] * v[3] + v[4] * v[5]) % 7;
        if (Q !== 0) {
          continue;
        }
        const w = [
          3 * v[1],
          v[0],
          v[2] + (mixed ? v[4] : 0),
          3 * v[3],
          v[4],
          3 * v[5] - (mixed ? 3 * v[3] : 0),
        ];
        const first = v.findIndex((t) => t !== 0);
        const eigenvalue = (((w[first] * [0, 1, 4, 5, 2, 3, 6][v[first]]) % 7) + 7) % 7;
        if (w.every((t, i) => (t - eigenvalue * v[i]) % 7 === 0)) {
          counts.set(eigenvalue, (counts.get(eigenvalue) ?? 0) + 1);
        }
      }
      expect([...counts.keys()].sort()).toEqual([1, 3]);
      expect(counts.get(1)).toBe(mixed ? 6 : 48);
      expect(counts.get(3)).toBe(mixed ? 6 : 48);
      const zeta = a.CyclotomicNumber.rootOfUnity(3);
      const independent = zeta
        .mul(a.CyclotomicNumber.of(counts.get(1) ?? 0).add(zeta.mul(counts.get(3) ?? 0)))
        .div(6);
      expect(independent.equals(mixed ? -1 : -8)).toBe(true);
      const f = a.goNonsquareOuterCharacterExpression(
        datum(3, form),
        row,
        point(mixed ? [2] : [1, 1], a.symbolicConstant(1)),
      );
      expect(
        f.specialize({
          fieldSize: 7,
          character: [2, 2],
          eigenvalues: { mu: new a.Rational(1, 6), c: new a.Rational(1, 12) },
        }).value,
      ).toEqual(independent);
    }
  }
});
