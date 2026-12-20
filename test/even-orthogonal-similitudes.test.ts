import { expect, it } from 'vitest';
import * as a from '../src/index.js';
import { rationalValue } from '../src/unipotent/class-functions/irreducible/even-symplectic/EvenPolynomials.js';

const forms = ['split', 'nonsplit'] as const;
type Form = (typeof forms)[number];
const mu = a.symbolicElement('mu', { fieldDegree: 1 });
const c = a.symbolicElement('c', { fieldDegree: 1 });
const one = a.symbolicConstant(1);
const evaluate = a.evenOrthogonalSimilitudeCharacterExpression;
function group(n: number, form: Form): a.RootDatum | a.RootDatumCoset {
  if (form === 'split') {
    return a.rootdatum('so', 2 * n);
  }
  return a.rootdatum('so-', 2 * n);
}
function identityClass(n: number, form: Form, negative: boolean = false) {
  const block = { rank: n, form };
  return a.evenOrthogonalClassTypes(group(n, form), { scope: 'all' }).classInfo({
    primary: [],
    ...(negative ? { minusOne: block } : { plusOne: block }),
  }).parameter;
}
function trivial(n: number, form: Form) {
  const characterIndex = a
    .unipotentCharacters(group(n, form))
    .characters.findIndex((r) => r.degree.equals(1));
  return { factors: [], residual: { rank: n, form, characterIndex } };
}

it('uses the unique base-field square root on both even-field outer forms', () => {
  for (const form of forms)
    for (const extension of [1, -1] as const) {
      const S = group(5, form);
      const row = {
        characteristic: 2,
        factors: [
          { degree: 3, sign: -1, partition: [1], character: 'xi' },
          { degree: 1, sign: -1, partition: [1], character: 'eta' },
        ],
        residual: { rank: 1, form, characterIndex: 0 },
      } as const;
      const p: a.EvenFieldOrthogonalOuterClass = {
        kind: 'even-field',
        cycles: [],
        fixed: [
          { kind: 'cyclic', length: 6, form },
          { kind: 'paired', length: 2, form: 'split' },
        ],
      };
      const f = evaluate(
        { kind: 'go', specialOrthogonal: S },
        { orthogonal: row, extension, scalarCharacter: 'sigma' },
        { orthogonal: p, multiplier: mu },
      );
      expect(f.multiplierDomain).toBe('all');
      expect(f.scalarRoot.expression).toEqual({ kind: 'even-square-root', value: mu.expression });
      expect(f.conditions).toContainEqual({
        kind: 'equal',
        left: { kind: 'power', value: f.scalarRoot.expression, exponent: 2 },
        right: mu.expression,
      });
      expect(
        f.terms[0].coefficient.equals(a.q.pow(3).sub(a.q.pow(2)).sub(a.q).add(1).mul(extension)),
      ).toBe(true);
      expect(f.terms[0].theta.argument).toEqual([
        one.expression,
        one.expression,
        f.scalarRoot.expression,
      ]);
      expect(f.characterCoordinates.map((x) => x.name)).toEqual(['xi', 'eta', 'sigma']);
      expect(f.characterCoordinates[2].modulus.equals(a.q.sub(1))).toBe(true);
      expect(
        f
          .specialize({
            fieldSize: 4,
            eigenvalues: { mu: new a.Rational(1, 3) },
            character: [1, 1, 1],
          })
          .value.equals(a.CyclotomicNumber.rootOfUnity(3, 2).mul(45 * extension)),
      ).toBe(true);
    }
});

it('retains the SO mixed rational label while adjoining the even-field scalar factor', () => {
  for (const form of forms)
    for (const label of ['62(11)', '62(2)']) {
      const S = group(4, form);
      const p = a.evenOrthogonalClassTypes(S, { characteristic: 2, scope: 'all' }).classInfo({
        primary: [],
        plusOne: { rank: 4, form, unipotentLabel: label },
      }).parameter;
      const row = {
        characteristic: 2,
        factors: [],
        residual: { rank: 4, form, characterIndex: 3 },
      } as const;
      const source = a.orthogonalCharacterExpression(S, row, p);
      const f = evaluate(
        { kind: 'gso', specialOrthogonal: S },
        { orthogonal: row, scalarCharacter: 'sigma' },
        { orthogonal: p, multiplier: mu },
      );
      expect(f.parameter.orthogonal).toEqual(source.parameter);
      expect(f.terms.map((t) => String(t.coefficient))).toEqual(
        source.terms.map((t) => String(t.coefficient)),
      );
      expect(f.terms.map((t) => t.theta.argument)).toEqual(
        source.terms.map(() => [f.scalarRoot.expression]),
      );
      expect(
        f
          .specialize({ fieldSize: 4, eigenvalues: { mu: new a.Rational(1, 3) }, character: [1] })
          .value.equals(
            source
              .specialize({ fieldSize: 4, eigenvalues: {} })
              .value.mul(a.CyclotomicNumber.rootOfUnity(3, 2)),
          ),
      ).toBe(true);
    }
});

it('makes the central-product parity inspectable and independent of the chosen square root', () => {
  for (const form of forms) {
    const S = group(3, form);
    const row = {
      factors: [{ degree: 1, sign: 1, partition: [1], character: 'eta' }],
      residual: trivial(2, form).residual,
    } as const;
    const f = evaluate(
      { kind: 'gso', specialOrthogonal: S },
      { orthogonal: row, scalarCharacter: 'sigma' },
      {
        orthogonal: identityClass(3, form),
        multiplier: mu,
        scalarRoot: c,
      },
    );
    expect(f.multiplierDomain).toBe('squares');
    expect(f.characterConditions).toContainEqual({
      kind: 'scalar-trivial',
      weights: [1, 1],
      modulus: a.q.pow(0).mul(2),
      offset: new a.RationalLaurentPolynomial(0),
    });
    expect(f.terms[0].theta.argument).toEqual([one.expression, c.expression]);
    const options = {
      fieldSize: 7,
      eigenvalues: { mu: new a.Rational(1, 3), c: new a.Rational(1, 6) },
    };
    const v = f.specialize({ ...options, character: [1, 1] });
    expect(v.value.equals(a.CyclotomicNumber.rootOfUnity(6).mul(f.degree.evaluate(7)))).toBe(true);
    expect(() => f.specialize({ ...options, character: [1, 0] })).toThrow(/scalar/);
    const g = evaluate(
      { kind: 'gso', specialOrthogonal: S },
      { orthogonal: row, scalarCharacter: 'sigma' },
      {
        orthogonal: identityClass(3, form, true),
        multiplier: mu,
        scalarRoot: c,
      },
    );
    expect(
      g
        .specialize({
          ...options,
          eigenvalues: { mu: new a.Rational(1, 3), c: new a.Rational(2, 3) },
          character: [1, 1],
        })
        .value.equals(v.value),
    ).toBe(true);
    expect(() =>
      f.specialize({
        ...options,
        eigenvalues: { mu: new a.Rational(1, 6), c: 0 },
        character: [1, 1],
      }),
    ).toThrow(/equality/);
  }
});

it('includes the fixed negative space and the spinor twist in scalar descent', () => {
  for (const form of forms) {
    const S = group(3, form);
    const row = { ...trivial(3, form), spinorTwist: true };
    const f = evaluate(
      { kind: 'gso', specialOrthogonal: S },
      { orthogonal: row, scalarCharacter: 'sigma' },
      {
        orthogonal: identityClass(3, form),
        multiplier: mu,
        scalarRoot: c,
      },
    );
    const offset = new a.RationalLaurentPolynomial(
      a.q
        .sub(1)
        .mul(3)
        .add(2 * Number(form === 'nonsplit')),
      2,
    );
    expect(f.characterConditions).toContainEqual({
      kind: 'scalar-trivial',
      weights: [1],
      offset,
      modulus: a.q.pow(0).mul(2),
    });
    expect(f.terms[0].coefficient.equals(1)).toBe(true);
    for (const q of [5, 7]) {
      const exponent = Number(offset.evaluate(q).toBigInt() % 2n);
      expect(
        f
          .specialize({ fieldSize: q, eigenvalues: { mu: 0, c: 0 }, character: [exponent] })
          .value.equals(1),
      ).toBe(true);
      expect(() =>
        f.specialize({ fieldSize: q, eigenvalues: { mu: 0, c: 0 }, character: [1 - exponent] }),
      ).toThrow(/scalar/);
    }
    const negative = {
      factors: [{ degree: 1, sign: form === 'split' ? 1 : -1, partition: [1], character: 'eta' }],
      negativePlane: { form: 'split' },
    } as const;
    const g = evaluate(
      { kind: 'gso', specialOrthogonal: group(2, form) },
      { orthogonal: negative, scalarCharacter: 'sigma' },
      {
        orthogonal: identityClass(2, form),
        multiplier: mu,
        scalarRoot: c,
      },
    );
    expect(g.characterConditions).toContainEqual({
      kind: 'scalar-trivial',
      weights: [1, 1],
      offset: new a.RationalLaurentPolynomial(a.q.sub(1), 2),
      modulus: a.q.pow(0).mul(2),
    });
  }
});

it('retains the ordered odd-field outer extension and its independent scalar character', () => {
  for (const form of forms)
    for (const extension of [1, -1] as const) {
      const S = group(2, form);
      const rows = a.unipotentCharacters(S).characters;
      const characterIndex = rows.findIndex((x) => x.degree.equals(a.q.pow(2)));
      const row = { factors: [], residual: { rank: 2, form, characterIndex } };
      const f = evaluate(
        { kind: 'go', specialOrthogonal: S },
        { orthogonal: row, extension, scalarCharacter: 'sigma' },
        {
          orthogonal: {
            kind: 'odd-field',
            cycles: [],
            plusOne: { rank: 1 },
            minusOne: { rank: 0 },
            minusDiscriminant: 1,
          },
          multiplier: mu,
          scalarRoot: c,
        },
      );
      expect(f.terms[0].coefficient.equals(a.q.mul(extension))).toBe(true);
      expect(f.terms[0].theta.argument).toEqual([c.expression]);
      expect(
        f
          .specialize({
            fieldSize: 5,
            eigenvalues: { mu: new a.Rational(1, 2), c: new a.Rational(1, 4) },
            character: [2],
          })
          .value.equals(-5 * extension),
      ).toBe(true);
    }
});

it('restricts an induced O row to its two SO conjugates and vanishes on the outer class', () => {
  const S = group(3, 'split');
  const row = {
    characteristic: 2,
    factors: [{ degree: 3, sign: 1, partition: [1], character: 'eta' }],
  } as const;
  const p = a.evenOrthogonalClassTypes(S, { characteristic: 2, scope: 'all' }).classInfo({
    primary: [{ degree: 3, sign: 1, partition: [1] }],
    orientation: 'even',
  }).parameter;
  const f = evaluate(
    { kind: 'go', specialOrthogonal: S },
    { orthogonal: row, extension: 'induced', scalarCharacter: 'sigma' },
    { orthogonal: p, multiplier: mu },
  );
  const left = a.orthogonalCharacterExpression(S, row, p);
  const right = a.orthogonalCharacterExpression(S, { ...row, orientation: 'odd' }, p);
  const degree =
    'denominator' in left.degree ? left.degree : new a.RationalLaurentPolynomial(left.degree);
  expect(
    new a.RationalLaurentPolynomial(degree.numerator.mul(2), degree.denominator).equals(f.degree),
  ).toBe(true);
  const options = {
    fieldSize: 2,
    eigenvalues: { mu: 0, x1: new a.Rational(1, 7) },
    character: [1, 0],
  };
  expect(
    f
      .specialize(options)
      .value.equals(
        left
          .specialize({ ...options, character: [1] })
          .value.add(right.specialize({ ...options, character: [1] }).value),
      ),
  ).toBe(true);
  const g = evaluate(
    { kind: 'go', specialOrthogonal: S },
    { orthogonal: row, extension: 'induced', scalarCharacter: 'sigma' },
    {
      orthogonal: { kind: 'even-field', cycles: [], fixed: 'reflection' },
      multiplier: mu,
    },
  );
  expect(g.terms).toEqual([]);
});

it('transports the principal outer trace while retaining the odd-field nonsquare guard', () => {
  const row = {
    characteristic: 2,
    factors: [{ degree: 3, sign: -1, partition: [1], character: 'eta' }],
    residual: { rank: 1, form: 'nonsplit', characterIndex: 0 },
  } as const;
  const S = group(4, 'split');
  const parameter = {
    kind: 'even-field',
    cycles: [],
    fixed: [
      { kind: 'cyclic', length: 4, form: 'split' },
      { kind: 'paired', length: 1, form: 'split' },
      { kind: 'paired', length: 1, form: 'split' },
    ],
  } as const;
  const f = evaluate(
    { kind: 'go', specialOrthogonal: S },
    { orthogonal: row, extension: 1, scalarCharacter: 'sigma' },
    { orthogonal: parameter, multiplier: mu },
  );
  const raw = a.evenOrthogonalOuterSpringerData(S).greenValue([[], [3]], parameter);
  expect(f.terms).toHaveLength(1);
  const coefficient = rationalValue(f.terms[0].coefficient);
  expect(
    new a.RationalLaurentPolynomial(coefficient.numerator.neg(), coefficient.denominator).equals(
      raw,
    ),
  ).toBe(true);
  expect(() =>
    evaluate(
      { kind: 'gso', specialOrthogonal: group(3, 'split') },
      { orthogonal: trivial(3, 'split'), scalarCharacter: 'sigma' },
      {
        orthogonal: identityClass(3, 'split'),
        multiplier: mu,
      },
    ),
  ).toThrow(/square root/);
});

it('checks the central sign on both ordered constituents of non-Levi dual fixed spaces', () => {
  for (const form of forms)
    for (const constituent of ['+', '-'] as const) {
      const S = group(4, form);
      const row: a.OrthogonalJordanCharacter = {
        factors: [],
        residual: trivial(2, 'split').residual,
        negative: trivial(2, form).residual,
        constituent,
      };
      const f = evaluate(
        { kind: 'gso', specialOrthogonal: S },
        { orthogonal: row, scalarCharacter: 'sigma' },
        {
          orthogonal: identityClass(4, form),
          multiplier: mu,
          scalarRoot: c,
        },
      );
      const expected = new a.RationalLaurentPolynomial(
        a.q
          .sub(1)
          .mul(2)
          .add(2 * Number(form === 'nonsplit')),
        2,
      );
      expect(f.characterConditions).toContainEqual({
        kind: 'scalar-trivial',
        weights: [1],
        offset: expected,
        modulus: a.q.pow(0).mul(2),
      });
      const central = a.orthogonalCharacterExpression(S, row, identityClass(4, form, true));
      for (const q of [3, 5]) {
        const exponent = Number(expected.evaluate(q).toBigInt() % 2n);
        const sign = (-1) ** exponent;
        expect(
          central
            .specialize({ fieldSize: q, eigenvalues: {} })
            .value.equals(f.degree.evaluate(q).mul(sign)),
        ).toBe(true);
        expect(
          f
            .specialize({
              fieldSize: q,
              eigenvalues: { mu: 0, c: new a.Rational(1, 2) },
              character: [exponent],
            })
            .value.equals(central.specialize({ fieldSize: q, eigenvalues: {} }).value),
        ).toBe(true);
      }
    }
});

it('rejects wrong components and invalid scalar coordinates before accepting a formula', () => {
  const S = group(3, 'split');
  const row = trivial(3, 'split');
  const p = identityClass(3, 'split');
  expect(() =>
    evaluate(
      { kind: 'gso', specialOrthogonal: S },
      { orthogonal: row, scalarCharacter: 'sigma' },
      {
        orthogonal: {
          kind: 'odd-field',
          cycles: [],
          plusOne: { rank: 2 },
          minusOne: { rank: 0 },
          minusDiscriminant: 1,
        },
        multiplier: mu,
        scalarRoot: c,
      },
    ),
  ).toThrow(/connected/);
  expect(() =>
    evaluate(
      { kind: 'go', specialOrthogonal: S },
      { orthogonal: row, scalarCharacter: 'sigma' },
      {
        orthogonal: p,
        multiplier: mu,
        scalarRoot: c,
      },
    ),
  ).toThrow(/extension/);
  expect(() =>
    evaluate(
      { kind: 'gso', specialOrthogonal: S },
      { orthogonal: row, scalarCharacter: 'sigma' },
      {
        orthogonal: p,
        multiplier: a.symbolicElement('nu', { fieldDegree: 2 }),
        scalarRoot: c,
      },
    ),
  ).toThrow(/base field/);
  expect(() =>
    evaluate(
      { kind: 'gso', specialOrthogonal: S },
      { orthogonal: row, scalarCharacter: 'sigma' },
      {
        orthogonal: p,
        multiplier: mu,
        scalarRoot: a.symbolicElement('d', { fieldDegree: 2 }),
      },
    ),
  ).toThrow(/base field/);
});
