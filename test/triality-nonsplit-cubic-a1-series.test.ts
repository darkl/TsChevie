import { expect, it } from 'vitest';
import * as a from '../src/index.js';
import { characteristicPolynomial } from '../src/algebra/CharacteristicPolynomial.js';
import { identity, matrixPower } from '../src/algebra/Matrix.js';
import {
  elementPower,
  elementProduct,
} from '../src/unipotent/class-functions/symbolic/SymbolicElementArithmetic.js';
import { trialityA2OddLabels, trialityA2EvenLabels } from './fixtures/TrialityA2SeriesOracle.ts';
import {
  nonsplitCubicA1Unipotent,
  nonsplitCubicA1Involution,
  nonsplitCubicA1OwnClasses,
  nonsplitCubicA1UnitaryA2,
  nonsplitCubicA1RegularPhasePairs,
} from './fixtures/TrialityNonsplitCubicA1Oracle.ts';
import {
  addCoefficient as add,
  singleParameterPower as power,
  twoParameterPowers as powers,
  polynomialResidue as residue,
} from './fixtures/TrialityOracleArithmetic.ts';

const G = a.rootdatum('3D4');
const rows = ['trivial', 'steinberg'] as const;
const M = a.q.pow(3).add(1);

function ownClass(label: string, negative: boolean = true, characteristic: number = 0) {
  const z = a.symbolicElement(
    'a',
    negative
      ? { fieldDegree: 6, norm: a.symbolicConstant(1), normToDegree: 3 }
      : { fieldDegree: 3 },
  );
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
    characteristic,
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

it('pins the two ordered rows, full negative Frobenius, dual mark and nonsplit normalization without choosing q', () => {
  const cl = ownClass('2');
  for (const [row, unipotent] of rows.entries()) {
    const f = a.trialityNonsplitCubicCenterA1CharacterExpression(
      G,
      { name: 'theta', unipotent },
      cl,
    );
    expect(f.publishedCharacter).toEqual([10, row]);
    expect(f.degree).toEqual(new a.LaurentPolynomial(nonsplitCubicA1Unipotent[row][0]));
    expect(f.characterWeight).toEqual([1, 0, 0, 0]);
    expect(f.dualLeviRoots).toEqual([11]);
    expect(f.characterCoordinates).toEqual([{ name: 'theta', degree: 6, modulus: M }]);
    expect(f.characterConditions).toEqual([
      { kind: 'not-self-inverse', coordinate: 0, modulus: M },
      { kind: 'not-divisible', coordinate: 0, divisor: a.q.add(1) },
    ]);
    expect(f.combination.map((c) => c.coefficient)).toEqual([
      new a.Rational(row === 0 ? -1 : 1, 2),
      new a.Rational(-1, 2),
    ]);
    expect(f.combination.map((c) => characteristicPolynomial(c.torus.F))).toEqual([
      M.mul(a.q.add(1)),
      M.mul(a.q.sub(1)),
    ]);
    expect(f.combination[0].torus.F).toEqual(G.F.map((r) => r.map((x) => 0 - x)));
    expect(matrixPower(f.combination[0].torus.F, 3)).toEqual(
      identity(4).map((r) => r.map((x) => 0 - x)),
    );
    expect(f.combination.every((c) => c.torus.parent === G)).toBe(true);
    expect(f.conditions).toBe(cl.conditions);
  }
});

it('compares all native unipotent coefficients across both characteristics, native lattices and triality orientations', () => {
  for (const name of ['3D4', '3D4sc'] as const) {
    const base = a.rootdatum(name);
    for (const F of [base.F, matrixPower(base.F, 2)]) {
      const input = new a.RootDatumCoset(base.W, F);
      for (const characteristic of [0, 2]) {
        const labels = characteristic === 2 ? trialityA2EvenLabels : trialityA2OddLabels;
        for (const [column, label] of labels.entries())
          for (const [row, unipotent] of rows.entries()) {
            const f = a.trialityNonsplitCubicCenterA1CharacterExpression(
              input,
              { name: 'theta', unipotent },
              { kind: 'unipotent', label, characteristic },
            );
            expect(f.parameter.label).toBe(label);
            expect(f.terms.every((t) => power(t.theta.argument[0]).isZero)).toBe(true);
            expect(
              f.terms.reduce((s, t) => add(s, t.coefficient), new a.RationalLaurentPolynomial(0)),
            ).toEqual(
              new a.RationalLaurentPolynomial(
                new a.LaurentPolynomial(nonsplitCubicA1Unipotent[row][Math.min(column, 6)]),
              ),
            );
          }
      }
    }
  }
});

it('matches every ordered odd-q involution column and its independent quadratic phase', () => {
  for (const [column, cl] of a.trialityInvolutionClasses(G).entries())
    for (const [row, unipotent] of rows.entries()) {
      const f = a.trialityNonsplitCubicCenterA1CharacterExpression(
        G,
        { name: 'theta', unipotent },
        cl,
      );
      for (const [phase, value] of [1, -1].entries()) {
        const actual = f.terms
          .filter(
            (t) => t.theta.argument[0].kind === 'constant' && t.theta.argument[0].value === value,
          )
          .reduce((s, t) => add(s, t.coefficient), new a.RationalLaurentPolynomial(0));
        expect(actual).toEqual(
          new a.RationalLaurentPolynomial(
            new a.LaurentPolynomial(nonsplitCubicA1Involution[row][column][phase]),
          ),
        );
      }
    }
});

it('retains exact unequal coefficients and inverse-Frobenius marking on the [10,0/1] class family', () => {
  for (const characteristic of [0, 2])
    for (const [column, label] of ['11', '2'].entries())
      for (const [row, unipotent] of rows.entries()) {
        const f = a.trialityNonsplitCubicCenterA1CharacterExpression(
          G,
          { name: 'theta', unipotent },
          ownClass(label, true, characteristic),
        );
        for (const [phase, exponent] of [a.LaurentPolynomial.of(1), a.q.pow(2).sub(a.q)].entries())
          for (const sign of [1, -1])
            expect(coefficient(f.terms, exponent.mul(sign))).toEqual(
              new a.RationalLaurentPolynomial(
                new a.LaurentPolynomial(nonsplitCubicA1OwnClasses[row][column][phase]),
              ),
            );
        expect(f.terms.length).toBe(row === 1 && column === 1 ? 2 : 4);
      }
});

it('pins the unitary-A2 Green coefficients and separates its Green zero from the split-A2 torus miss', () => {
  for (const negative of [false, true]) {
    const z = a.symbolicElement(
      'a',
      negative
        ? { fieldDegree: 6, norm: a.symbolicConstant(1), normToDegree: 3 }
        : { fieldDegree: 3 },
    );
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
        const f = a.trialityNonsplitCubicCenterA1CharacterExpression(
          G,
          { name: 'theta', unipotent },
          cl,
        );
        if (!negative) {
          expect(f.terms).toEqual([]);
          expect(f.contributions).toEqual([]);
        } else {
          expect(f.contributions.length).toBeGreaterThan(0);
          const relation = a.q.pow(2).sub(a.q).add(1);
          for (const sign of [1, -1]) {
            const actual = f.terms
              .filter((t) => residue(power(t.theta.argument[0]).sub(sign), relation).isZero)
              .reduce((s, t) => add(s, t.coefficient), new a.RationalLaurentPolynomial(0));
            expect(actual).toEqual(
              new a.RationalLaurentPolynomial(
                new a.LaurentPolynomial(nonsplitCubicA1UnitaryA2[row][column]),
              ),
            );
          }
        }
      }
    }
  }
});

it('pins all six regular [15,0] arguments with separate degree-six and norm-one scalar generators', () => {
  const x = a.symbolicElement('a', {
    fieldDegree: 6,
    norm: a.symbolicConstant(1),
    normToDegree: 3,
  });
  const b = a.symbolicElement('b', { fieldDegree: 2, norm: a.symbolicConstant(1) });
  const norm = elementProduct([
    x,
    a.symbolicFrobenius(x, 2),
    elementPower(a.symbolicFrobenius(x), -1),
  ]);
  const W = new a.Coxeter(G.W.cartan);
  const parameter: a.TrialityRegularSemisimpleClassParameter = {
    kind: 'regular-semisimple',
    torus: a.subspets(G, [], W.permtoword(a.longestperm(W))),
    coordinates: [
      x,
      a.symbolicFrobenius(x, 2),
      elementProduct([b, elementPower(norm, -1)]),
      elementPower(a.symbolicFrobenius(x), -1),
    ],
  };
  for (const [row, unipotent] of rows.entries()) {
    const f = a.trialityNonsplitCubicCenterA1CharacterExpression(
      G,
      { name: 'theta', unipotent },
      parameter,
    );
    expect(f.terms).toHaveLength(6);
    for (const pair of nonsplitCubicA1RegularPhasePairs)
      for (const sign of [1, -1]) {
        const expected = pair.map((c) => new a.LaurentPolynomial(c).mul(sign));
        const terms = f.terms.filter((t) => {
          const actual = powers(t.theta.argument[0]);
          return (
            residue(actual[0].sub(expected[0]), M).isZero &&
            residue(actual[1].sub(expected[1]), a.q.add(1)).isZero
          );
        });
        expect(terms).toHaveLength(1);
        expect(terms[0].coefficient.equals(row === 0 ? -1 : 1)).toBe(true);
      }
  }
});

it('reuses the native cyclic A1-cubed isogeny while preserving all four published class columns', () => {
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
        const f = a.trialityNonsplitCubicCenterA1CharacterExpression(
          input,
          { name: 'theta', unipotent },
          cl,
        );
        const value = column === 0 ? a.q.pow(3).sub(1) : a.LaurentPolynomial.of(-1);
        if (negative) {
          expect(f.terms).toHaveLength(3);
          for (const exponent of [0, 1, -1])
            expect(coefficient(f.terms, a.LaurentPolynomial.of(exponent))).toEqual(
              new a.RationalLaurentPolynomial(value.mul(row === 0 ? 1 : -1)),
            );
        } else {
          expect(f.terms).toHaveLength(1);
          expect(power(f.terms[0].theta.argument[0]).isZero).toBe(true);
          expect(f.terms[0].coefficient).toEqual(new a.RationalLaurentPolynomial(value));
        }
      }
    }
});

it('distinguishes unavailable character residues, impossible classes, valid zero values and unsupported inputs', () => {
  const cl = ownClass('2', false);
  const f = a.trialityNonsplitCubicCenterA1CharacterExpression(
    G,
    { name: 'theta', unipotent: 'trivial' },
    cl,
  );
  expect(f.terms).toEqual([]);
  expect(f.contributions).toEqual([]);
  expect(
    f
      .specialize({ fieldSize: 3, character: [1], eigenvalues: { a: new a.Rational(1, 26) } })
      .value.equals(0),
  ).toBe(true);
  for (const k of [0, 4, 14])
    expect(() =>
      f.specialize({ fieldSize: 3, character: [k], eigenvalues: { a: new a.Rational(1, 26) } }),
    ).toThrow(/self-inverse|divisible/);
  expect(() => f.specialize({ fieldSize: 3, character: [1], eigenvalues: { a: 0 } })).toThrow(
    /regularity/,
  );
  const invalid = () => {
    const value: unknown = Reflect.construct(a.TrialityNonsplitCubicCenterA1CharacterExpression, [
      G,
      { name: 'theta', unipotent: 'trivial' },
      { kind: 'unsupported' },
    ]);
    return value;
  };
  expect(invalid).toThrow(/stratum/);
  expect(() =>
    a.trialityNonsplitCubicCenterA1CharacterExpression(
      G,
      { name: 'theta', unipotent: 'trivial' },
      { kind: 'unipotent', characteristic: 0, label: 'unknown' },
    ),
  ).toThrow(/label/);
});

it('proves the regular Phi12 zero at q=2 where the new ordinary family exists', () => {
  const z = a.symbolicElement('z', { fieldDegree: 12 });
  const toral = a.trialityToralCharacterExpression(
    G,
    { family: 'phi12', name: 'theta' },
    { kind: 'phi12', element: z },
  );
  for (const unipotent of rows) {
    const f = a.trialityNonsplitCubicCenterA1CharacterExpression(
      G,
      { name: 'theta', unipotent },
      { kind: 'regular-semisimple', torus: toral.torus, coordinates: toral.torusPoint(z) },
    );
    expect(f.terms).toEqual([]);
    expect(
      f
        .specialize({ fieldSize: 2, character: [1], eigenvalues: { z: new a.Rational(1, 13) } })
        .value.equals(0),
    ).toBe(true);
    expect(() =>
      f.specialize({ fieldSize: 2, character: [3], eigenvalues: { z: new a.Rational(1, 13) } }),
    ).toThrow(/divisible/);
  }
});

it('specializes exactly at q=2, respects inversion and period, and does not identify a Frobenius-shifted row', () => {
  for (const [row, unipotent] of rows.entries()) {
    const f = a.trialityNonsplitCubicCenterA1CharacterExpression(
      G,
      { name: 'theta', unipotent },
      ownClass('2', true, 2),
    );
    const z = a.CyclotomicNumber.rootOfUnity(9);
    const expected =
      row === 0 ? z.add(z.pow(-1)).add(z.pow(2)).add(z.pow(-2)).neg() : z.add(z.pow(-1));
    for (const k of [1, 10, -1])
      expect(
        f
          .specialize({ fieldSize: 2, character: [k], eigenvalues: { a: new a.Rational(1, 9) } })
          .value.equals(expected),
      ).toBe(true);
    const shifted =
      row === 0
        ? z.pow(2).add(z.pow(-2)).add(z.pow(4)).add(z.pow(-4)).neg()
        : z.pow(2).add(z.pow(-2));
    const value = f.specialize({
      fieldSize: 2,
      character: [2],
      eigenvalues: { a: new a.Rational(1, 9) },
    }).value;
    expect(value.equals(shifted)).toBe(true);
    expect(value.equals(expected)).toBe(false);
  }
});
