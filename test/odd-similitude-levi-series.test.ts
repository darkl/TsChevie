import { expect, it } from 'vitest';
import * as api from '../src/index.js';

const mu = api.symbolicElement('mu', { fieldDegree: 1 });
const rho = api.symbolicElement('rho', { fieldDegree: 2 });
const marks = {
  fieldSize: 3,
  eigenvalues: { mu: new api.Rational(1, 2), rho: new api.Rational(1, 4) },
};

function exchanged(rank: number, label: string): api.SymplecticSemisimpleCycleParameter {
  return {
    kind: 'symplectic',
    stratum: 'semisimple-cycles',
    multiplier: mu,
    cycles: [],
    selfDualBlocks: [{ rank, element: rho, unipotentClass: { characteristic: 0, label } }],
  };
}

const coxeter = {
  characteristic: 0 as const,
  multiplierCharacter: 'omega',
  factors: [{ degree: 2, sign: -1 as const, partition: [1], character: 'eta' }],
};

it.each([
  ['11', -16],
  ['2(11)', 2],
  ['2(2)', 2],
] as const)('descends to the marked nonsquare PGSp4(3) class %s once', (label, expected) => {
  const catalog = api.projectiveSymplecticClassTypes(api.rootdatum('psp', 4), { scope: 'all' });
  const info = catalog.classInfo({
    primary: [],
    selfDual: [{ root: 'exchanged', rank: 1, unipotentLabel: label }],
    multiplierSquareClass: 'nonsquare',
    scalarOrder: 2,
  });
  const row = api.symplecticCharacterExpression(catalog.group, coxeter, info.parameter);
  const cover = api.symplecticCharacterExpression(
    api.rootdatum('csp', 4),
    coxeter,
    exchanged(1, label),
  );
  expect(row.projectiveParameter?.kind).toBe('projective-symplectic');
  expect(row.classInfo?.classExists(3)).toBe(true);
  expect(row.terms).toEqual(cover.terms);
  expect(row.terms).toHaveLength(2);
  expect(row.characterCoordinates.map((c) => c.name)).toEqual(['eta', 'omega']);
  expect(row.characterConditions).toContainEqual({
    kind: 'scalar-trivial',
    weights: [1, 2],
    modulus: api.q.sub(1),
  });
  for (const term of row.terms) {
    expect(term.theta.argument[1]).toEqual(mu.expression);
    expect(String(term.coefficient)).toBe(label === '11' ? '-q^2 + 1' : '1');
  }
  // U4(2).2 rows 23 and 22, columns 16,21,20. The two extensions differ by the multiplier sign.
  expect(row.degree.evaluate(3).toString()).toBe('64');
  for (const [k, b, value] of [
    [2, -1, expected],
    [2, 0, -expected],
    [12, -2, expected],
  ]) {
    expect(row.specialize({ ...marks, character: [k, b] }).value.equals(value)).toBe(true);
  }
  expect(() => row.specialize({ ...marks, character: [1, 0] })).toThrow(/scalar/);
  expect(cover.specialize({ ...marks, character: [1, 0] }).value.equals(0)).toBe(true);
});

it('uses mu/F(x) in a unitary determinant and one shared multiplier character', () => {
  const b = api.symbolicElement('b', { fieldDegree: 2 });
  const row = api.symplecticCharacterExpression(
    api.rootdatum('psp', 4),
    {
      ...coxeter,
      factors: [{ degree: 1, sign: -1, partition: [2], character: 'eta' }],
    },
    {
      kind: 'symplectic',
      stratum: 'semisimple-cycles',
      multiplier: mu,
      cycles: [{ length: 2, sign: 1, multiplicity: 1, element: b }],
    },
  );
  expect(row.characterCoordinates[0].multiplierPower).toBe(2);
  expect(row.characterConditions).toContainEqual({
    kind: 'scalar-trivial',
    weights: [2, 2],
    modulus: api.q.sub(1),
  });
  expect(row.terms).toHaveLength(2);
  const conjugate = { kind: 'frobenius', value: b.expression, power: 1 };
  for (const [x, y] of [
    [b.expression, conjugate],
    [conjugate, b.expression],
  ]) {
    expect(row.terms.map((t) => t.theta.argument)).toContainEqual([
      {
        kind: 'product',
        factors: [
          ...(x.kind === 'frobenius' ? [mu.expression, x] : [x, mu.expression]),
          { kind: 'power', value: y, exponent: -1 },
        ],
      },
      mu.expression,
    ]);
  }
  const spec = {
    fieldSize: 5,
    eigenvalues: { mu: new api.Rational(1, 4), b: new api.Rational(1, 12) },
  };
  // The two determinants have phases 1/4 ± 1/3. The omega exponent cancels 1/4.
  expect(row.specialize({ ...spec, character: [1, -1] }).value.equals(1)).toBe(true);
  expect(row.specialize({ ...spec, character: [7, -3] }).value.equals(1)).toBe(true);
  expect(() => row.specialize({ ...spec, character: [1, 0] })).toThrow(/scalar/);
});

it('allows one isolated projected quadratic plane only for the connected dual cover', () => {
  const line = {
    ...coxeter,
    factors: [{ degree: 1, sign: 1 as const, partition: [1], character: 'x' }],
  };
  const id: api.SymplecticSemisimpleCycleParameter = {
    kind: 'symplectic',
    stratum: 'semisimple-cycles',
    cycles: [],
    selfDualBlocks: [{ rank: 1, element: api.symbolicConstant(1) }],
  };
  const pg = api.symplecticCharacterExpression(api.rootdatum('psp', 2), line, id);
  expect(pg.specialize({ fieldSize: 5, eigenvalues: {}, character: [2, -1] }).value.equals(6)).toBe(
    true,
  );
  const sp = api.symplecticCharacterExpression(
    api.rootdatum('sp', 2),
    { characteristic: 0, factors: line.factors },
    id,
  );
  expect(() => sp.specialize({ fieldSize: 5, eigenvalues: {}, character: [2] })).toThrow(/orbit/);
  const doubled = api.symplecticCharacterExpression(
    api.rootdatum('csp', 4),
    {
      ...line,
      factors: [...line.factors, { ...line.factors[0], sign: -1, character: 'y' }],
    },
    { ...id, selfDualBlocks: [{ rank: 2, element: api.symbolicConstant(1) }] },
  );
  expect(() => doubled.specialize({ fieldSize: 5, eigenvalues: {}, character: [2, 3, 0] })).toThrow(
    /disjoint/,
  );
});

it('pairs the two nonuniform signs after induction over the quadratic return field', () => {
  // The residual cuspidal restriction is (1−Q)/2 on identity and
  // (1 ± q)/2 on a regular element of SL2(Q), Q=q². For a return
  // transvection, every stable line lies in its fixed hyperplane.
  // Split and anisotropic torus induction have opposite sign-local terms.
  const group = api.rootdatum('psp', 8);
  for (const [label, sign] of [
    ['211(11)', 1],
    ['211(2)', -1],
  ] as const) {
    const row = api.symplecticCharacterExpression(
      group,
      { ...coxeter, residual: { rank: 2, characterIndex: 5 } },
      exchanged(2, label),
    );
    const Q = api.q.pow(2);
    const twice = Q.sub(1).mul(Q.sub(1).add(api.q.mul(Q).mul(sign)));
    expect(row.terms).toHaveLength(2);
    for (const term of row.terms) {
      expect(term.coefficient.degree).toBe(5);
      for (let i = 0; i <= 5; i++) {
        expect(api.Rational.of(term.coefficient.coefficient(i)).mul(2).toBigInt()).toBe(
          twice.coefficient(i),
        );
      }
    }
    expect(
      row.specialize({ ...marks, character: [2, -1] }).value.equals(sign === 1 ? 280 : -152),
    ).toBe(true);
  }
});
