import { expect, it } from 'vitest';
import * as a from '../src/index.js';

type Mark = '2(11)' | '2(2)';
type Powers = readonly [number, number];

function point(partition: readonly number[], label: Mark): a.SymplecticSemisimpleCycleParameter {
  const mu = a.symbolicElement('mu', { fieldDegree: 1 });
  return {
    kind: 'symplectic',
    stratum: 'semisimple-cycles',
    multiplier: mu,
    cycles: [
      {
        length: 1,
        sign: 1,
        multiplicity: partition.reduce((x, y) => x + y, 0),
        element: a.symbolicElement('x', { fieldDegree: 1 }),
        unipotentPartition: partition,
      },
    ],
    selfDualBlocks: [
      {
        rank: 1,
        element: a.symbolicElement('rho', { fieldDegree: 2 }),
        unipotentClass: { characteristic: 0, label },
      },
    ],
  };
}
function row(m: number, steinberg: boolean = false): a.SymplecticJordanCharacter {
  return {
    characteristic: 0,
    residual: { rank: 2, characterIndex: 5 },
    factors: [
      {
        degree: 1,
        sign: 1,
        partition: steinberg ? Array<number>(m).fill(1) : [m],
        character: 'eta',
      },
    ],
    multiplierCharacter: 'omega',
  };
}

/** Test-only base-field identities: F(x)=x and N_(q^d/q)(x)=x^d.
 * This reads typed trees; it neither parses display text nor calls a matcher. */
function powers(value: a.EigenvalueExpression, xName: string = 'x'): Powers {
  switch (value.kind) {
    case 'constant':
      expect(value.value).toBe(1);
      return [0, 0];
    case 'eigenvalue':
      expect(value.degree).toBe(1);
      if (value.name === xName) return [1, 0];
      if (value.name === 'mu') return [0, 1];
      throw new Error('Unexpected ordinary character argument ' + value.name);
    case 'power': {
      const [x, mu] = powers(value.value, xName);
      return [x * value.exponent, mu * value.exponent];
    }
    case 'frobenius':
      return powers(value.value, xName);
    case 'norm': {
      const [x, mu] = powers(value.value, xName);
      expect(value.fromDegree % value.toDegree).toBe(0);
      const d = value.fromDegree / value.toDegree;
      return [d * x, d * mu];
    }
    case 'product':
      return value.factors.reduce<Powers>(
        (sum, factor) => {
          const next = powers(factor, xName);
          return [sum[0] + next[0], sum[1] + next[1]];
        },
        [0, 0],
      );
    default:
      throw new Error('The odd-field parabolic calculation uses no scalar square-root argument');
  }
}
function coefficients(expression: a.SymplecticCharacterExpressionData, xName: string = 'x') {
  const values = new Map<string, a.Rational[]>();
  for (const term of expression.terms) {
    expect(term.orthogonalPhase).toBeUndefined();
    expect(term.qMod4).toBeUndefined();
    expect(term.theta.argument).toHaveLength(2);
    expect(powers(term.theta.argument[1], xName)).toEqual([0, 1]);
    const key = JSON.stringify(powers(term.theta.argument[0], xName));
    const old = values.get(key) ?? [];
    for (let d = 0; d <= term.coefficient.degree; d++) {
      old[d] = (old[d] ?? new a.Rational(0)).add(a.Rational.of(term.coefficient.coefficient(d)));
    }
    values.set(key, old);
  }
  for (const [key, value] of values) {
    if (value.every((coefficient) => coefficient.equals(0))) values.delete(key);
  }
  return values;
}
function check(
  expression: a.SymplecticCharacterExpressionData,
  counts: readonly (readonly number[])[],
  sign: 1 | -1,
  xName: string = 'x',
) {
  const actual = coefficients(expression, xName);
  const m = counts.length - 1;
  const expectedKeys: string[] = [];
  for (const [k, polynomial] of counts.entries()) {
    const key = JSON.stringify([2 * k - m, m - k]);
    if (polynomial.length === 0) continue;
    expectedKeys.push(key);
    const value = actual.get(key);
    expect(value, key).toBeDefined();
    const length = Math.max(value!.length, polynomial.length + 1);
    const twice = Array.from({ length }, (_, d) =>
      (value![d] ?? new a.Rational(0)).mul(2).toString(),
    );
    const expected = Array.from({ length }, (_, d) =>
      String((polynomial[d] ?? 0) + sign * (polynomial[d - 1] ?? 0)),
    );
    expect(twice, key).toEqual(expected);
  }
  expect([...actual.keys()].sort()).toEqual(expectedKeys.sort());
}

// Literal Gaussian counts of invariant k-spaces for identity on an m-space.
// Ascending coefficients in q; independently obtained from finite subspace counting.
const subspaces = [
  [[1], [1]],
  [[1], [1, 1], [1]],
  [[1], [1, 1, 1], [1, 1, 1], [1]],
  [[1], [1, 1, 1, 1], [1, 1, 2, 1, 1], [1, 1, 1, 1], [1]],
] as const;

it.each([1, 2, 3, 4])('checks the nonuniform ordinary induced family, linear rank %i', (m) => {
  for (const [label, sign] of [
    ['2(11)', 1],
    ['2(2)', -1],
  ] as const) {
    const group = a.rootdatum('csp', 2 * (m + 2));
    const parameter = point(Array<number>(m).fill(1), label);
    check(a.symplecticCharacterExpression(group, row(m), parameter), subspaces[m - 1], sign);
    check(
      a.symplecticCharacterExpression(group, row(m), point([m], label)),
      Array.from({ length: m + 1 }, () => [1]),
      sign,
    );
  }
});

it('keeps a nonidentity free primary and both exchanged rational marks', () => {
  for (const [label, sign] of [
    ['2(11)', 1],
    ['2(2)', -1],
  ] as const) {
    check(
      a.symplecticCharacterExpression(a.rootdatum('csp', 10), row(3), point([2, 1], label)),
      [[1], [1, 1], [1, 1], [1]],
      sign,
    );
  }
});

it.each([1, 2, 3, 4])('checks a second ordinary row with GL Steinberg, linear rank %i', (m) => {
  for (const [label, sign] of [
    ['2(11)', 1],
    ['2(2)', -1],
  ] as const) {
    const group = a.rootdatum('csp', 2 * (m + 2));
    const counts = subspaces[m - 1].map((polynomial, k) => [
      ...Array<number>((k * (k - 1) + (m - k) * (m - k - 1)) / 2).fill(0),
      ...polynomial,
    ]);
    check(
      a.symplecticCharacterExpression(group, row(m, true), point(Array<number>(m).fill(1), label)),
      counts,
      sign,
    );
    const regular = Array.from({ length: m + 1 }, (_, k) => (k <= 1 && m - k <= 1 ? [1] : []));
    const actual = a.symplecticCharacterExpression(group, row(m, true), point([m], label));
    check(actual, regular, sign);
  }
});

it('checks prime-power fields without changing the symbolic construction or the rational labels', () => {
  for (const q of [3, 5, 9, 25]) {
    const zeta = a.CyclotomicNumber.rootOfUnity(q - 1);
    for (const [label, sign] of [
      ['2(11)', 1],
      ['2(2)', -1],
    ] as const) {
      const expression = a.symplecticCharacterExpression(
        a.rootdatum('csp', 6),
        row(1),
        point([1], label),
      );
      const options = {
        fieldSize: q,
        character: [1, 1],
        eigenvalues: { mu: new a.Rational(1, q - 1), rho: new a.Rational(1, 2 * (q - 1)), x: 0 },
      };
      const expected = zeta
        .add(1)
        .mul(zeta)
        .mul((1 + sign * q) / 2);
      expect(expression.specialize(options).value.equals(expected)).toBe(true);
      expect(expression.selfDualUnipotentOrbit?.representatives).toEqual([[label]]);
      expect(
        expression
          .specialize({
            ...options,
            eigenvalues: {
              ...options.eigenvalues,
              rho: options.eigenvalues.rho.add(new a.Rational(1, 2)),
            },
          })
          .value.equals(expected),
      ).toBe(true);
    }
  }
});

it('descends the ordinary family once to PGSp and preserves nonuniform mixed values', () => {
  const G = a.rootdatum('csp', 8);
  const P = a.rootdatum('psp', 8);
  const catalog = a.projectiveSymplecticClassTypes(P, { characteristic: 0, scope: 'all' });
  for (const [label, expectedIdentity, expectedRegular] of [
    ['2(11)', -18, -3],
    ['2(2)', 12, 2],
  ] as const) {
    for (const [partition, expected] of [
      [[1, 1], expectedIdentity],
      [[2], expectedRegular],
    ] as const) {
      const info = catalog.classInfo({
        primary: [{ degree: 1, sign: 1, partition }],
        selfDual: [{ root: 'exchanged', rank: 1, unipotentLabel: label }],
        multiplierSquareClass: 'nonsquare',
        scalarOrder: 1,
      });
      expect(info.classExists(5)).toBe(true);
      const cover = a.symplecticCharacterExpression(G, row(2), point(partition, label));
      const image = a.symplecticCharacterExpression(P, row(2), info.parameter);
      const counts = partition.length === 2 ? [[1], [1, 1], [1]] : [[1], [1], [1]];
      check(image, counts, label === '2(11)' ? 1 : -1, 'x1');
      expect(image.classInfo).toBeDefined();
      expect(image.characterConditions).toContainEqual({
        kind: 'scalar-trivial',
        weights: [2, 2],
        modulus: a.q.sub(1),
      });
      const eigenvalues = { mu: new a.Rational(1, 4), rho: new a.Rational(1, 8), x1: 0 };
      const options = { fieldSize: 5, character: [1, 1], eigenvalues };
      expect(image.specialize(options).value.equals(expected)).toBe(true);
      expect(
        cover
          .specialize({
            ...options,
            eigenvalues: { mu: eigenvalues.mu, rho: eigenvalues.rho, x: 0 },
          })
          .value.equals(expected),
      ).toBe(true);
      // A scalar of phase 1/4 multiplies x,rho and squares on mu.
      expect(
        image
          .specialize({
            ...options,
            eigenvalues: {
              mu: new a.Rational(3, 4),
              rho: new a.Rational(3, 8),
              x1: new a.Rational(1, 4),
            },
          })
          .value.equals(expected),
      ).toBe(true);
      expect(() => image.specialize({ ...options, character: [1, 0] })).toThrow(/scalar/);
      expect(() => image.specialize({ ...options, character: [2, 0] })).toThrow(/orbit/);
      expect(() =>
        image.specialize({
          ...options,
          eigenvalues: { ...eigenvalues, mu: 0 },
        }),
      ).toThrow();
    }
  }
});

it.each([2, 3])('checks ordinary line induction with return Sp_(2r)(q²), r=%i', (r) => {
  const n = 2 * r + 1;
  const group = a.rootdatum('csp', 2 * n);
  const core = a.unipotentCharacters(a.rootdatum('sp', 4 * r)).characters;
  const labels = [
    '1'.repeat(2 * r),
    '2' + '1'.repeat(2 * r - 2) + '(11)',
    '2' + '1'.repeat(2 * r - 2) + '(2)',
  ];
  for (const label of labels) {
    const base = point([1], '2(11)');
    const parameter: a.SymplecticSemisimpleCycleParameter = {
      ...base,
      selfDualBlocks: [
        {
          ...base.selfDualBlocks![0],
          rank: r,
          unipotentClass: { characteristic: 0, label },
        },
      ],
    };
    for (const steinberg of [false, true]) {
      const degree = steinberg ? a.q.pow((2 * r) ** 2) : a.q.pow(0);
      const index = core.findIndex((c) => c.degree.equals(degree));
      expect(index).toBeGreaterThanOrEqual(0);
      const expression = a.symplecticCharacterExpression(
        group,
        { ...row(1), residual: { rank: 2 * r, characterIndex: index } },
        parameter,
      );
      const actual = coefficients(expression);
      if (steinberg && label !== labels[0]) {
        expect(actual.size).toBe(0);
        continue;
      }
      const power = steinberg ? 2 * r * r : 0;
      const sign = steinberg ? (-1) ** r : 1;
      expect([...actual.keys()].sort()).toEqual(['[-1,1]', '[1,0]']);
      for (const values of actual.values()) {
        expect(values.map(String)).toEqual([...Array<string>(power).fill('0'), String(sign)]);
      }
    }
  }
});
