import { expect, it } from 'vitest';
import * as api from '../src/index.js';

const cusp = { rank: 2, characterIndex: 5 };
const dual = {
  characteristic: 0 as const,
  residual: cusp,
  factors: [{ degree: 1, sign: -1 as const, partition: [1], character: 'eta' }],
};

function mixed(label: string): api.SymplecticSemisimpleCycleParameter {
  return {
    kind: 'symplectic',
    stratum: 'semisimple-cycles',
    cycles: [],
    selfDualBlocks: [
      {
        rank: 1,
        element: api.symbolicConstant(-1),
        unipotentClass: { characteristic: 0, label: '2(11)' },
      },
      { rank: 2, element: api.symbolicConstant(1), unipotentClass: { characteristic: 0, label } },
    ],
  };
}

it.each([
  ['211(11)', 1, -10],
  ['211(2)', -1, 8],
] as const)(
  'keeps the nonuniform cuspidal trace on the two transvections, %s',
  (label, sign, expected) => {
    const row = api.symplecticCharacterExpression(api.rootdatum('sp', 6), dual, mixed(label));
    expect(row.conditions).toContainEqual({ kind: 'characteristic-not', prime: 2 });
    expect(row.terms).toHaveLength(2);
    // In the positive four-space the A1 torus contributes Q_{+-},Q_{--}
    // and the two sign local systems contribute sign * q²(q−1).
    for (const [x, twice] of [
      [1, [1, -2, 1 + sign, -sign]],
      [-1, [0, -1, 1, 0]],
    ] as const) {
      const term = row.terms.find(
        (t) => t.theta.argument[0].kind === 'constant' && t.theta.argument[0].value === x,
      );
      expect(term?.theta.argument).toEqual([{ kind: 'constant', value: x }]);
      expect(
        twice.map((_, i) => String(api.Rational.of(term!.coefficient.coefficient(i)).mul(2))),
      ).toEqual(twice.map(String));
    }
    // GAP3 2.S6(3) row 87, cols 35/37 and 39/41. Cubes in 3 (−plane),
    // squares in 10 and 12 respectively. eta of order four has eta(−1)=−1.
    expect(row.degree.evaluate(3).toString()).toBe('1092');
    expect(
      row.specialize({ fieldSize: 3, eigenvalues: {}, character: [1] }).value.equals(expected),
    ).toBe(true);
    expect(() => row.specialize({ fieldSize: 3, eigenvalues: {}, character: [2] })).toThrow(
      /orbit/i,
    );
  },
);

it('induces the nonuniform residual row off the involution stratum and keeps both determinant arguments', () => {
  const x = api.symbolicElement('x', { fieldDegree: 1 });
  const row = api.symplecticCharacterExpression(
    api.rootdatum('sp', 6),
    { ...dual, factors: [{ ...dual.factors[0], sign: 1 }] },
    {
      ...mixed('211(11)'),
      cycles: [{ length: 1, sign: 1, multiplicity: 1, element: x }],
      selfDualBlocks: [-1, 1].map((v) => ({
        rank: 1,
        element: api.symbolicConstant(v === 1 ? 1 : -1),
        unipotentClass: { characteristic: 0, label: '2(11)' },
      })),
    },
  );
  expect(row.terms).toHaveLength(2);
  expect(row.terms.map((t) => t.theta.argument)).toEqual([
    [x.expression],
    [{ kind: 'power', value: x.expression, exponent: -1 }],
  ]);
  for (const { coefficient } of row.terms) {
    expect([0, 1].map((i) => String(api.Rational.of(coefficient.coefficient(i)).mul(2)))).toEqual([
      '-1',
      '1',
    ]);
  }
  expect(
    row
      .specialize({ fieldSize: 7, eigenvalues: { x: new api.Rational(1, 6) }, character: [1] })
      .value.equals(3),
  ).toBe(true);
});

it('checks the finite-image PSp central sign on an Sp lift, with both choices of lift', () => {
  const group = api.rootdatum('sp', 6);
  const row = api.symplecticCharacterExpression(
    group,
    { ...dual, descent: 'psp' },
    mixed('211(11)'),
  );
  expect(row.characterConditions).toContainEqual({
    kind: 'scalar-trivial',
    weights: [1],
    modulus: api.q.mul(0).add(2),
  });
  expect(() => row.specialize({ fieldSize: 3, character: [1], eigenvalues: {} })).toThrow(/scalar/);
  const lift = mixed('211(11)');
  const other = api.symplecticCharacterExpression(
    group,
    { ...dual, descent: 'psp' },
    {
      ...lift,
      selfDualBlocks: lift.selfDualBlocks!.map((block, i) => ({
        ...block,
        element: api.symbolicConstant(i === 0 ? 1 : -1),
      })),
    },
  );
  const spec = { fieldSize: 5, character: [2], eigenvalues: {} };
  expect(row.specialize(spec).value.equals(other.specialize(spec).value)).toBe(true);
  expect(() =>
    api.symplecticCharacterExpression(api.rootdatum('psp', 6), { ...dual, descent: 'psp' }, lift),
  ).toThrow(/Sp lift/);
});

it('retains the rank-one nonsplit sign for the scalar-normalized toral row', () => {
  const row = api.symplecticCharacterExpression(
    api.rootdatum('sp', 2),
    { characteristic: 0, factors: dual.factors },
    {
      kind: 'symplectic',
      stratum: 'semisimple-cycles',
      cycles: [],
      selfDualBlocks: [{ rank: 1, element: api.symbolicConstant(-1) }],
    },
  );
  expect(String(row.degree)).toBe('q - 1');
  expect(row.specialize({ fieldSize: 3, character: [1], eigenvalues: {} }).value.equals(-2)).toBe(
    true,
  );
});
