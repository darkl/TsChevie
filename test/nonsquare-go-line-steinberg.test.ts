import { expect, it } from 'vitest';
import * as a from '../src/index.js';
import { canonicalPolynomial } from './fixtures/canonical.ts';
import { readFixture, requiredFixture } from './fixtures/FixtureIO.ts';

const mu = a.symbolicElement('mu', { fieldDegree: 1 });
const c = a.symbolicElement('c', { fieldDegree: 2 });
const x = a.symbolicElement('x', { fieldDegree: 1 });
const y = a.symbolicElement('y', { fieldDegree: 1 });
const z = a.symbolicElement('z', { fieldDegree: 2, norm: mu });
const row = {
  row: 'weighted-line-steinberg',
  lineCharacter: 'lambda',
  multiplierCharacter: 'omega',
  extension: 1,
} as const;
const forms = ['split', 'nonsplit'] as const;

function group(n: number, form: 'split' | 'nonsplit', projective: boolean = false) {
  if (projective) {
    return form === 'split' ? a.rootdatum('pso', 2 * n) : a.rootdatum('pso-', 2 * n);
  }
  return form === 'split' ? a.rootdatum('so', 2 * n) : a.rootdatum('so-', 2 * n);
}

function point(partition: readonly number[]): a.GONonsquareOuterClass {
  return {
    multiplier: mu,
    scalarRoot: c,
    exchanged: { rank: 0 },
    cycles: [
      {
        length: 1,
        sign: 1,
        element: x,
        multiplicity: partition.reduce((s, p) => s + p, 0),
        unipotentPartition: partition,
      },
    ],
  };
}

it('evaluates exact semisimple and mixed quotient-Steinberg coefficients in both forms', () => {
  const cases = [
    { partition: [1, 1], coefficient: a.q.add(1) },
    { partition: [2], coefficient: a.q.pow(0) },
    { partition: [1, 1, 1], coefficient: a.q.pow(3).add(a.q.pow(2)).add(a.q) },
    { partition: [2, 1], coefficient: a.q },
    {
      partition: [1, 1, 1, 1],
      coefficient: a.q.pow(6).add(a.q.pow(5)).add(a.q.pow(4)).add(a.q.pow(3)),
    },
    { partition: [2, 1, 1], coefficient: a.q.pow(3) },
  ];
  for (const { partition, coefficient } of cases) {
    const n = 1 + partition.reduce((s, p) => s + p, 0);
    for (const form of forms) {
      for (const projective of [false, true]) {
        const evaluate = projective
          ? a.projectiveOrthogonalOuterCharacterExpression
          : a.goNonsquareOuterCharacterExpression;
        for (const extension of [1, -1] as const) {
          const f = evaluate(group(n, form, projective), { ...row, extension }, point(partition));
          expect(f.terms.map((t) => t.theta.argument)).toEqual([
            [x.expression, mu.expression],
            [
              {
                kind: 'product',
                factors: [mu.expression, { kind: 'power', value: x.expression, exponent: -1 }],
              },
              mu.expression,
            ],
          ]);
          expect(f.terms).toHaveLength(2);
          for (const term of f.terms) {
            expect(term.coefficient.equals(coefficient.mul(extension))).toBe(true);
          }
        }
      }
    }
  }
});

it('uses only the image line of the unique mixed split singleton, after merging primary slots', () => {
  const input = {
    ...point([2, 1]),
    cycles: [...point([2, 1]).cycles, { length: 1, sign: 1, element: y, multiplicity: 3 }],
  } as const;
  for (const form of forms) {
    const f = a.goNonsquareOuterCharacterExpression(group(7, form), row, input);
    expect(f.terms).toHaveLength(2);
    expect(f.terms[0].theta.argument[0]).toEqual(x.expression);
    expect(f.terms.every((t) => t.coefficient.equals(a.q.pow(4)))).toBe(true);
    const g = a.goNonsquareOuterCharacterExpression(group(7, form), row, {
      ...input,
      cycles: [...point([2]).cycles, ...point([1]).cycles, input.cycles[1]],
    });
    expect(g.parameter.cycles).toEqual(f.parameter.cycles);
    expect(g.terms).toEqual(f.terms);
  }
});

it('includes centralizer signs, return-field powers and large exchanged ranks exactly', () => {
  const longer = a.symbolicElement('longer', { fieldDegree: 4, norm: mu, normToDegree: 2 });
  const cases = [
    {
      n: 5,
      rank: 0,
      extra: [{ length: 1, sign: -1, element: z, multiplicity: 2 }],
      coefficient: a.q.pow(2).add(a.q).neg(),
    },
    {
      n: 7,
      rank: 0,
      extra: [{ length: 2, sign: -1, element: longer, multiplicity: 2 }],
      coefficient: a.q.pow(3).add(a.q.pow(2)).neg(),
    },
    { n: 5, rank: 1, extra: [], coefficient: a.q.pow(3).add(a.q.pow(2)).neg() },
    { n: 7, rank: 2, extra: [], coefficient: a.q.pow(9).add(a.q.pow(8)) },
    { n: 13, rank: 5, extra: [], coefficient: a.q.pow(51).add(a.q.pow(50)).neg() },
  ] as const;
  for (const { n, rank, extra, coefficient } of cases) {
    for (const form of forms) {
      const f = a.goNonsquareOuterCharacterExpression(group(n, form), row, {
        ...point([1, 1]),
        exchanged: { rank },
        cycles: [...point([1, 1]).cycles, ...extra],
      });
      expect(f.terms).toHaveLength(2);
      expect(f.terms.every((t) => t.coefficient.equals(coefficient))).toBe(true);
    }
  }
});

it('vanishes for every supplied class whose quotient retains unipotence', () => {
  const inputs: readonly (readonly [number, a.GONonsquareOuterClass])[] = [
    [4, point([3])],
    [5, point([2, 2])],
    [5, point([3, 1])],
    [5, { ...point([2]), cycles: [...point([2]).cycles, { ...point([2]).cycles[0], element: y }] }],
    [
      5,
      {
        ...point([1, 1]),
        cycles: [
          ...point([1, 1]).cycles,
          { length: 1, sign: -1, element: z, multiplicity: 2, unipotentPartition: [2] },
        ],
      },
    ],
    [7, { ...point([2]), exchanged: { rank: 2, unipotentLabel: '311(11)' } }],
    [7, { ...point([2]), exchanged: { rank: 2, unipotentLabel: '311(2)' } }],
    [3, { ...point([2]), cycles: [], exchanged: { rank: 1 } }],
  ];
  for (const [n, input] of inputs) {
    for (const form of forms) {
      const f = a.goNonsquareOuterCharacterExpression(group(n, form), row, input);
      expect(f.terms).toEqual([]);
      expect(f.characterConditions).toEqual([{ kind: 'nontrivial-character', coordinate: 0 }]);
    }
  }
});

it('retains the nontrivial line character, scalar descent and validation on zero traces', () => {
  for (const form of forms) {
    const f = a.projectiveOrthogonalOuterCharacterExpression(group(4, form, true), row, point([3]));
    expect(f.characterCoordinates.map((c) => c.name)).toEqual(['lambda', 'omega']);
    expect(f.characterConditions).toEqual([
      { kind: 'nontrivial-character', coordinate: 0 },
      { kind: 'scalar-trivial', weights: [1, 2], modulus: a.q.sub(1) },
    ]);
    const options = {
      fieldSize: 7,
      character: [2, 2],
      eigenvalues: { mu: new a.Rational(1, 6), c: new a.Rational(1, 12), x: 0 },
    };
    expect(f.specialize(options).value.equals(0)).toBe(true);
    expect(() => f.specialize({ ...options, character: [0, 0] })).toThrow(/nontrivial/);
    expect(() => f.specialize({ ...options, character: [2, 0] })).toThrow(/scalar/);
    expect(() =>
      f.specialize({ ...options, eigenvalues: { ...options.eigenvalues, c: 0 } }),
    ).toThrow();
    expect(() =>
      a.goNonsquareOuterCharacterExpression(group(7, form), row, {
        ...point([2]),
        exchanged: { rank: 2, unipotentLabel: 'not-a-label' },
      }),
    ).toThrow(/native/);
  }
});

it('agrees in degree with the existing connected Jordan row in arbitrary ranks', () => {
  for (const n of [3, 5, 7, 10]) {
    for (const form of forms) {
      const residual = group(n - 1, form);
      const characters = a.unipotentCharacters(residual).characters;
      const characterIndex = characters.findIndex((r) =>
        r.degree.equals(a.q.pow((n - 1) * (n - 2))),
      );
      expect(characterIndex).toBeGreaterThanOrEqual(0);
      if (n > 3) {
        let fixture;
        if (form === 'split') {
          fixture = readFixture(
            'unipotent-characters-d.json',
            new URL('./fixtures/oracles/unipotent-characters-d.json', import.meta.url),
          );
        } else {
          fixture = readFixture(
            'unipotent-characters-twisted-d.json',
            new URL('./fixtures/oracles/unipotent-characters-twisted-d.json', import.meta.url),
          );
        }
        let family = 'so';
        if (form === 'nonsplit') {
          family = 'so-';
        }
        const entry = requiredFixture(
          fixture.cases.find((e) => e.family === family && e.rank === n - 1),
        );
        expect(canonicalPolynomial(characters[characterIndex].degree)).toEqual(
          entry.characters[characterIndex].degree,
        );
      }
      const cycles: a.SignedJordanCycle[] = [
        { length: 1, sign: 1, element: x, multiplicity: n - Number(form === 'nonsplit') },
      ];
      if (form === 'nonsplit') {
        cycles.push({ length: 1, sign: -1, element: z, multiplicity: 1 });
      }
      const connected = a.gsoCharacterExpression(
        group(n, form),
        {
          orthogonal: {
            factors: [{ degree: 1, sign: 1, partition: [1], character: 'lambda' }],
            residual: { rank: n - 1, form, characterIndex },
          },
          multiplierCharacter: 'omega',
          extension: 1,
        },
        {
          kind: 'nonsquare',
          multiplier: mu,
          scalarRoot: c,
          orientation: 'even',
          cycles,
        },
      );
      const outer = a.goNonsquareOuterCharacterExpression(
        group(n, form),
        row,
        point(Array<number>(n - 1).fill(1)),
      );
      expect(connected.degree.equals(outer.degree)).toBe(true);
    }
  }
});

it('recovers the split-singleton coefficient from the rank-three fixed-flag alternating sum', () => {
  // On E_a + E_(mu/a) + the exchanged plane, dim(E_a)=2.
  // Stable singular planes are the two halves and the q+1 perpendicular
  // pairs of eigenlines. Each mixed plane has exactly two fixed lines.
  // The canonical outer Steinberg trace is 1 - F_1 - F_2 + F_12.
  const fixedLines = a.q.add(1).mul(2);
  const fixedPlanes = a.q.add(3);
  const fixedFlags = a.q.add(1).mul(4);
  const quotientTrace = a.q.pow(0).sub(fixedLines).sub(fixedPlanes).add(fixedFlags);
  expect(quotientTrace.equals(a.q)).toBe(true);
  for (const form of forms) {
    for (const [partition, admissible] of [
      [[1, 1, 1], a.q.pow(2).add(a.q).add(1)],
      [[2, 1], a.q.pow(0)],
    ] as const) {
      const f = a.goNonsquareOuterCharacterExpression(group(4, form), row, point(partition));
      expect(f.terms.every((t) => t.coefficient.equals(quotientTrace.mul(admissible)))).toBe(true);
    }
  }
});

it('keeps both canonical signs at small odd fields and under projective scalar relifts', () => {
  const nu = a.symbolicElement('nu', { fieldDegree: 1 });
  const d = a.symbolicElement('d', { fieldDegree: 2 });
  const b = a.symbolicElement('b', { fieldDegree: 1 });
  for (const form of forms) {
    for (const extension of [1, -1] as const) {
      for (const [partition, expected] of [
        [[1, 1, 1], -399],
        [[2, 1], -7],
      ] as const) {
        const f = a.projectiveOrthogonalOuterCharacterExpression(
          group(4, form, true),
          { ...row, extension },
          point(partition),
        );
        const g = a.projectiveOrthogonalOuterCharacterExpression(
          group(4, form, true),
          { ...row, extension },
          {
            ...point(partition),
            multiplier: nu,
            scalarRoot: d,
            cycles: [{ ...point(partition).cycles[0], element: b }],
          },
        );
        expect(
          f
            .specialize({
              fieldSize: 7,
              character: [2, 2],
              eigenvalues: { mu: new a.Rational(1, 6), c: new a.Rational(1, 12), x: 0 },
            })
            .value.equals(extension * expected),
        ).toBe(true);
        expect(
          g
            .specialize({
              fieldSize: 7,
              character: [2, 2],
              eigenvalues: {
                nu: new a.Rational(1, 2),
                d: new a.Rational(1, 4),
                b: new a.Rational(1, 6),
              },
            })
            .value.equals(extension * expected),
        ).toBe(true);
      }
    }
    const f = a.goNonsquareOuterCharacterExpression(group(4, form), row, point([2, 1]));
    expect(
      f
        .specialize({
          fieldSize: 3,
          character: [1, 0],
          eigenvalues: { mu: new a.Rational(1, 2), c: new a.Rational(1, 4), x: 0 },
        })
        .value.equals(0),
    ).toBe(true);
    expect(
      f.specialize({
        fieldSize: 5,
        character: [1, 0],
        eigenvalues: { mu: new a.Rational(1, 4), c: new a.Rational(1, 8), x: 0 },
      }).value,
    ).toEqual(a.CyclotomicNumber.rootOfUnity(4).add(1).mul(5));
  }
});
