import { expect, it } from 'vitest';
import * as a from '../src/index.js';
import { matrixPower } from '../src/algebra/Matrix.js';
import { enumerateWeylGroup } from '../src/coxeter/WeylEnumeration.js';
import { elementPower } from '../src/unipotent/class-functions/symbolic/SymbolicElementArithmetic.js';
import {
  trialityA1Degree,
  trialityA1InvolutionCoefficients,
  trialityA1SemisimpleCoefficients,
  trialityA1MixedCoefficients,
  trialityA1SplitA2,
  trialityA1UnitaryA2,
} from './fixtures/TrialityA1SeriesOracle.ts';

const G = a.rootdatum('3D4');
const rows = ['trivial', 'steinberg'] as const;

function add(left: a.RationalLaurentPolynomial, right: a.RationalLaurentPolynomial) {
  return new a.RationalLaurentPolynomial(
    left.numerator.mul(right.denominator).add(right.numerator.mul(left.denominator)),
    left.denominator * right.denominator,
  );
}

// Independent formal exponents, with exact polynomial reduction for the A2 class relation.
function exponent(value: a.EigenvalueExpression): a.LaurentPolynomial {
  switch (value.kind) {
    case 'constant':
      if (value.value !== 1) throw new Error('Unexpected negative constant in the A2 oracle');
      return a.LaurentPolynomial.of(0);
    case 'eigenvalue':
      return a.LaurentPolynomial.of(1);
    case 'power':
      return exponent(value.value).mul(value.exponent);
    case 'frobenius':
      return exponent(value.value).shift(value.power);
    case 'product':
      return value.factors.reduce((sum, x) => sum.add(exponent(x)), a.LaurentPolynomial.of(0));
    default:
      throw new Error('Unexpected formal argument node in the independent oracle');
  }
}

function residue(value: a.LaurentPolynomial, modulus: a.LaurentPolynomial) {
  let result = value;
  while (!result.isZero && result.degree >= modulus.degree) {
    result = result.sub(
      modulus.mul(result.coefficient(result.degree)).shift(result.degree - modulus.degree),
    );
  }
  return result;
}

it('constructs the two ordered nonregular dual rows and exact degree without choosing q or theta', () => {
  const cl = a.trialityInvolutionClasses(G)[1];
  for (const [i, unipotent] of rows.entries()) {
    const f = a.trialitySplitA1CharacterExpression(G, { name: 'theta', unipotent }, cl);
    expect(f.publishedCharacter).toEqual([3, i]);
    expect(f.degree).toEqual(new a.LaurentPolynomial(trialityA1Degree).shift(3 * i));
    expect(f.characterCoordinates).toEqual([{ name: 'theta', degree: 1, modulus: a.q.sub(1) }]);
    expect(f.characterConditions).toEqual([
      { kind: 'not-self-inverse', coordinate: 0, modulus: a.q.sub(1) },
    ]);
    expect(f.conditions).toBe(cl.conditions);
    expect(f.combination.map((c) => c.coefficient)).toEqual([
      new a.Rational(1, 2),
      new a.Rational(i === 0 ? 1 : -1, 2),
    ]);
    expect(f.combination.every((c) => c.torus.parent === G)).toBe(true);
    expect(f.characterWeight).toEqual([1, 1, 2, 1]);
  }
});

it('matches both ordered rows on every source-marked involution class as exact theta polynomials', () => {
  for (const [i, unipotent] of rows.entries()) {
    for (const [j, cl] of a.trialityInvolutionClasses(G).entries()) {
      const f = a.trialitySplitA1CharacterExpression(G, { name: 'theta', unipotent }, cl);
      for (const [k, value] of [1, -1].entries()) {
        const actual = f.terms
          .filter(
            (t) => t.theta.argument[0].kind === 'constant' && t.theta.argument[0].value === value,
          )
          .reduce((sum, t) => add(sum, t.coefficient), new a.RationalLaurentPolynomial(0));
        expect(actual).toEqual(
          new a.RationalLaurentPolynomial(
            new a.LaurentPolynomial(trialityA1InvolutionCoefficients[i][j][k]),
          ),
        );
      }
      expect(
        f.terms.every(
          (t) => t.theta.argument.length === 1 && t.theta.argument[0].kind === 'constant',
        ),
      ).toBe(true);
    }
  }
});

it('retains unequal Green coefficients and inverse character arguments on a variable split A1 mixed family', () => {
  const x = a.symbolicElement('a', { fieldDegree: 1 });
  for (const [mixed, label] of ['11,11,11', '2,2,2'].entries()) {
    const cl = a.trialityJordanClass(G, {
      torus: a.subspets(G, []),
      coordinates: [a.symbolicConstant(1), a.symbolicConstant(1), x, a.symbolicConstant(1)],
      centralizerRoots: [0, 1, 3],
      characteristic: 0,
      label,
    });
    for (const [row, unipotent] of rows.entries()) {
      const f = a.trialitySplitA1CharacterExpression(G, { name: 'theta', unipotent }, cl);
      const oracle = mixed === 0 ? trialityA1SemisimpleCoefficients : trialityA1MixedCoefficients;
      const expectedPowers = [2, -2, 1, -1];
      for (const [i, power] of expectedPowers.entries()) {
        const actual = f.terms
          .filter((t) => exponent(t.theta.argument[0]).equals(power))
          .reduce((sum, t) => add(sum, t.coefficient), new a.RationalLaurentPolynomial(0));
        expect(actual).toEqual(
          new a.RationalLaurentPolynomial(new a.LaurentPolynomial(oracle[row][i])),
        );
      }
      expect(
        f.terms.every((t) => expectedPowers.some((p) => exponent(t.theta.argument[0]).equals(p))),
      ).toBe(true);
      if (mixed === 1)
        expect(
          f
            .specialize({ fieldSize: 5, character: [1], eigenvalues: { a: new a.Rational(1, 4) } })
            .value.equals(row === 0 ? -2 : 0),
        ).toBe(true);
    }
  }
});

it('compares the split and unitary A2 mixed columns in all three pinned field regimes symbolically', () => {
  const w0 = enumerateWeylGroup(G.W).elements.find((w) => w.word.length === G.W.N);
  if (w0 === undefined) throw new Error('Missing longest element');
  for (const unitary of [false, true]) {
    const z = a.symbolicElement('z', { fieldDegree: unitary ? 6 : 3 });
    const point = [
      z,
      a.symbolicFrobenius(z, 2),
      a.symbolicConstant(1),
      elementPower(a.symbolicFrobenius(z), unitary ? -1 : 1),
    ];
    const relation = a.q
      .pow(2)
      .add(a.q.mul(unitary ? -1 : 1))
      .add(1);
    for (const characteristic of [0, 2, 3]) {
      for (const [column, label] of ['111', '21', '3'].entries()) {
        const cl = a.trialityJordanClass(G, {
          torus: a.subspets(G, [], unitary ? w0.word : []),
          coordinates: point,
          centralizerRoots: [2, 10],
          characteristic,
          label,
        });
        for (const [row, unipotent] of rows.entries()) {
          const f = a.trialitySplitA1CharacterExpression(G, { name: 'theta', unipotent }, cl);
          expect(
            f.terms.every((t) => residue(exponent(t.theta.argument[0]), relation).isZero),
          ).toBe(true);
          const value = f.terms.reduce(
            (sum, t) => add(sum, t.coefficient),
            new a.RationalLaurentPolynomial(0),
          );
          const oracle = unitary ? trialityA1UnitaryA2 : trialityA1SplitA2;
          expect(value).toEqual(
            new a.RationalLaurentPolynomial(
              new a.LaurentPolynomial(oracle[column]).mul(unitary && row === 1 ? -1 : 1),
            ),
          );
        }
      }
    }
  }
});

it('separates the character domain from an existing class and a genuine zero ordinary value', () => {
  const cl = a.trialityInvolutionClasses(G)[3];
  const f = a.trialitySplitA1CharacterExpression(G, { name: 'theta', unipotent: 'trivial' }, cl);
  expect(f.terms.length).toBeGreaterThan(0);
  expect(f.specialize({ fieldSize: 5, character: [1], eigenvalues: {} }).value.equals(0)).toBe(
    true,
  );
  for (const k of [0, 2])
    expect(() => f.specialize({ fieldSize: 5, character: [k], eigenvalues: {} })).toThrow(
      /self-inverse/,
    );
  for (const k of [0, 1])
    expect(() => f.specialize({ fieldSize: 3, character: [k], eigenvalues: {} })).toThrow(
      /self-inverse/,
    );
  expect(() =>
    a.trialitySplitA1CharacterExpression(
      G,
      { name: 'theta', unipotent: 'trivial' },
      a.trialityInvolutionClasses(a.rootdatum('3D4sc'))[3],
    ),
  ).toThrow(/owner/);
});

it('preserves original paired lattices and both triality orientations on the ordered mixed rows', () => {
  for (const name of ['3D4', '3D4sc'] as const) {
    const base = a.rootdatum(name);
    for (const F of [base.F, matrixPower(base.F, 2)]) {
      const input = new a.RootDatumCoset(base.W, F);
      for (const unipotent of rows) {
        const f = a.trialitySplitA1CharacterExpression(
          input,
          { name: 'theta', unipotent },
          a.trialityInvolutionClasses(input)[3],
        );
        expect(f.coset).toBe(input);
        expect(f.parameter.centralizer.parent).toBe(input);
        expect(f.combination.every((c) => c.torus.parent === input && c.torus.W.rank === 4)).toBe(
          true,
        );
        expect(f.combination[0].torus.F).toEqual(input.F);
        expect(f.characterWeight).toEqual(name === '3D4' ? [1, 1, 2, 1] : [0, 0, 1, 0]);
        expect(
          f
            .specialize({ fieldSize: 5, character: [1], eigenvalues: {} })
            .value.equals(unipotent === 'trivial' ? 0 : -1),
        ).toBe(true);
      }
    }
  }
});

it('checks the even-field series and distinguishes empty character domains from existing mixed classes', () => {
  const w0 = enumerateWeylGroup(G.W).elements.find((w) => w.word.length === G.W.N);
  if (w0 === undefined) throw new Error('Missing longest element');
  const z = a.symbolicElement('z', { fieldDegree: 6 });
  const cl = a.trialityJordanClass(G, {
    torus: a.subspets(G, [], w0.word),
    coordinates: [
      z,
      a.symbolicFrobenius(z, 2),
      a.symbolicConstant(1),
      elementPower(a.symbolicFrobenius(z), -1),
    ],
    centralizerRoots: [2, 10],
    characteristic: 2,
    label: '21',
  });
  for (const [row, unipotent] of rows.entries()) {
    const f = a.trialitySplitA1CharacterExpression(G, { name: 'theta', unipotent }, cl);
    const options = { fieldSize: 4, character: [1], eigenvalues: { z: new a.Rational(1, 13) } };
    expect(f.specialize(options).value.equals(row === 0 ? 1 : -1)).toBe(true);
    expect(f.specialize({ ...options, character: [-1] }).value).toEqual(
      f.specialize(options).value,
    );
    expect(f.specialize({ ...options, character: [4] }).value).toEqual(f.specialize(options).value);
    expect(() =>
      f.specialize({ fieldSize: 2, character: [1], eigenvalues: { z: new a.Rational(1, 3) } }),
    ).toThrow(/self-inverse/);
  }
  const miss = a.trialityToralCharacterExpression(G, { family: 'phi12', name: 'theta' }, cl);
  expect(
    miss
      .specialize({ fieldSize: 2, character: [1], eigenvalues: { z: new a.Rational(1, 3) } })
      .value.equals(0),
  ).toBe(true);
});
