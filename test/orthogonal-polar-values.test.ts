import { expect, it } from 'vitest';
import * as a from '../src/index.js';
import oracle from './fixtures/oracles/even-symplectic-ordinary.json' with { type: 'json' };
import { sp4EvenClasses, sp6EvenMixedClasses } from './fixtures/SymplecticJordanCases.ts';

const unit = a.symbolicConstant(1);
const mixed = (rank: number, label: string): a.SymplecticSemisimpleCycleParameter => ({
  kind: 'symplectic',
  stratum: 'semisimple-cycles',
  cycles: [
    {
      length: 1,
      sign: -1,
      multiplicity: 1,
      unipotentPartition: [1],
      element: a.symbolicElement('a', { fieldDegree: 2, norm: unit }),
    },
  ],
  selfDualBlocks: [{ rank, element: unit, unipotentClass: { label, characteristic: 2 } }],
});
const character: a.OddOrthogonalPolarCharacter = {
  characteristic: 2,
  residual: { rank: 1, characterIndex: 1 },
  factors: [{ degree: 1, sign: -1, partition: [1], character: 'eta' }],
};

it('retains the polar quotient labels and adds its fixed radical to the natural Jordan data', () => {
  const G = a.rootdatum('so', 7);
  const points = ['4(11)', '4(2)'].map((label) => a.oddOrthogonalPolarClass(G, mixed(2, label)));
  expect(points.map((p) => p.oneEigenspace.label)).toEqual(['4(11)', '4(2)']);
  expect(points.map((p) => p.oneEigenspace.componentRepresentative)).toEqual([0, 1]);
  expect(points.map((p) => p.oneEigenspace.quotientPartition)).toEqual([[4], [4]]);
  expect(points.map((p) => p.oneEigenspace.partition)).toEqual([
    [4, 1],
    [4, 1],
  ]);
  expect(points.map((p) => p.radicalDimension)).toEqual([1, 1]);
  expect(points[0].parameter).toMatchObject({
    kind: 'odd-orthogonal',
    stratum: 'polar-quotient',
    quotient: mixed(2, '4(11)'),
  });
  expect(points[0].group).toBe(G);
  expect(points[0].conditions).toContainEqual({ kind: 'characteristic-is', prime: 2 });
  const p = a.oddOrthogonalPolarClass(a.rootdatum('so', 3), {
    kind: 'symplectic',
    stratum: 'semisimple-cycles',
    cycles: [
      {
        length: 1,
        sign: -1,
        multiplicity: 1,
        element: a.symbolicElement('z', { fieldDegree: 2, norm: unit }),
      },
    ],
  });
  expect(p.oneEigenspace).toEqual({ rank: 0, quotientPartition: [], partition: [1] });
});

it('preserves exact coefficients and unsquared character arguments on a mixed SO5 class', () => {
  const G = a.rootdatum('so', 5),
    p = a.oddOrthogonalPolarClass(G, mixed(1, '2'));
  const f = a.orthogonalCharacterExpression(G, character, p.parameter);
  expect(f.group).toBe(G);
  expect(f.parameter).toEqual(p.parameter);
  expect(f.polarClass).toEqual(p);
  expect(f.degree.equals(a.q.pow(3).sub(a.q.pow(2)).add(a.q).sub(1))).toBe(true);
  expect(f.terms.map((t) => t.coefficient.toString())).toEqual(['-1', '-1', '-1']);
  const x = { kind: 'eigenvalue', name: 'a', degree: 2 };
  expect(f.terms.map((t) => t.theta.argument)).toEqual([
    [{ kind: 'constant', value: 1 }],
    [x],
    [{ kind: 'power', value: x, exponent: -1 }],
  ]);
  expect(f.characterCoordinates[0].modulus.equals(a.q.add(1))).toBe(true);
  const theta = a.CyclotomicNumber.rootOfUnity(5);
  expect(
    f
      .specialize({ fieldSize: 4, eigenvalues: { a: new a.Rational(1, 5) }, character: [1] })
      .value.equals(theta.add(theta.pow(-1)).add(1).neg()),
  ).toBe(true);
  expect(() =>
    f.specialize({ fieldSize: 3, eigenvalues: { a: new a.Rational(1, 4) }, character: [1] }),
  ).toThrow(/characteristic/);
});

it('separates the nonuniform SO7 rational labels with identical natural Jordan partitions', () => {
  const cusp = a
    .unipotentCharacters(a.rootdatum('so', 5))
    .characters.findIndex((c) => c.name === 'B2');
  const row = { ...character, residual: { rank: 2, characterIndex: cusp } };
  const expressions = ['4(11)', '4(2)'].map((label) =>
    a.orthogonalCharacterExpression(
      a.rootdatum('so', 7),
      row,
      a.oddOrthogonalPolarClass(a.rootdatum('so', 7), mixed(2, label)).parameter,
    ),
  );
  expect(expressions[0].terms).not.toEqual(expressions[1].terms);
  expect(
    expressions
      .map((f) =>
        f
          .specialize({ fieldSize: 2, eigenvalues: { a: new a.Rational(1, 3) }, character: [1] })
          .value.toString(),
      )
      .sort(),
  ).toEqual(['0', '2']);
  expect(expressions.map((f) => f.degree.evaluate(2).toString())).toEqual(['21', '21']);
});

// GAP3 ordinary table Sp4(2)=S6. The six-point action and power maps
// fix one shared column permutation. Its pullback through the polar
// quotient supplies every SO5(2) irreducible, including nonunipotent rows.
it('matches every SO5(2) irreducible on all eleven rational classes', () => {
  const G = a.rootdatum('so', 5);
  const rows: readonly a.OddOrthogonalPolarCharacter[] = [
    ...Array.from({ length: 6 }, (_, characterIndex) => ({
      characteristic: 2 as const,
      residual: { rank: 2, characterIndex },
      factors: [],
    })),
    ...[0, 1].map((characterIndex) => ({ ...character, residual: { rank: 1, characterIndex } })),
    { characteristic: 2, factors: [{ degree: 2, sign: -1, partition: [1], character: 'eta' }] },
    ...[[2], [1, 1]].map((partition) => ({
      characteristic: 2 as const,
      factors: [{ degree: 1, sign: -1 as const, partition, character: 'eta' }],
    })),
  ];
  const points = sp4EvenClasses().map((p) => a.oddOrthogonalPolarClass(G, p));
  const actual = rows
    .map((row) =>
      points
        .map((p) =>
          a
            .orthogonalCharacterExpression(G, row, p.parameter)
            .specialize({
              fieldSize: 2,
              eigenvalues: { a: new a.Rational(1, 3), b: new a.Rational(1, 5) },
              character: row.factors.map(() => 1),
            })
            .value.toString(),
        )
        .join('|'),
    )
    .sort();
  const columns = [0, 1, 6, 7, 4, 8, 3, 10, 2, 9, 5],
    table = oracle.tables[0];
  expect(actual).toEqual(
    table.values.map((row) => columns.map((c) => String(row[c][0])).join('|')).sort(),
  );
  expect(new Set(actual).size).toBe(11);
});

it('checks the higher-rank mixed section against independent GAP3 ordinary values', () => {
  const G = a.rootdatum('so', 7),
    table = oracle.tables[1],
    columns = [0, 1, 2, 3, 4, 5, 6, 8, 7, 9, 10];
  const rows: readonly a.OddOrthogonalPolarCharacter[] = [
    ...Array.from({ length: 12 }, (_, characterIndex) => ({
      characteristic: 2 as const,
      residual: { rank: 3, characterIndex },
      factors: [],
    })),
    ...Array.from({ length: 6 }, (_, characterIndex) => ({
      ...character,
      residual: { rank: 2, characterIndex },
    })),
  ];
  const points = sp6EvenMixedClasses().map((p) => a.oddOrthogonalPolarClass(G, p));
  const expected = table.values.map((row) =>
    columns.map((c) =>
      row[c].reduce(
        (v, n, i) => v.add(a.CyclotomicNumber.rootOfUnity(table.conductor, i).mul(n)),
        a.CyclotomicNumber.of(0),
      ),
    ),
  );
  const used = new Set<number>();
  for (const row of rows) {
    const actual = points.map(
      (p) =>
        a.orthogonalCharacterExpression(G, row, p.parameter).specialize({
          fieldSize: 2,
          eigenvalues: { a: new a.Rational(1, 3) },
          character: row.factors.map(() => 1),
        }).value,
    );
    const matches = expected.flatMap((v, i) =>
      actual.slice(0, 5).every((x, j) => x.equals(v[j])) ? [i] : [],
    );
    expect(matches).toHaveLength(1);
    used.add(matches[0]);
    expect(actual.every((x, j) => x.equals(expected[matches[0]][j]))).toBe(true);
  }
  expect(used.size).toBe(18);
});
