import { expect, it } from 'vitest';
import * as a from '../src/index.js';

const unit = a.symbolicConstant(1);
const x = a.symbolicElement('x', { fieldDegree: 1 });
const z = a.symbolicElement('z', { fieldDegree: 2, norm: unit });
const half = (p: a.LaurentPolynomial) => new a.RationalLaurentPolynomial(p, 2);
const rational = (p: a.LaurentPolynomial) => new a.RationalLaurentPolynomial(p, 1);
const trivial = { factors: [], residual: { rank: 1, characterIndex: 1 }, spinorTwist: true };

// SO3=PGL2. The spinor character is the quadratic determinant of a GL2 lift.
it('keeps the split and norm-one quadratic powers formal in the SO3 spinor row', () => {
  const G = a.rootdatum('so', 3);
  for (const [sign, element] of [
    [1, x],
    [-1, z],
  ] as const) {
    const p: a.OddOrthogonalRegularCycleParameter = {
      kind: 'odd-orthogonal',
      stratum: 'regular-cycles',
      cycles: [{ length: 1, sign, element }],
      minusOne: 'absent',
    };
    const f = a.orthogonalCharacterExpression(G, trivial, p);
    expect(f.character.spinorTwist).toBe(true);
    expect(f.degree.equals(1)).toBe(true);
    expect(f.terms).toEqual([
      {
        coefficient: rational(a.q.pow(0)),
        theta: { kind: 'theta', argument: [] },
        orthogonalPhase: [{ argument: element.expression, exponent: half(a.q.sub(sign)) }],
      },
    ]);
    for (const q of [5, 7]) {
      expect(
        f
          .specialize({
            fieldSize: q,
            eigenvalues: { [sign === 1 ? 'x' : 'z']: new a.Rational(1, q - sign) },
          })
          .value.equals(-1),
      ).toBe(true);
    }
  }
});

it('uses the discriminant of the negative space and preserves both nonuniform rational labels', () => {
  const G = a.rootdatum('so', 5);
  const index = a.unipotentCharacters(G).characters.findIndex((c) => c.name === 'B2');
  const catalog = a.oddOrthogonalClassTypes(G, { scope: 'all' });
  for (const form of ['split', 'nonsplit'] as const) {
    for (const [label, mark] of [
      ['2,2(11)', 1],
      ['2,2(2)', -1],
    ] as const) {
      const p = catalog.classInfo({
        primary: [],
        plusOne: { rank: 0 },
        minusOne: { rank: 2, form, unipotentLabel: label },
      }).parameter;
      const f = a.orthogonalCharacterExpression(
        G,
        { factors: [], residual: { rank: 2, characterIndex: index }, spinorTwist: true },
        p,
      );
      // sn(-I_Y) = kappa(det Y) = epsilon_Y for dim Y=4.
      const expected = half(a.q.mul(mark).sub(1));
      expect(f.terms.map((t) => ({ ...t, coefficient: String(t.coefficient) }))).toEqual([
        { coefficient: String(expected), theta: { kind: 'theta', argument: [] } },
      ]);
      expect(f.parameter).toEqual(p);
    }
  }
});

it('records the minus-plane delta sign separately in both even Witt forms', () => {
  for (const form of ['split', 'nonsplit'] as const) {
    const G = form === 'split' ? a.rootdatum('so', 4) : a.rootdatum('so-', 4);
    const p = a.evenOrthogonalClassTypes(G, { scope: 'all' }).classInfo({
      primary: [],
      plusOne: { rank: 1, form: 'split' },
      minusOne: { rank: 1, form },
    }).parameter;
    const f = a.orthogonalCharacterExpression(
      G,
      { factors: [], residual: { rank: 2, form, characterIndex: 0 }, spinorTwist: true },
      p,
    );
    expect(f.terms.map((t) => ({ ...t, coefficient: String(t.coefficient) }))).toEqual([
      {
        coefficient: String(form === 'split' ? 1 : -1),
        quadraticMinusOne: true,
        theta: { kind: 'theta', argument: [] },
      },
    ]);
    for (const q of [3, 5]) {
      expect(
        f
          .specialize({ fieldSize: q, eigenvalues: {} })
          .value.equals((q % 4 === 1 ? 1 : -1) * (form === 'split' ? 1 : -1)),
      ).toBe(true);
    }
  }
});

it('allows an isolated negative dual plane with a connected toral centralizer in even SO', () => {
  for (const form of ['split', 'nonsplit'] as const) {
    const sign = form === 'split' ? 1 : -1;
    const G = sign === 1 ? a.rootdatum('so', 4) : a.rootdatum('so-', 4);
    const p: a.EvenOrthogonalRegularCycleParameter = {
      kind: 'even-orthogonal',
      stratum: 'regular-cycles',
      cycles: [
        { length: 1, sign: 1, element: x },
        { length: 1, sign, element: sign === 1 ? a.symbolicElement('y', { fieldDegree: 1 }) : z },
      ],
      plusOne: 'absent',
      minusOne: 'absent',
      orientation: 'even',
    };
    const f = a.orthogonalCharacterExpression(
      G,
      {
        factors: [{ degree: 1, sign: 1, partition: [1], character: 'eta' }],
        negativePlane: { form },
      },
      p,
    );
    expect(f.degree.equals(sign === 1 ? a.q.add(1).pow(2) : a.q.pow(2).add(1))).toBe(true);
    expect(f.characterCoordinates.map((c) => c.name)).toEqual(['eta']);
    expect(f.terms).toHaveLength(sign === 1 ? 4 : 2);
    expect(f.terms.every((t) => t.coefficient.equals(1))).toBe(true);
    expect(
      f.terms.every((t) => t.theta.argument.length === 1 && t.orthogonalPhase?.length === 1),
    ).toBe(true);
    expect(
      f.terms.every((t) => String(t.orthogonalPhase?.[0].exponent) === String(half(a.q.sub(sign)))),
    ).toBe(true);
    // The signed Weyl group in rank two permits simultaneous inversion.
    const result = f.specialize({
      fieldSize: 7,
      eigenvalues:
        sign === 1
          ? { x: new a.Rational(1, 6), y: new a.Rational(1, 3) }
          : { x: new a.Rational(1, 6), z: new a.Rational(1, 8) },
      character: [1],
    });
    expect(result.value.equals(sign === 1 ? 2 : -1)).toBe(true);
  }
});

it('rejects a negative plane alongside a positive fixed dual space instead of returning a constituent sum', () => {
  for (const form of ['split', 'nonsplit'] as const) {
    const G = form === 'split' ? a.rootdatum('so', 4) : a.rootdatum('so-', 4);
    const p = a
      .evenOrthogonalClassTypes(G, { scope: 'all' })
      .classInfo({ primary: [], plusOne: { rank: 2, form } }).parameter;
    expect(() =>
      a.orthogonalCharacterExpression(
        G,
        { factors: [], residual: { rank: 1, characterIndex: 0 }, negativePlane: { form } },
        p,
      ),
    ).toThrow(/disconnected dual centralizer/);
  }
});

// For a regular Jordan block, each invariant subspace of a given dimension is
// unique. The isotropic (n-1)-spaces have determinant x^(2j-(n-1)). In the
// split full hyperbolic block, the remaining plane has the indicated orientation.
it('counts mixed parabolic flags with a prescribed quadratic SO2 character in higher rank', () => {
  for (const m of [1, 2, 3]) {
    for (const form of ['split', 'nonsplit'] as const) {
      const G = form === 'split' ? a.rootdatum('so', 2 * m + 2) : a.rootdatum('so-', 2 * m + 2);
      const parameter: a.EvenOrthogonalJordanParameter =
        form === 'split'
          ? {
              kind: 'even-orthogonal',
              stratum: 'semisimple-cycles',
              orientation: 'even',
              cycles: [
                {
                  length: 1,
                  sign: 1,
                  multiplicity: m + 1,
                  element: x,
                  unipotentPartition: [m + 1],
                },
              ],
            }
          : {
              kind: 'even-orthogonal',
              stratum: 'semisimple-cycles',
              orientation: 'unique',
              cycles: [
                { length: 1, sign: 1, multiplicity: m, element: x, unipotentPartition: [m] },
              ],
              minusOne: { rank: 1, form },
            };
      const f = a.orthogonalCharacterExpression(
        G,
        {
          factors: [{ degree: 1, sign: 1, partition: [m], character: 'eta' }],
          negativePlane: { form },
        },
        parameter,
      );
      const power = (value: a.EigenvalueExpression, exponent: number): a.EigenvalueExpression =>
        exponent === 0
          ? unit.expression
          : exponent === 1
            ? value
            : { kind: 'power', value, exponent };
      const expected = Array.from({ length: m + 1 }, (_, j) => ({
        coefficient: '1',
        argument: [power(x.expression, 2 * j - m)],
        phase: [
          {
            argument:
              form === 'split'
                ? power(x.expression, (-1) ** (m - j))
                : a.symbolicConstant(-1).expression,
            exponent: String(half(a.q.sub(form === 'split' ? 1 : -1))),
          },
        ],
      }));
      const inspect = (t: a.OrthogonalCharacterTerm) => ({
        coefficient: String(t.coefficient),
        argument: t.theta.argument,
        phase: t.orthogonalPhase?.map((p) => ({
          argument: p.argument,
          exponent: String(p.exponent),
        })),
      });
      const byArgument = (p: { readonly argument: readonly a.EigenvalueExpression[] }) =>
        JSON.stringify(p.argument);
      expect(
        f.terms.map(inspect).sort((l, r) => byArgument(l).localeCompare(byArgument(r))),
      ).toEqual(expected.sort((l, r) => byArgument(l).localeCompare(byArgument(r))));
    }
  }
});

// The quadratic determinant of PGL2(5)=S5 is its sign character.
it('matches the independent S5 sign on all seven rational SO3(5) classes', () => {
  const G = a.rootdatum('so', 3),
    catalog = a.oddOrthogonalClassTypes(G, { scope: 'all' });
  const scalar = (rank: number, form?: 'split' | 'nonsplit') =>
    catalog.classInfo({
      primary: [],
      plusOne: { rank },
      ...(form ? { minusOne: { rank: 1, form } } : {}),
    }).parameter;
  const regular = (sign: 1 | -1): a.OddOrthogonalRegularCycleParameter => ({
    kind: 'odd-orthogonal',
    stratum: 'regular-cycles',
    cycles: [{ length: 1, sign, element: sign === 1 ? x : z }],
    minusOne: 'absent',
  });
  const cases: readonly {
    readonly parameter: a.OrthogonalValueParameter;
    readonly eigenvalues: Readonly<Record<string, a.Rational>>;
    readonly expected: 1 | -1;
  }[] = [
    { parameter: scalar(1), eigenvalues: {}, expected: 1 },
    {
      parameter: catalog.classInfo({ primary: [], plusOne: { rank: 1, unipotentLabel: '2' } })
        .parameter,
      eigenvalues: {},
      expected: 1,
    },
    { parameter: scalar(0, 'split'), eigenvalues: {}, expected: 1 },
    { parameter: scalar(0, 'nonsplit'), eigenvalues: {}, expected: -1 },
    { parameter: regular(1), eigenvalues: { x: new a.Rational(1, 4) }, expected: -1 },
    { parameter: regular(-1), eigenvalues: { z: new a.Rational(1, 3) }, expected: 1 },
    { parameter: regular(-1), eigenvalues: { z: new a.Rational(1, 6) }, expected: -1 },
  ];
  for (const { parameter, eigenvalues, expected } of cases) {
    const f = a.orthogonalCharacterExpression(G, trivial, parameter);
    expect(f.specialize({ fieldSize: 5, eigenvalues }).value.equals(expected)).toBe(true);
  }
});

it('retains extension-field quadratic powers, drops even multiplicities and validates an empty sum', () => {
  const b = a.symbolicElement('b', { fieldDegree: 2 });
  const p: a.OddOrthogonalJordanParameter = {
    kind: 'odd-orthogonal',
    stratum: 'semisimple-cycles',
    cycles: [
      { length: 2, sign: 1, multiplicity: 1, element: b, unipotentPartition: [1] },
      { length: 1, sign: -1, multiplicity: 2, element: z, unipotentPartition: [2] },
    ],
    plusOne: { rank: 0 },
  };
  const G = a.rootdatum('so', 9),
    index = a.unipotentCharacters(G).characters.findIndex((c) => c.degree.equals(1));
  const f = a.orthogonalCharacterExpression(
    G,
    { factors: [], residual: { rank: 4, characterIndex: index }, spinorTwist: true },
    p,
  );
  expect(f.terms).toHaveLength(1);
  expect(f.terms[0].orthogonalPhase).toEqual([
    { argument: b.expression, exponent: half(a.q.pow(2).sub(1)) },
  ]);
  expect(
    f
      .specialize({
        fieldSize: 5,
        eigenvalues: { b: new a.Rational(1, 24), z: new a.Rational(1, 6) },
      })
      .value.equals(-1),
  ).toBe(true);
  const miss = a.orthogonalCharacterExpression(
    a.rootdatum('so', 3),
    { factors: [{ degree: 1, sign: -1, partition: [1], character: 'eta' }], spinorTwist: true },
    {
      kind: 'odd-orthogonal',
      stratum: 'regular-cycles',
      cycles: [{ length: 1, sign: 1, element: x }],
      minusOne: 'absent',
    },
  );
  expect(miss.terms).toHaveLength(0);
  expect(() =>
    miss.specialize({ fieldSize: 4, eigenvalues: { x: new a.Rational(1, 3) }, character: [1] }),
  ).toThrow(/characteristic/);
  expect(() =>
    miss.specialize({ fieldSize: 5, eigenvalues: { x: new a.Rational(1, 4) }, character: [3] }),
  ).toThrow(/orbit/);
  expect(
    miss.specialize({ fieldSize: 5, eigenvalues: { x: new a.Rational(1, 4) }, character: [1] })
      .value.isZero,
  ).toBe(true);
});

it('retains the unitary determinant character beside either negative-plane form', () => {
  const w = a.symbolicElement('w', { fieldDegree: 2, norm: unit });
  for (const form of ['split', 'nonsplit'] as const) {
    const sign = form === 'split' ? 1 : -1;
    const G = sign === 1 ? a.rootdatum('so-', 4) : a.rootdatum('so', 4);
    const p: a.EvenOrthogonalRegularCycleParameter = {
      kind: 'even-orthogonal',
      stratum: 'regular-cycles',
      cycles: [
        { length: 1, sign: -1, element: z },
        { length: 1, sign, element: sign === 1 ? x : w },
      ],
      plusOne: 'absent',
      minusOne: 'absent',
      orientation: 'even',
    };
    const f = a.orthogonalCharacterExpression(
      G,
      {
        factors: [{ degree: 1, sign: -1, partition: [1], character: 'eta' }],
        negativePlane: { form },
      },
      p,
    );
    expect(String(f.characterCoordinates[0].modulus)).toBe('q + 1');
    expect(f.degree.equals(sign === 1 ? a.q.pow(2).add(1) : a.q.sub(1).pow(2))).toBe(true);
    expect(f.terms).toHaveLength(sign === 1 ? 2 : 4);
    expect(f.terms.every((t) => t.coefficient.equals(1))).toBe(true);
    expect(
      f.terms.every((t) => String(t.orthogonalPhase?.[0].exponent) === String(half(a.q.sub(sign)))),
    ).toBe(true);
    const value = f.specialize({
      fieldSize: 7,
      eigenvalues:
        sign === 1
          ? { z: new a.Rational(1, 8), x: new a.Rational(1, 6) }
          : { z: new a.Rational(1, 8), w: new a.Rational(1, 4) },
      character: [1],
    }).value;
    const root = a.CyclotomicNumber.rootOfUnity(8);
    expect(value.equals(root.add(root.conjugate()).mul(-sign))).toBe(true);
  }
});

it('cancels the local quadratic-minus-one phase against the spinor sign on a nonuniform D4 row', () => {
  const G = a.rootdatum('so', 10);
  const index = a.unipotentCharacters(G).characters.findIndex((c) => c.name === 'D4:2');
  const p = a.evenOrthogonalClassTypes(G, { scope: 'all' }).classInfo({
    primary: [],
    plusOne: { rank: 2, form: 'split', unipotentLabel: '2,2(11)' },
    minusOne: { rank: 3, form: 'split', unipotentLabel: '4(11)' },
  }).parameter;
  const character = { factors: [], residual: { rank: 5, characterIndex: index } };
  const base = a.orthogonalCharacterExpression(G, character, p);
  const twisted = a.orthogonalCharacterExpression(G, { ...character, spinorTwist: true }, p);
  expect(base.terms.some((t) => t.quadraticMinusOne)).toBe(true);
  const inspect = (t: a.OrthogonalCharacterTerm) => [
    String(t.coefficient),
    t.quadraticMinusOne === true,
  ];
  expect(twisted.terms.map(inspect)).toEqual(
    base.terms.map((t) => [String(t.coefficient), !t.quadraticMinusOne]),
  );
  for (const q of [3, 5]) {
    const value = base.specialize({ fieldSize: q, eigenvalues: {} }).value;
    expect(
      twisted
        .specialize({ fieldSize: q, eigenvalues: {} })
        .value.equals(value.mul(q % 4 === 1 ? 1 : -1)),
    ).toBe(true);
  }
});
