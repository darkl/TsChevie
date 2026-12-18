import { expect, it } from 'vitest';
import * as a from '../src/index.js';

const x = a.symbolicElement('x', { fieldDegree: 2, norm: a.symbolicConstant(1) });
const evenX = a.symbolicElement('x', { fieldDegree: 2 });
const y = a.symbolicElement('y', { fieldDegree: 2, norm: a.symbolicConstant(1) });

it('reconstructs the trivial, Steinberg and cuspidal unipotent GU3 rows with the correct signs', () => {
  const G = a.rootdatum('u', 3);
  const cases = [
    [[3], 1, 1],
    [[1, 1, 1], a.q.pow(3), 0],
    [[2, 1], a.q.mul(a.q.sub(1)), 0],
  ] as const;
  for (const [partition, degree, regular] of cases) {
    const character = { factors: [{ degree: 1, partition, character: 'eta' }] };
    const identity = a.unitaryCharacterExpression(G, character, [
      { degree: 1, partition: [1, 1, 1], element: x },
    ]);
    expect(identity.coset).toBe(G);
    expect(identity.terms).toHaveLength(1);
    expect(identity.terms[0].coefficient.equals(degree)).toBe(true);
    expect(identity.degree.equals(degree)).toBe(true);
    const f = a.unitaryCharacterExpression(G, character, [
      { degree: 1, partition: [3], element: x },
    ]);
    expect(f.terms.length === 0 ? regular === 0 : f.terms[0].coefficient.equals(regular)).toBe(
      true,
    );
  }
});

it('has exact GU3 mixed induction coefficients and preserves a free norm-one determinant character', () => {
  // The determinant twist of St is St times eta(det). Its semisimple
  // centralizer U2 x U1 has p-part q, and a nonidentity unipotent kills St.
  const row = { factors: [{ degree: 1, partition: [1, 1, 1], character: 'eta' }] };
  const semisimple = a.unitaryCharacterExpression(a.rootdatum('u', 3), row, [
    { degree: 1, partition: [1, 1], element: x },
    { degree: 1, partition: [1], element: y },
  ]);
  expect(semisimple.terms).toHaveLength(1);
  expect(semisimple.terms[0].coefficient.equals(a.q)).toBe(true);
  expect(semisimple.terms[0].theta.argument).toEqual([
    {
      kind: 'product',
      factors: [y.expression, { kind: 'power', value: x.expression, exponent: 2 }],
    },
  ]);
  const mixed = a.unitaryCharacterExpression(a.rootdatum('u', 3), row, [
    { degree: 1, partition: [2], element: x },
    { degree: 1, partition: [1], element: y },
  ]);
  expect(mixed.terms).toEqual([]);
  // Jordan dual U2 trivial x U1 trivial. The two local Weyl classes
  // give the two independently marked determinant allocations at regular unipotence.
  const induced = a.unitaryCharacterExpression(
    a.rootdatum('u', 3),
    {
      factors: [
        { degree: 1, partition: [2], character: 'eta' },
        { degree: 1, partition: [1], character: 'xi' },
      ],
    },
    [
      { degree: 1, partition: [2], element: x },
      { degree: 1, partition: [1], element: y },
    ],
  );
  expect(induced.terms.map((t) => String(t.coefficient))).toEqual(['1', '1']);
});

it('uses q²-1 for an even dual orbit and transports its GU2 Borel character by inverse Frobenius', () => {
  const f = a.unitaryCharacterExpression(
    a.rootdatum('u', 2),
    {
      factors: [{ degree: 2, partition: [1], character: 'eta' }],
    },
    [{ degree: 2, partition: [1], element: evenX }],
  );
  expect(f.characterCoordinates[0].modulus.equals(a.q.pow(2).sub(1))).toBe(true);
  expect(f.degree.equals(a.q.add(1))).toBe(true);
  expect(f.terms.map((t) => t.coefficient.toString())).toEqual(['1', '1']);
  expect(f.terms.map((t) => t.theta.argument)).toEqual([
    [x.expression],
    [{ kind: 'power', value: { kind: 'frobenius', value: x.expression, power: 1 }, exponent: -1 }],
  ]);
  expect(
    f
      .specialize({ fieldSize: 3, character: [1], eigenvalues: { x: new a.Rational(1, 8) } })
      .value.equals(a.CyclotomicNumber.rootOfUnity(8).add(a.CyclotomicNumber.rootOfUnity(8, -3))),
  ).toBe(true);
});

it('keeps the coupled PGU central condition and does not multiply scalar-stabilized mixed values', () => {
  const G = a.rootdatum('psu', 4);
  const family = a.projectiveUnitaryClassTypes(G, { scope: 'all' }).classInfo({
    primary: [
      { degree: 1, partition: [2] },
      { degree: 1, partition: [2] },
    ],
    scalarOrder: 2,
  });
  const row = { factors: [{ degree: 1, partition: [3, 1], character: 'eta' }] };
  const f = a.projectiveUnitaryCharacterExpression(G, row, family.parameter);
  const opts = { fieldSize: 3, character: [1], eigenvalues: { x1: 0, x2: new a.Rational(1, 2) } };
  expect(f.characterConditions.at(-1)).toMatchObject({ kind: 'scalar-trivial', weights: [4] });
  expect(
    f.characterConditions.at(-1)?.kind === 'scalar-trivial' &&
      f.characterConditions.at(-1).modulus.equals(a.q.add(1)),
  ).toBe(true);
  const actual = f.specialize(opts);
  expect(actual.value.equals(f.lift.specialize(opts).value)).toBe(true);
  expect(actual.rationalKey).toBe(
    f.specialize({ ...opts, eigenvalues: { x1: new a.Rational(1, 4), x2: new a.Rational(3, 4) } })
      .rationalKey,
  );
  const bad = a.projectiveUnitaryCharacterExpression(
    a.rootdatum('psu', 3),
    {
      factors: [{ degree: 1, partition: [3], character: 'eta' }],
    },
    a.projectiveUnitaryClassTypes(a.rootdatum('psu', 3), { scope: 'all' }).classInfo({
      primary: [{ degree: 1, partition: [3] }],
      scalarOrder: 1,
    }).parameter,
  );
  expect(() => bad.specialize({ fieldSize: 3, character: [1], eigenvalues: { x1: 0 } })).toThrow(
    /scalar/,
  );
});

it('retains SU and PSU rational labels under the signed determinant twist, guarding split restrictions', () => {
  const G = a.rootdatum('su', 4);
  for (const labelPower of [0, 1]) {
    const marked = a.determinantOneJordanClass(
      G,
      {
        kind: 'special-unitary',
        primary: [{ degree: 2, partition: [2], element: evenX }],
      },
      labelPower,
    );
    const f = a.specialUnitaryCharacterExpression(
      G,
      {
        factors: [{ degree: 1, partition: [3, 1], character: 'eta' }],
        descent: 'psu',
      },
      marked,
    );
    expect(f.determinantTwist[0].equals(1)).toBe(true);
    const opts = { fieldSize: 5, character: [0], eigenvalues: { x: new a.Rational(1, 8) } };
    const first = f.specialize(opts),
      second = f.specialize({ ...opts, character: [1] });
    expect(first.label.power).toBe(labelPower);
    expect(first.projectiveLabel).toEqual(first.label);
    expect(first.value.equals(second.value)).toBe(true);
  }
  const H = a.rootdatum('su', 2),
    parameter = a.determinantOneJordanClass(H, {
      kind: 'special-unitary',
      primary: [{ degree: 1, partition: [2], element: x }],
    });
  const split = a.specialUnitaryCharacterExpression(
    H,
    {
      factors: [{ degree: 2, partition: [1], character: 'eta' }],
    },
    parameter,
  );
  expect(split.determinantTwist[0].equals(a.q.sub(1).neg())).toBe(true);
  expect(split.restrictionIndex(3, [1])).toBe(2);
  expect(() => split.specialize({ fieldSize: 3, character: [1], eigenvalues: { x: 0 } })).toThrow(
    /individual SU/,
  );
});
