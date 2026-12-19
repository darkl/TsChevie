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
  const condition = f.characterConditions.at(-1);
  if (condition?.kind !== 'scalar-trivial') throw new Error('Expected scalar descent condition');
  if (!(condition.modulus instanceof a.LaurentPolynomial))
    throw new Error('Expected polynomial modulus');
  expect(condition.modulus.equals(a.q.add(1))).toBe(true);
  // S4 values (3,1) on 1111, 211 and 22 give 3/4+1/2-1/4;
  // the unitary sign is -1, and the two regular local Green values are 1.
  expect(f.terms[0].coefficient.equals(-1)).toBe(true);
  const actual = f.specialize(opts);
  expect(actual.value.equals(-1)).toBe(true);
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

it('keeps a degree-three dual orbit, its norm-one character modulus and each inverse-Frobenius phase', () => {
  const b = a.symbolicElement('b', {
    fieldDegree: 6,
    norm: a.symbolicConstant(1),
    normToDegree: 3,
  });
  const f = a.unitaryCharacterExpression(
    a.rootdatum('u', 3),
    {
      factors: [{ degree: 3, partition: [1], character: 'theta' }],
    },
    [{ degree: 3, partition: [1], element: b }],
  );
  expect(f.degree.equals(a.q.add(1).mul(a.q.pow(2).sub(1)))).toBe(true);
  expect(f.characterCoordinates[0].modulus.equals(a.q.pow(3).add(1))).toBe(true);
  expect(f.terms.map((t) => String(t.coefficient))).toEqual(['-1', '-1', '-1']);
  expect(f.terms.map((t) => t.theta.argument)).toEqual([
    [b.expression],
    [{ kind: 'power', value: { kind: 'frobenius', value: b.expression, power: 1 }, exponent: -1 }],
    [{ kind: 'frobenius', value: b.expression, power: 2 }],
  ]);
  const value = f.specialize({
    fieldSize: 2,
    character: [1],
    eigenvalues: { b: new a.Rational(1, 9) },
  }).value;
  const root = a.CyclotomicNumber.rootOfUnity(9);
  expect(value.equals(root.add(root.pow(-2)).add(root.pow(4)).neg())).toBe(true);
});

it('transports the GU2 determinant through an even cycle as x^(1-q)', () => {
  const f = a.unitaryCharacterExpression(
    a.rootdatum('u', 2),
    {
      factors: [{ degree: 1, partition: [2], character: 'eta' }],
    },
    [{ degree: 2, partition: [1], element: evenX }],
  );
  expect(f.terms).toHaveLength(1);
  expect(f.terms[0].coefficient.equals(1)).toBe(true);
  expect(f.terms[0].theta.argument).toEqual([
    {
      kind: 'product',
      factors: [
        evenX.expression,
        {
          kind: 'power',
          value: { kind: 'frobenius', value: evenX.expression, power: 1 },
          exponent: -1,
        },
      ],
    },
  ]);
  const value = f.specialize({
    fieldSize: 3,
    character: [1],
    eigenvalues: { x: new a.Rational(1, 8) },
  }).value;
  expect(value.equals(a.CyclotomicNumber.rootOfUnity(4, -1))).toBe(true);
});

it('has exact mixed and semisimple GU6 coefficients on a repeated odd-degree primary', () => {
  const b = a.symbolicElement('b', {
    fieldDegree: 6,
    norm: a.symbolicConstant(1),
    normToDegree: 3,
  });
  for (const mixed of [true, false])
    for (const [partition, steinberg] of [
      [[2], false],
      [[1, 1], true],
    ] as const) {
      const f = a.unitaryCharacterExpression(
        a.rootdatum('u', 6),
        {
          factors: [{ degree: 3, partition, character: 'theta' }],
        },
        [{ degree: 3, partition: mixed ? [2] : [1, 1], element: b }],
      );
      // The two local S2 classes give 1 and 1 on regular unipotence,
      // and 1-q^3, 1+q^3 at identity in GU2(q^3).
      const productTerms = f.terms.filter((t) => t.theta.argument[0].kind === 'product');
      const squareTerms = f.terms.filter((t) => t.theta.argument[0].kind !== 'product');
      expect(productTerms).toHaveLength(3);
      const off = mixed
        ? steinberg
          ? -1
          : 1
        : steinberg
          ? a.q.pow(3).sub(1)
          : a.q.pow(3).neg().add(1);
      expect(productTerms.every((t) => t.coefficient.equals(off))).toBe(true);
      expect(squareTerms).toHaveLength(mixed && steinberg ? 0 : 3);
      if (squareTerms.length) {
        expect(squareTerms.every((t) => t.coefficient.equals(steinberg ? a.q.pow(3) : 1))).toBe(
          true,
        );
      }
    }
});

it('descends the nontrivial PGU2(3) linear character with the q+1 central condition', () => {
  const G = a.rootdatum('psu', 2);
  const family = a.projectiveUnitaryClassTypes(G).classInfo({
    primary: [{ degree: 2, partition: [1] }],
    scalarOrder: 2,
  });
  const f = a.projectiveUnitaryCharacterExpression(
    G,
    {
      factors: [{ degree: 1, partition: [2], character: 'eta' }],
    },
    family.parameter,
  );
  const options = { fieldSize: 3, eigenvalues: { x1: new a.Rational(1, 8) } };
  // PGU2(3) = PGL2(3) = S4. The full centralizer is four, so this
  // projective involution is a transposition. The descending quadratic
  // determinant is the nontrivial linear row, with value -1.
  expect(f.specialize({ ...options, character: [2] }).value.equals(-1)).toBe(true);
  expect(() => f.specialize({ ...options, character: [1] })).toThrow(/scalar/);
});

it('has the exact GU1 norm-one character and central lattice', () => {
  const G = a.rootdatum('u', 1);
  const f = a.unitaryCharacterExpression(
    G,
    {
      factors: [{ degree: 1, partition: [1], character: 'eta' }],
    },
    [{ degree: 1, partition: [1], element: x }],
  );
  expect(f.degree.equals(1)).toBe(true);
  expect(f.terms[0].coefficient.equals(1)).toBe(true);
  expect(f.terms[0].theta.argument).toEqual([x.expression]);
  expect(f.characterCoordinates[0].modulus.equals(a.q.add(1))).toBe(true);
  expect(
    f
      .specialize({ fieldSize: 3, character: [1], eigenvalues: { x: new a.Rational(1, 4) } })
      .value.equals(a.CyclotomicNumber.rootOfUnity(4)),
  ).toBe(true);
});

it('matches the GU4 isotropic-line constituents on two perpendicular Hermitian planes', () => {
  // The rank-three action on singular lines is 1 + rho + sigma.
  // Its adjacency valency is q^2(q+1), with eigenvalues q^2-1 and -q-1.
  // Counts of fixed and moved-orthogonal lines give these polynomials
  // without a Green function or character-table calculation.
  const G = a.rootdatum('u', 4);
  const rows = [
    {
      partition: [2, 2],
      degree: a.q.pow(2).mul(a.q.pow(2).add(1)),
      mixed: 1,
      semisimple: a.q.pow(2).add(1),
    },
    {
      partition: [2, 1, 1],
      degree: a.q.pow(3).mul(a.q.pow(2).sub(a.q).add(1)),
      mixed: a.q,
      semisimple: a.q.mul(2).sub(a.q.pow(2)),
    },
  ];
  for (const row of rows) {
    for (const mixed of [true, false]) {
      const f = a.unitaryCharacterExpression(
        G,
        {
          factors: [{ degree: 1, partition: row.partition, character: 'eta' }],
        },
        [
          { degree: 1, partition: mixed ? [2] : [1, 1], element: x },
          { degree: 1, partition: [1, 1], element: y },
        ],
      );
      expect(f.degree.equals(row.degree)).toBe(true);
      expect(f.terms).toHaveLength(1);
      expect(f.terms[0].coefficient.equals(mixed ? row.mixed : row.semisimple)).toBe(true);
      expect(f.terms[0].theta.argument).toEqual([
        {
          kind: 'product',
          factors: [
            { kind: 'power', value: x.expression, exponent: 2 },
            { kind: 'power', value: y.expression, exponent: 2 },
          ],
        },
      ]);
    }
  }
});
