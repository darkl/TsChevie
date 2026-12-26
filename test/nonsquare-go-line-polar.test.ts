import { expect, it } from 'vitest';
import * as a from '../src/index.js';
import { goOuterDatum as group, goOuterExpression } from './fixtures/OrthogonalSimilitudes.ts';
import { canonicalPolynomial } from './fixtures/canonical.ts';
import { readFixture, requiredFixture } from './fixtures/FixtureIO.ts';

const mu = a.symbolicElement('mu', { fieldDegree: 1 });
const c = a.symbolicElement('c', { fieldDegree: 2 });
const x = a.symbolicElement('x', { fieldDegree: 1 });
const y = a.symbolicElement('y', { fieldDegree: 1 });
const z = a.symbolicElement('z', { fieldDegree: 2, norm: mu });
const forms = ['split', 'nonsplit'] as const;
const rows = ['weighted-line-polar-r', 'weighted-line-polar-s'] as const;
const dualRows = ['weighted-line-polar-r-dual', 'weighted-line-polar-s-dual'] as const;
const degreeFixtures = [
  readFixture(
    'unipotent-characters-d.json',
    new URL('./fixtures/oracles/unipotent-characters-d.json', import.meta.url),
  ),
  readFixture(
    'unipotent-characters-twisted-d.json',
    new URL('./fixtures/oracles/unipotent-characters-twisted-d.json', import.meta.url),
  ),
];
const accidentalFixtures = [
  readFixture(
    'unipotent-characters-a.json',
    new URL('./fixtures/oracles/unipotent-characters-a.json', import.meta.url),
  ),
  readFixture(
    'unipotent-characters-unitary.json',
    new URL('./fixtures/oracles/unipotent-characters-unitary.json', import.meta.url),
  ),
];
const one = a.q.pow(0);
const zero = a.q.mul(0);

function character(
  row: (typeof rows)[number] | (typeof dualRows)[number],
  extension: 1 | -1 = 1,
): a.GOWeightedLineCharacter {
  return { row, lineCharacter: 'lambda', multiplierCharacter: 'omega', extension } as const;
}
function primary(
  partition: readonly number[],
  element: a.SymbolicElement = x,
): a.SignedJordanCycle {
  return {
    length: 1,
    sign: 1,
    element,
    multiplicity: partition.reduce((s, p) => s + p, 0),
    unipotentPartition: partition,
  };
}
function point(partition: readonly number[]): a.GONonsquareOuterClass {
  return { multiplier: mu, scalarRoot: c, exchanged: { rank: 0 }, cycles: [primary(partition)] };
}
function expectCoefficient(
  f: a.GONonsquareOuterCharacterExpression | a.ProjectiveOrthogonalOuterCharacterExpression,
  coefficient: a.LaurentPolynomial,
) {
  if (coefficient.isZero) {
    expect(f.terms).toEqual([]);
    return;
  }
  expect(f.terms).toHaveLength(2);
  expect(f.terms.every((t) => t.coefficient.equals(coefficient))).toBe(true);
  expect(f.terms[0].theta.argument).toEqual([x.expression, mu.expression]);
  expect(f.terms[1].theta.argument).toEqual([
    {
      kind: 'product',
      factors: [mu.expression, { kind: 'power', value: x.expression, exponent: -1 }],
    },
    mu.expression,
  ]);
}

it('uses exact Jordan quotient counts for both ordered polar fibres in every Witt form', () => {
  const cases = [
    {
      partition: [1, 1, 1],
      r: a.q.pow(3).add(a.q.pow(2).mul(2)).add(a.q.mul(2)).add(1),
      s: a.q.pow(3).add(a.q.pow(2)).add(a.q),
    },
    { partition: [2, 1], r: a.q.mul(2).add(1), s: a.q },
    { partition: [3], r: one, s: zero },
    { partition: [2, 2], r: a.q.pow(2).add(a.q.mul(2)).add(1), s: a.q.pow(2).add(a.q) },
    {
      partition: [2, 1, 1],
      r: a.q.pow(3).add(a.q.pow(2).mul(3)).add(a.q.mul(2)).add(1),
      s: a.q.pow(3).add(a.q.pow(2).mul(2)).add(a.q),
    },
    {
      partition: [3, 2, 1],
      r: a.q.pow(3).mul(2).add(a.q.pow(2).mul(3)).add(a.q.mul(2)).add(1),
      s: a.q.pow(3).mul(2).add(a.q.pow(2).mul(2)).add(a.q),
    },
  ];
  for (const { partition, r, s } of cases) {
    const n = 1 + partition.reduce((sum, part) => sum + part, 0);
    for (const form of forms) {
      for (const projective of [false, true]) {
        for (const extension of [1, -1] as const) {
          for (const [i, row] of rows.entries()) {
            const expected = [r, s][i].mul(extension);
            const f = goOuterExpression(
              n,
              form,
              character(row, extension),
              point(partition),
              projective,
            );
            expectCoefficient(f, expected);
          }
        }
      }
    }
  }
});

it('separates contributions from distinct mixed eigenvalues and merges repeated slots', () => {
  const input: a.GONonsquareOuterClass = {
    ...point([2, 1]),
    cycles: [
      primary([2, 1]),
      primary([2], y),
      { length: 1, sign: -1, element: z, multiplicity: 3, unipotentPartition: [2, 1] },
    ],
  };
  for (const form of forms) {
    for (const [i, row] of rows.entries()) {
      const f = a.goNonsquareOuterCharacterExpression(group(9, form), character(row), input);
      const first = [a.q.pow(2).add(a.q.mul(3)).add(1), a.q.pow(2).neg().add(a.q.mul(2)).add(2)][i];
      const second = [a.q.mul(2).add(1), one.mul(2)][i];
      expect(f.terms).toHaveLength(4);
      expect(f.terms.slice(0, 2).every((t) => t.coefficient.equals(first))).toBe(true);
      expect(f.terms.slice(2).every((t) => t.coefficient.equals(second))).toBe(true);
      expect(f.terms[2].theta.argument[0]).toEqual(y.expression);
      const g = a.goNonsquareOuterCharacterExpression(group(9, form), character(row), {
        ...input,
        cycles: [primary([2]), primary([1]), ...input.cycles.slice(1)],
      });
      expect(g.parameter.cycles).toEqual(f.parameter.cycles);
      expect(g.terms).toEqual(f.terms);
    }
  }
});

it('retains arbitrary exchanged unipotence and longer primaries in rank-general mixed classes', () => {
  const longer = a.symbolicElement('longer', { fieldDegree: 4, norm: mu, normToDegree: 2 });
  for (const form of forms) {
    for (const unipotentLabel of ['311(11)', '311(2)']) {
      for (const [i, row] of rows.entries()) {
        const input: a.GONonsquareOuterClass = {
          ...point([3]),
          exchanged: { rank: 2, unipotentLabel },
          cycles: [
            primary([3]),
            { length: 1, sign: -1, element: z, multiplicity: 5, unipotentPartition: [3, 2] },
            { length: 2, sign: -1, element: longer, multiplicity: 3, unipotentPartition: [2, 1] },
          ],
        };
        const f = a.goNonsquareOuterCharacterExpression(group(19, form), character(row), input);
        expectCoefficient(f, [a.q, one.sub(a.q)][i]);
        expect(f.parameter.exchanged.unipotentLabel).toBe(unipotentLabel);
        expect(f.conditions).toHaveLength(
          a.goNonsquareOuterCharacterExpression(
            group(19, form),
            { row: 'trivial', extension: 1, multiplierCharacter: 'omega' },
            input,
          ).conditions.length,
        );
      }
    }
    for (const [i, row] of rows.entries()) {
      const f = a.goNonsquareOuterCharacterExpression(group(14, form), character(row), {
        ...point([1, 1, 1]),
        exchanged: { rank: 5 },
      });
      expectCoefficient(
        f,
        [
          a.q.pow(3).add(a.q.pow(2).mul(2)).add(a.q.mul(2)).add(1),
          a.q.pow(3).add(a.q.pow(2)).add(a.q),
        ][i],
      );
    }
  }
});

it('checks line characters and projective scalar descent on both zero and nonzero traces', () => {
  const nu = a.symbolicElement('nu', { fieldDegree: 1 });
  const d = a.symbolicElement('d', { fieldDegree: 2 });
  const b = a.symbolicElement('b', { fieldDegree: 1 });
  for (const form of forms) {
    for (const [i, row] of rows.entries()) {
      const f = a.projectiveOrthogonalOuterCharacterExpression(
        group(4, form, true),
        character(row),
        point([2, 1]),
      );
      expect(f.characterConditions).toEqual([
        { kind: 'nontrivial-character', coordinate: 0 },
        { kind: 'scalar-trivial', weights: [1, 2], modulus: a.q.sub(1) },
      ]);
      const options = {
        fieldSize: 7,
        character: [2, 2],
        eigenvalues: { mu: new a.Rational(1, 6), c: new a.Rational(1, 12), x: 0 },
      };
      expect(f.specialize(options).value.equals([-15, -7][i])).toBe(true);
      const g = a.projectiveOrthogonalOuterCharacterExpression(
        group(4, form, true),
        character(row),
        {
          ...point([2, 1]),
          multiplier: nu,
          scalarRoot: d,
          cycles: [primary([2, 1], b)],
        },
      );
      expect(
        g.specialize({
          ...options,
          eigenvalues: {
            nu: new a.Rational(1, 2),
            d: new a.Rational(1, 4),
            b: new a.Rational(1, 6),
          },
        }).value,
      ).toEqual(f.specialize(options).value);
      expect(() => f.specialize({ ...options, character: [0, 0] })).toThrow(/nontrivial/);
      expect(() => f.specialize({ ...options, character: [2, 0] })).toThrow(/scalar/);
      const quadratic = a.goNonsquareOuterCharacterExpression(
        group(4, form),
        character(row),
        point([2, 1]),
      );
      expect(quadratic.terms).toHaveLength(2);
      expect(
        quadratic
          .specialize({
            fieldSize: 3,
            character: [1, 0],
            eigenvalues: { mu: new a.Rational(1, 2), c: new a.Rational(1, 4), x: 0 },
          })
          .value.equals(0),
      ).toBe(true);
      const empty = a.projectiveOrthogonalOuterCharacterExpression(
        group(4, form, true),
        character(row),
        {
          ...point([2, 1]),
          cycles: [
            { length: 1, sign: -1, element: z, multiplicity: 3, unipotentPartition: [2, 1] },
          ],
        },
      );
      expect(empty.terms).toEqual([]);
      expect(() =>
        empty.specialize({
          ...options,
          character: [0, 0],
          eigenvalues: { ...options.eigenvalues, z: new a.Rational(1, 48) },
        }),
      ).toThrow(/nontrivial/);
    }
  }
});

it('requires a rank-three polar quotient and validates every primary even on a zero trace', () => {
  for (const row of rows) {
    expect(() =>
      a.goNonsquareOuterCharacterExpression(group(3, 'split'), character(row), point([2])),
    ).toThrow(/quotient|rank.*four/);
    expect(() =>
      a.goNonsquareOuterCharacterExpression(group(7, 'split'), character(row), {
        ...point([2]),
        exchanged: { rank: 2, unipotentLabel: 'not-a-label' },
      }),
    ).toThrow(/native/);
    expect(() =>
      a.goNonsquareOuterCharacterExpression(
        group(4, 'split'),
        { ...character(row), lineCharacter: 'omega' },
        point([2, 1]),
      ),
    ).toThrow(/distinct/);
  }
});

it.each([4, 5, 7, 10])(
  'matches polar and dual quotient labels with stored Julia degrees in ambient rank %i',
  (n) => {
    const m = n - 1;
    for (const [fi, form] of forms.entries()) {
      const record = a.unipotentCharacters(group(m, form));
      let marks: readonly a.SymbolRows[] = [
        [
          [1, m],
          [0, 1],
        ],
        [[m - 1], [1]],
      ];
      if (form === 'nonsplit') {
        marks = [
          [[0, 1, m], [1]],
          [[1, m - 1], []],
        ];
      }
      const cycles: a.SignedJordanCycle[] = [
        { length: 1, sign: 1, element: x, multiplicity: n - Number(form === 'nonsplit') },
      ];
      if (form === 'nonsplit') {
        cycles.push({ length: 1, sign: -1, element: z, multiplicity: 1 });
      }
      const connectedPoint: a.GSONonsquareClass = {
        kind: 'nonsquare',
        multiplier: mu,
        scalarRoot: c,
        orientation: 'even',
        cycles,
      };
      for (const [dual, selected] of [
        [false, rows],
        [true, dualRows],
      ] as const) {
        for (const [i, row] of selected.entries()) {
          let mark = marks[i];
          if (dual) {
            const top = Math.max(...mark.flat());
            const complement = (part: readonly number[]) =>
              Array.from({ length: top + 1 }, (_, j) => j).filter((j) => !part.includes(top - j));
            mark = [complement(mark[1]), complement(mark[0])];
          }
          let characterIndex = record.characters.findIndex(
            (r) =>
              r.parameter.kind === 'symbol' &&
              r.parameter.symbol.equals(new a.ClassicalSymbol(mark)),
          );
          if (m === 3) {
            // The accidental A3 catalogue has unique degrees for these two source/dual rows.
            let degree = a.q.pow(4).add(a.q.pow(2));
            if (i === 1) {
              const epsilon = 1 - 2 * Number(form === 'nonsplit');
              degree = a.q.pow(3).add(a.q).add(a.q.pow(2).mul(epsilon));
              if (dual) {
                degree = a.q.pow(5).add(a.q.pow(3)).add(a.q.pow(4).mul(epsilon));
              }
            }
            characterIndex = record.characters.findIndex((r) => r.degree.equals(degree));
          }
          expect(characterIndex).toBeGreaterThanOrEqual(0);
          const residual = { rank: m, form, characterIndex };
          const orthogonal: a.OrthogonalJordanCharacter = {
            factors: [{ degree: 1, sign: 1, partition: [1], character: 'lambda' }],
            residual,
          };
          const connected = a.gsoCharacterExpression(
            group(n, form),
            {
              orthogonal,
              multiplierCharacter: 'omega',
              extension: 1,
            },
            connectedPoint,
          );
          const outer = a.goNonsquareOuterCharacterExpression(
            group(n, form),
            character(row),
            point(Array<number>(m).fill(1)),
          );
          expect(connected.degree.equals(outer.degree)).toBe(true);
          const quadratic = a.gsoCharacterExpression(
            group(n, form),
            {
              orthogonal: {
                factors: [],
                residual,
                negativePlane: { form: 'split' },
                constituent: '+',
              },
              multiplierCharacter: 'omega',
              extension: 'induced',
            },
            connectedPoint,
          );
          expect(quadratic.degree.equals(outer.degree)).toBe(true);
          if (m === 3) {
            const oracle = requiredFixture(
              accidentalFixtures[fi].cases.find(
                (entry) => entry.rootRank === 3 && entry.family === ['sl', 'su'][fi],
              ),
            );
            let parts = [2, 2];
            if (i === 1) {
              parts = [3, 1];
              if (dual) {
                parts = [2, 1, 1];
              }
            }
            const label = requiredFixture(
              oracle.characters.find(
                (entry) =>
                  entry.parameter.kind === 'partition' &&
                  entry.parameter.parts.join(',') === parts.join(','),
              ),
            );
            expect(canonicalPolynomial(record.characters[characterIndex].degree)).toEqual(
              label.degree,
            );
          } else {
            let family = 'so';
            if (form === 'nonsplit') {
              family = 'so-';
            }
            const entry = requiredFixture(
              degreeFixtures[fi].cases.find((e) => e.family === family && e.rank === m),
            );
            expect(canonicalPolynomial(record.characters[characterIndex].degree)).toEqual(
              entry.characters[characterIndex].degree,
            );
          }
        }
      }
    }
  },
);
