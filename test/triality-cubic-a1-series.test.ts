import { expect, it } from 'vitest';
import * as a from '../src/index.js';
import { characteristicPolynomial } from '../src/algebra/CharacteristicPolynomial.js';
import { matrixPower } from '../src/algebra/Matrix.js';
import {
  elementPower,
  elementProduct,
} from '../src/unipotent/class-functions/symbolic/SymbolicElementArithmetic.js';
import { trialityA2OddLabels, trialityA2EvenLabels } from './fixtures/TrialityA2SeriesOracle.ts';
import {
  cubicA1Unipotent,
  cubicA1Involution,
  cubicA1OwnClasses,
  cubicA1SplitA2,
  cubicA1RegularPhasePairs,
} from './fixtures/TrialityCubicA1Oracle.ts';
import {
  addCoefficient as add,
  singleParameterPower as power,
  polynomialResidue as residue,
  twoParameterPowers as powers,
} from './fixtures/TrialityOracleArithmetic.ts';

const G = a.rootdatum('3D4');
const rows = ['trivial', 'steinberg'] as const;
const M = a.q.pow(3).sub(1);

function ownClass(label: string, negative: boolean = false) {
  const z = a.symbolicElement('a', { fieldDegree: negative ? 6 : 3 });
  const W = new a.Coxeter(G.W.cartan);
  return a.trialityJordanClass(G, {
    torus: a.subspets(G, [], negative ? W.permtoword(a.longestperm(W)) : []),
    coordinates: [
      z,
      a.symbolicFrobenius(z, 2),
      a.symbolicConstant(1),
      elementPower(a.symbolicFrobenius(z), negative ? -1 : 1),
    ],
    centralizerRoots: [2],
    characteristic: 0,
    label,
  });
}

function coefficient(
  terms: readonly a.TrialitySplitA1CharacterTerm[],
  exponent: a.LaurentPolynomial,
) {
  return terms
    .filter((t) => residue(power(t.theta.argument[0]).sub(exponent), M).isZero)
    .reduce((s, t) => add(s, t.coefficient), new a.RationalLaurentPolynomial(0));
}

it('constructs the two ordered SL2(q) rows with a primitive cubic-center character and exact dual mark', () => {
  const cl = ownClass('2');
  for (const [i, unipotent] of rows.entries()) {
    const f = a.trialityCubicCenterA1CharacterExpression(G, { name: 'theta', unipotent }, cl);
    expect(f.publishedCharacter).toEqual([5, i]);
    expect(f.degree).toEqual(new a.LaurentPolynomial(cubicA1Unipotent[i][0]));
    expect(f.characterWeight).toEqual([1, 0, 0, 0]);
    expect(f.dualLeviRoots).toEqual([11]);
    expect(f.characterCoordinates).toEqual([{ name: 'theta', degree: 3, modulus: M }]);
    expect(f.characterConditions).toEqual([
      { kind: 'not-self-inverse', coordinate: 0, modulus: M },
      { kind: 'not-divisible', coordinate: 0, divisor: a.q.sub(1) },
    ]);
    expect(f.combination.map((c) => c.coefficient)).toEqual([
      new a.Rational(1, 2),
      new a.Rational(i === 0 ? 1 : -1, 2),
    ]);
    expect(f.combination.map((c) => characteristicPolynomial(c.torus.F))).toEqual([
      M.mul(a.q.sub(1)),
      M.mul(a.q.add(1)),
    ]);
    expect(f.combination.every((c) => c.torus.parent === G)).toBe(true);
    expect(f.conditions).toBe(cl.conditions);
  }
});

it('matches exact native unipotent coefficients in both odd regimes and characteristic two, in both lattice forms and orientations', () => {
  for (const name of ['3D4', '3D4sc'] as const) {
    const base = a.rootdatum(name);
    for (const F of [base.F, matrixPower(base.F, 2)]) {
      const input = new a.RootDatumCoset(base.W, F);
      for (const characteristic of [0, 2]) {
        const labels = characteristic === 2 ? trialityA2EvenLabels : trialityA2OddLabels;
        for (const [j, label] of labels.entries())
          for (const [i, unipotent] of rows.entries()) {
            const f = a.trialityCubicCenterA1CharacterExpression(
              input,
              { name: 'theta', unipotent },
              { kind: 'unipotent', label, characteristic },
            );
            expect(f.terms.every((t) => power(t.theta.argument[0]).isZero)).toBe(true);
            expect(
              f.terms.reduce((s, t) => add(s, t.coefficient), new a.RationalLaurentPolynomial(0)),
            ).toEqual(
              new a.RationalLaurentPolynomial(
                new a.LaurentPolynomial(cubicA1Unipotent[i][Math.min(j, 6)]),
              ),
            );
          }
      }
    }
  }
});

it('pins every ordered involution coefficient and its quadratic phase independently of rational-label equality', () => {
  for (const [j, cl] of a.trialityInvolutionClasses(G).entries())
    for (const [i, unipotent] of rows.entries()) {
      const f = a.trialityCubicCenterA1CharacterExpression(G, { name: 'theta', unipotent }, cl);
      for (const [phase, value] of [1, -1].entries()) {
        const actual = f.terms
          .filter(
            (t) => t.theta.argument[0].kind === 'constant' && t.theta.argument[0].value === value,
          )
          .reduce((s, t) => add(s, t.coefficient), new a.RationalLaurentPolynomial(0));
        expect(actual).toEqual(
          new a.RationalLaurentPolynomial(new a.LaurentPolynomial(cubicA1Involution[i][j][phase])),
        );
      }
    }
});

it('retains unequal symbolic Green coefficients at the four distinct theta arguments on the native cubic-center mixed classes', () => {
  for (const [column, label] of ['11', '2'].entries())
    for (const [row, unipotent] of rows.entries()) {
      const f = a.trialityCubicCenterA1CharacterExpression(
        G,
        { name: 'theta', unipotent },
        ownClass(label),
      );
      for (const [phase, exponent] of [a.LaurentPolynomial.of(1), a.q.pow(2).add(a.q)].entries())
        for (const sign of [1, -1])
          expect(coefficient(f.terms, exponent.mul(sign))).toEqual(
            new a.RationalLaurentPolynomial(
              new a.LaurentPolynomial(cubicA1OwnClasses[row][column][phase]),
            ),
          );
      expect(f.terms.length).toBe(row === 1 && column === 1 ? 2 : 4);
    }
});

it('compares ordered split-A2 mixed coefficients and keeps the genuine unitary-A2 miss separate', () => {
  for (const negative of [false, true]) {
    const z = a.symbolicElement('a', { fieldDegree: negative ? 6 : 3 });
    const W = new a.Coxeter(G.W.cartan);
    for (const [column, label] of ['111', '21', '3'].entries()) {
      const cl = a.trialityJordanClass(G, {
        torus: a.subspets(G, [], negative ? W.permtoword(a.longestperm(W)) : []),
        coordinates: [
          z,
          a.symbolicFrobenius(z, 2),
          a.symbolicConstant(1),
          elementPower(a.symbolicFrobenius(z), negative ? -1 : 1),
        ],
        centralizerRoots: [2, 10],
        characteristic: 0,
        label,
      });
      for (const [row, unipotent] of rows.entries()) {
        const f = a.trialityCubicCenterA1CharacterExpression(G, { name: 'theta', unipotent }, cl);
        if (negative) expect(f.terms).toEqual([]);
        else {
          const relation = a.q.pow(2).add(a.q).add(1);
          for (const sign of [1, -1]) {
            const actual = f.terms
              .filter((t) => residue(power(t.theta.argument[0]).sub(sign), relation).isZero)
              .reduce((s, t) => add(s, t.coefficient), new a.RationalLaurentPolynomial(0));
            expect(actual).toEqual(
              new a.RationalLaurentPolynomial(new a.LaurentPolynomial(cubicA1SplitA2[row][column])),
            );
          }
        }
      }
    }
  }
});

it('distinguishes an absent character, an impossible class, a valid torus miss and an unsupported class input', () => {
  const cl = ownClass('2', true);
  const f = a.trialityCubicCenterA1CharacterExpression(
    G,
    { name: 'theta', unipotent: 'trivial' },
    cl,
  );
  expect(f.terms).toEqual([]);
  expect(
    f
      .specialize({ fieldSize: 3, character: [1], eigenvalues: { a: new a.Rational(1, 28) } })
      .value.equals(0),
  ).toBe(true);
  for (const k of [0, 2, 13])
    expect(() =>
      f.specialize({ fieldSize: 3, character: [k], eigenvalues: { a: new a.Rational(1, 28) } }),
    ).toThrow(/character|self-inverse|divisible/);
  expect(() => f.specialize({ fieldSize: 3, character: [1], eigenvalues: { a: 0 } })).toThrow(
    /regularity/,
  );
  const empty = a.trialityCubicCenterA1CharacterExpression(
    G,
    { name: 'theta', unipotent: 'trivial' },
    { kind: 'unipotent', label: '62(11)', characteristic: 2 },
  );
  expect(() => empty.specialize({ fieldSize: 2, character: [1], eigenvalues: {} })).toThrow(
    /divisible/,
  );
  const invalid = () => {
    const value: unknown = Reflect.construct(a.TrialityCubicCenterA1CharacterExpression, [
      G,
      { name: 'theta', unipotent: 'trivial' },
      { kind: 'unsupported' },
    ]);
    return value;
  };
  expect(invalid).toThrow(/stratum/);
});

it('specializes exactly and periodically after the symbolic coefficient and origin checks', () => {
  for (const [row, unipotent] of rows.entries()) {
    const f = a.trialityCubicCenterA1CharacterExpression(
      G,
      { name: 'theta', unipotent },
      ownClass('2'),
    );
    const z = a.CyclotomicNumber.rootOfUnity(26);
    const expected = z.add(z.pow(-1)).add(row === 0 ? z.pow(12).add(z.pow(-12)) : 0);
    for (const k of [1, 27, -1])
      expect(
        f
          .specialize({ fieldSize: 3, character: [k], eigenvalues: { a: new a.Rational(1, 26) } })
          .value.equals(expected),
      ).toBe(true);
  }
});

it('pins the six regular [6,0] character arguments with the norm-calibrated base-field generator', () => {
  const x = a.symbolicElement('a', { fieldDegree: 3 });
  const b = a.symbolicElement('b', { fieldDegree: 1 });
  const norm = elementProduct([x, a.symbolicFrobenius(x), a.symbolicFrobenius(x, 2)]);
  const parameter: a.TrialityRegularSemisimpleClassParameter = {
    kind: 'regular-semisimple',
    torus: a.subspets(G, []),
    coordinates: [
      x,
      a.symbolicFrobenius(x, 2),
      elementProduct([b, elementPower(norm, -1)]),
      a.symbolicFrobenius(x),
    ],
  };
  for (const unipotent of rows) {
    const f = a.trialityCubicCenterA1CharacterExpression(
      G,
      { name: 'theta', unipotent },
      parameter,
    );
    expect(f.terms).toHaveLength(6);
    for (const pair of cubicA1RegularPhasePairs)
      for (const sign of [1, -1]) {
        const expected = pair.map((c) => new a.LaurentPolynomial(c).mul(sign));
        const terms = f.terms.filter((term) => {
          const actual = powers(term.theta.argument[0]);
          return (
            residue(actual[0].sub(expected[0]), M).isZero &&
            residue(actual[1].sub(expected[1]), a.q.sub(1)).isZero
          );
        });
        expect(terms).toHaveLength(1);
        expect(terms[0].coefficient.equals(1)).toBe(true);
      }
  }
});

it('reuses the certified native A1-cubed comparison for all four source class symbols', () => {
  const input = a.rootdatum('3D4sc');
  const W = new a.Coxeter(input.W.cartan);
  for (const negative of [false, true])
    for (const [column, label] of ['11,11,11', '2,2,2'].entries()) {
      const x = a.symbolicElement(
        'a',
        negative ? { fieldDegree: 2, norm: a.symbolicConstant(1) } : { fieldDegree: 1 },
      );
      const cl = a.trialityJordanClass(input, {
        torus: a.subspets(input, [], negative ? W.permtoword(a.longestperm(W)) : []),
        coordinates: [x, x, elementPower(x, 2), x],
        centralizerRoots: [0, 1, 3],
        characteristic: 0,
        label,
      });
      expect(cl.greenTransport?.source).toBe(cl.centralizer);
      for (const [row, unipotent] of rows.entries()) {
        const f = a.trialityCubicCenterA1CharacterExpression(
          input,
          { name: 'theta', unipotent },
          cl,
        );
        const value = column === 0 ? a.q.pow(3).add(1) : a.LaurentPolynomial.of(1);
        if (negative) {
          expect(f.terms).toHaveLength(1);
          expect(power(f.terms[0].theta.argument[0]).isZero).toBe(true);
          expect(f.terms[0].coefficient).toEqual(
            new a.RationalLaurentPolynomial(value.mul(row === 0 ? 1 : -1)),
          );
        } else {
          expect(f.terms).toHaveLength(3);
          for (const exponent of [0, 1, -1])
            expect(coefficient(f.terms, a.LaurentPolynomial.of(exponent))).toEqual(
              new a.RationalLaurentPolynomial(value),
            );
        }
      }
    }
});

it('certifies the native regular Phi12 miss before applying the independent character domain', () => {
  const z = a.symbolicElement('z', { fieldDegree: 12 });
  const toral = a.trialityToralCharacterExpression(
    G,
    { family: 'phi12', name: 'theta' },
    { kind: 'phi12', element: z },
  );
  for (const unipotent of rows) {
    const f = a.trialityCubicCenterA1CharacterExpression(
      G,
      { name: 'theta', unipotent },
      { kind: 'regular-semisimple', torus: toral.torus, coordinates: toral.torusPoint(z) },
    );
    expect(f.terms).toEqual([]);
    expect(
      f
        .specialize({ fieldSize: 3, character: [1], eigenvalues: { z: new a.Rational(1, 73) } })
        .value.equals(0),
    ).toBe(true);
    expect(() =>
      f.specialize({ fieldSize: 3, character: [2], eigenvalues: { z: new a.Rational(1, 73) } }),
    ).toThrow(/divisible/);
  }
});
