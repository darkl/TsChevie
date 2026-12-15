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
