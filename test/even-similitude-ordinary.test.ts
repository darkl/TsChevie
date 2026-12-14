import { expect, it } from 'vitest';
import * as a from '../src/index.js';

const mu = a.symbolicElement('mu', { fieldDegree: 1 });
const rho = a.symbolicElement('rho', { fieldDegree: 1 });
const csp = a.rootdatum('csp', 6);
const pgsp = a.rootdatum('psp', 6);
const catalog = a.projectiveSymplecticClassTypes(pgsp, { characteristic: 2, scope: 'all' });
const character: a.SymplecticJordanCharacter = {
  residual: { rank: 2, characterIndex: 5 }, // cuspidal B2
  factors: [{ degree: 1, sign: -1, partition: [1], character: 'eta' }],
  multiplierCharacter: 'omega',
};
const marks = {
  mu: new a.Rational(2, 3),
  rho: new a.Rational(1, 3),
  x1: new a.Rational(8, 15), // rho times a primitive fifth root
};
function mixed(label: string) {
  return catalog.classInfo({
    primary: [{ degree: 1, sign: -1, partition: [1] }],
    selfDual: [{ root: 'unique', rank: 2, unipotentLabel: label }],
    multiplierSquareClass: 'square',
    scalarOrder: 1,
  }).parameter;
}

it('keeps both regular Sp4 labels and multiplies the normalized Sp6 row by omega(mu) once', () => {
  const coset = a.spets(csp);
  const x = a.symbolicElement('x1', { fieldDegree: 2, norm: mu }).expression;
  const one = a.symbolicConstant(1).expression;
  const forward = {
    kind: 'product',
    factors: [x, { kind: 'power', value: rho.expression, exponent: -1 }],
  };
  const inverse = {
    kind: 'product',
    factors: [rho.expression, { kind: 'power', value: x, exponent: -1 }],
  };
  for (const [label, sign] of [
    ['4(11)', -1],
    ['4(2)', 1],
  ] as const) {
    const lift = mixed(label).lift;
    const result = a.symplecticCharacterExpression(coset, character, lift);
    expect(result.group).toBe(csp);
    expect(result.coset).toBe(coset);
    expect(result.parameter.multiplier).toEqual(mu);
    expect(result.selfDualUnipotentOrbit?.representatives).toEqual([[label]]);
    expect(result.conditions).toContainEqual({
      kind: 'equal',
      left: { kind: 'power', value: rho.expression, exponent: 2 },
      right: mu.expression,
    });
    expect(result.characterCoordinates).toEqual([
      { name: 'eta', degree: 1, sign: -1, modulus: a.q.add(1) },
      { name: 'omega', degree: 1, sign: 1, modulus: a.q.sub(1) },
    ]);
    expect(result.characterConditions).toEqual([
      { kind: 'full-reciprocal-orbit', coordinate: 0, degree: 1, sign: -1 },
    ]);
    // The GSp6 term from the fixed eigenspace is 1. The two U1
    // orientations each carry the signed nonuniform contribution ±q/2.
    const signed = new a.RationalLaurentPolynomial(a.q.mul(sign), 2);
    const terms = result.terms.map((t) => [t.theta.argument, t.coefficient]);
    expect(terms).toHaveLength(3);
    expect(terms).toContainEqual([[one, mu.expression], a.q.pow(0)]);
    expect(terms).toContainEqual([[forward, mu.expression], signed]);
    expect(terms).toContainEqual([[inverse, mu.expression], signed]);

    const z = a.CyclotomicNumber.rootOfUnity(5);
    const expected = z
      .add(a.CyclotomicNumber.rootOfUnity(5, -1))
      .mul(sign * 2)
      .add(1);
    for (const residues of [
      [1, 1],
      [6, 4],
    ]) {
      const value = result.specialize({ fieldSize: 4, eigenvalues: marks, character: residues });
      expect(value.value.equals(expected.mul(a.CyclotomicNumber.rootOfUnity(3, 2)))).toBe(true);
    }
    expect(() =>
      result.specialize({ fieldSize: 4, eigenvalues: { ...marks, rho: 0 }, character: [1, 1] }),
    ).toThrow(/equality/);
  }
});

it('descends precisely the scalar-trivial rows and is unchanged on rescaling a projective lift', () => {
  const parameter = mixed('4(2)');
  const row = a.symplecticCharacterExpression(pgsp, { ...character, characteristic: 2 }, parameter);
  expect(row.projectiveParameter).toEqual(parameter);
  expect(row.characterConditions).toContainEqual({
    kind: 'scalar-trivial',
    weights: [0, 2],
    modulus: a.q.sub(1),
  });
  const noOmega = a.symplecticCharacterExpression(
    pgsp,
    { factors: character.factors, residual: { rank: 2, characterIndex: 5 } },
    parameter,
  );
  expect(noOmega.terms.map((t) => [t.theta.argument, t.coefficient])).toEqual(
    row.terms.map((t) => [t.theta.argument.slice(0, 1), t.coefficient]),
  );
  const base = { fieldSize: 4, eigenvalues: { mu: 0, rho: 0, x1: new a.Rational(1, 5) } };
  const expected = noOmega.specialize({ ...base, character: [1] }).value;
  expect(
    row.specialize({ fieldSize: 4, eigenvalues: marks, character: [1, 3] }).value.equals(expected),
  ).toBe(true);
  expect(() => row.specialize({ fieldSize: 4, eigenvalues: marks, character: [1, 1] })).toThrow(
    /scalar/,
  );
  expect(() => row.specialize({ ...base, character: [0, 0] })).toThrow(/reciprocal/);
});

it('uses the unique base-field root without an extra eigenvalue input when there is no fixed block', () => {
  const z = a.symbolicElement('z', { fieldDegree: 1 });
  const parameter: a.SymplecticSemisimpleCycleParameter = {
    kind: 'symplectic',
    stratum: 'semisimple-cycles',
    multiplier: mu,
    cycles: [{ length: 1, sign: 1, multiplicity: 2, unipotentPartition: [2], element: z }],
  };
  const row = a.symplecticCharacterExpression(
    a.rootdatum('csp', 4),
    {
      residual: { rank: 1, characterIndex: 1 },
      factors: [{ degree: 1, sign: 1, partition: [1], character: 'eta' }],
      multiplierCharacter: 'omega',
    },
    parameter,
  );
  const c = { kind: 'even-square-root', value: mu.expression };
  expect(row.terms.map((t) => [t.theta.argument, t.coefficient])).toEqual([
    [
      [
        { kind: 'product', factors: [z.expression, { kind: 'power', value: c, exponent: -1 }] },
        mu.expression,
      ],
      a.q.pow(0),
    ],
    [
      [
        { kind: 'product', factors: [c, { kind: 'power', value: z.expression, exponent: -1 }] },
        mu.expression,
      ],
      a.q.pow(0),
    ],
  ]);
  // mu has phase 1/3 so c has phase 2/3. Halving in Q would give 1/6.
  const input = {
    fieldSize: 4,
    eigenvalues: { mu: new a.Rational(1, 3), z: 0 },
    character: [1, 1],
  };
  expect(row.specialize(input).value.equals(a.CyclotomicNumber.rootOfUnity(3).neg())).toBe(true);
  expect(() => row.specialize({ ...input, fieldSize: 7 })).toThrow(/characteristic/);
});

it('takes the norm after normalization and cancels the scalar in an alternating unitary determinant', () => {
  const group = a.rootdatum('psp', 4);
  const parameter = a.projectiveSymplecticClassTypes(group, { characteristic: 2 }).classInfo({
    primary: [{ degree: 2, sign: 1 }],
    scalarOrder: 1,
    multiplierSquareClass: 'square',
  }).parameter;
  const formula = (sign: 1 | -1) =>
    a.symplecticCharacterExpression(
      group,
      {
        factors: [{ degree: 1, sign, partition: [2], character: 'eta' }],
      },
      parameter,
    );
  const x = parameter.cycles[0].element.expression;
  const xq = { kind: 'frobenius', value: x, power: 1 };
  const c = { kind: 'even-square-root', value: parameter.multiplier.expression };
  const linear = formula(1);
  expect(linear.terms[0].theta.argument).toEqual([
    {
      kind: 'norm',
      fromDegree: 2,
      toDegree: 1,
      value: { kind: 'product', factors: [x, { kind: 'power', value: c, exponent: -1 }] },
    },
  ]);
  const unitary = formula(-1);
  expect(unitary.terms.map((t) => t.theta.argument)).toEqual([
    [{ kind: 'product', factors: [x, { kind: 'power', value: xq, exponent: -1 }] }],
    [{ kind: 'product', factors: [xq, { kind: 'power', value: x, exponent: -1 }] }],
  ]);
  const input = {
    fieldSize: 4,
    eigenvalues: { mu: marks.mu, x1: new a.Rational(2, 5) },
    character: [1],
  };
  expect(linear.specialize(input).value.equals(-1)).toBe(true);
  const sum = a.CyclotomicNumber.rootOfUnity(5).add(a.CyclotomicNumber.rootOfUnity(5, -1));
  expect(unitary.specialize(input).value.equals(sum.neg())).toBe(true);
});
