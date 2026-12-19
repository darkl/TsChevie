import { expect, it } from 'vitest';
import * as a from '../src/index.js';
import {
  fractions,
  integerInverse,
  inverse,
  matrixPower,
  multiply,
  transpose,
} from '../src/algebra/Matrix.js';
import { elementPower } from '../src/unipotent/class-functions/symbolic/SymbolicElementArithmetic.js';
import { safeNumber } from '../src/algebra/Rational.js';
import {
  addCoefficient as add,
  singleParameterPower as exponent,
} from './fixtures/TrialityOracleArithmetic.ts';
import {
  trialityA1SemisimpleCoefficients,
  trialityA1MixedCoefficients,
} from './fixtures/TrialityA1SeriesOracle.ts';
import { nonsplitA1Semisimple, nonsplitA1Mixed } from './fixtures/TrialityNonsplitA1Oracle.ts';
import { trialityA2Partitions } from './fixtures/TrialityA2SeriesOracle.ts';
import { trialityS2SplitA1Coefficients } from './fixtures/TrialityS2SeriesOracle.ts';
import {
  trialityA1ClassA2,
  trialityA1UnipotentRows,
  trialityS2NonsplitA1Coefficients,
} from './fixtures/TrialityA1ClassOracle.ts';

const G = a.rootdatum('3D4sc');
const labels = ['11,11,11', '2,2,2'] as const;
const characters = ['trivial', 'steinberg'] as const;
const involutionRows = [
  { overQ: 'trivial', overQ3: 'trivial' },
  { overQ: 'steinberg', overQ3: 'trivial' },
  { overQ: 'trivial', overQ3: 'steinberg' },
  { overQ: 'steinberg', overQ3: 'steinberg' },
] as const;

function marked(
  input: a.RootDatumCoset,
  nonsplit: boolean,
  column: number,
  characteristic: number = 0,
): a.TrialityJordanClass {
  const W = new a.Coxeter(input.W.cartan);
  const torus = a.subspets(input, [], nonsplit ? W.permtoword(a.longestperm(W)) : []);
  const center = input.W.cartan.findIndex((r) => r.filter((x) => x < 0).length === 3);
  const roots = [0, 1, 2, 3].filter((i) => i !== center);
  const value = a.symbolicElement(
    'a',
    nonsplit ? { fieldDegree: 2, norm: a.symbolicConstant(1) } : { fieldDegree: 1 },
  );
  // Native SC mark (a,a,a^2,a) maps to adjoint (1,1,a,1), in the default frames.
  // Solve the same character inclusion in every supplied integral basis.
  const coordinates = inverse(fractions(input.W.simpleroots)).map((r) =>
    elementPower(value, safeNumber(r[center].toBigInt())),
  );
  return a.trialityJordanClass(input, {
    torus,
    coordinates,
    centralizerRoots: roots,
    characteristic,
    label: labels[column],
  });
}

it.each([
  ['3D4.0', 2, 4],
  ['3D4.11', 5, 5],
  ['3D4.13', 7, 7],
] as const)(
  'matches %s rows [1,0..7] on [3,0..1] and [7,0..1] in the supplied frame',
  (_, characteristic, fieldSize) => {
    for (const input of [G, new a.RootDatumCoset(G.W, matrixPower(G.F, 2)), a.rootdatum('3D4')]) {
      const native = a.unipotentCharacters(input).characters;
      for (const nonsplit of [false, true]) {
        for (const [column, label] of labels.entries()) {
          const cl = marked(input, nonsplit, column, characteristic);
          expect(cl.unipotentClass.label).toBe(label);
          for (const [row, { name, coefficients }] of trialityA1UnipotentRows.entries()) {
            const f = a.trialityJordanUnipotentValue(input, name, cl);
            expect(f.publishedCharacter).toEqual([1, row]);
            expect(f.publishedClass).toEqual([nonsplit ? 7 : 3, column]);
            expect(f.characterIndex).toBe(native.findIndex((chi) => chi.name === name));
            expect(f.character.name).toBe(name);
            expect(f.parameter).toBe(cl);
            expect(f.conditions).toBe(cl.conditions);
            const polynomial = new a.LaurentPolynomial(coefficients[(nonsplit ? 2 : 0) + column]);
            expect(f.value).toEqual(new a.RationalLaurentPolynomial(polynomial));
            expect(f.uniformValue).toEqual(f.value);
            expect(f.nonuniformAlmostCharacter.isZero).toBe(true);
            expect(f.nonuniformValue.isZero).toBe(true);
            const eigenvalues = { a: new a.Rational(1, fieldSize + (nonsplit ? 1 : -1)) };
            expect(f.specialize({ fieldSize, eigenvalues })).toBe(
              polynomial.evaluate(fieldSize).toBigInt(),
            );
          }
        }
      }
    }
  },
);

it('validates the field, actual center mark and row even for a zero on a mixed class', () => {
  const cl = marked(G, false, 1);
  const index = a.unipotentCharacters(G).characters.findIndex((chi) => chi.name === '^3D4[1]');
  const zero = a.trialityJordanUnipotentValue(G, index, cl);
  expect(zero.value.isZero).toBe(true);
  expect(zero.specialize({ fieldSize: 5, eigenvalues: { a: new a.Rational(1, 4) } })).toBe(0n);
  expect(() => zero.specialize({ fieldSize: 5, eigenvalues: {} })).toThrow(RangeError);
  expect(() => zero.specialize({ fieldSize: 3, eigenvalues: { a: new a.Rational(1, 2) } })).toThrow(
    RangeError,
  );
  const norm = a.trialityJordanUnipotentValue(G, 'phi2,2', marked(G, true, 1));
  expect(norm.value.isZero).toBe(true);
  expect(() =>
    norm.specialize({ fieldSize: 5, eigenvalues: { a: new a.Rational(1, 24) } }),
  ).toThrow(RangeError);
  expect(() => a.trialityJordanUnipotentValue(a.rootdatum('3D4'), index, cl)).toThrow(/owned/);
  expect(() => a.trialityJordanUnipotentValue(G, 'unknown', cl)).toThrow(/character/);
});

it('retains the native A1^3 lattice and full Frobenius with an explicit paired central-isogeny certificate', () => {
  for (const F of [G.F, matrixPower(G.F, 2)]) {
    const input = new a.RootDatumCoset(G.W, F);
    for (const nonsplit of [false, true])
      for (const characteristic of [0, 2, 3])
        for (const [column, label] of labels.entries()) {
          const cl = marked(input, nonsplit, column, characteristic);
          const transport = cl.greenTransport;
          expect(cl.coset).toBe(input);
          expect(cl.centralizer.parent).toBe(input);
          expect(cl.centralizer.W.rootLattice.quotient.torsion).toEqual([2n, 2n]);
          expect(cl.centralizer.W.rank).toBe(4);
          expect(transport).toBeDefined();
          if (transport === undefined) throw new Error('Missing certified comparison transport');
          expect(transport.source).toBe(cl.centralizer);
          expect(transport.kernelOrder).toBe(4n);
          expect(transport.characterInclusion).toEqual(input.W.simpleroots);
          expect(transport.cocharacterMap).toEqual(transpose(transport.characterInclusion));
          expect(multiply(transport.target.F, transport.characterInclusion)).toEqual(
            multiply(transport.characterInclusion, cl.centralizer.F),
          );
          expect(multiply(transport.target.W.roots, transport.characterInclusion)).toEqual(
            cl.centralizer.W.roots,
          );
          expect(multiply(cl.centralizer.W.coroots, transport.cocharacterMap)).toEqual(
            transport.target.W.coroots,
          );
          expect(transport.simpleRootMap).toEqual([0, 1, 2]);
          expect(cl.unipotentClasses.coset).toBe(transport.target);
          expect(cl.unipotentClasses.rationalClassNames).toEqual(labels);
          expect(cl.unipotentClass).toEqual({
            label,
            geometricIndex: column * 7,
            componentIndex: 0,
          });
        }
  }
});

it('matches both ordered A1 series on the native split and nonsplit semisimple/mixed class symbols', () => {
  for (const F of [G.F, matrixPower(G.F, 2)]) {
    const input = new a.RootDatumCoset(G.W, F);
    for (const nonsplit of [false, true])
      for (const characteristic of [0, 2, 3])
        for (const column of [0, 1])
          for (const [row, unipotent] of characters.entries()) {
            const cl = marked(input, nonsplit, column, characteristic);
            const f = nonsplit
              ? a.trialityNonsplitA1CharacterExpression(input, { name: 'theta', unipotent }, cl)
              : a.trialitySplitA1CharacterExpression(input, { name: 'theta', unipotent }, cl);
            const oracle = nonsplit
              ? column === 0
                ? nonsplitA1Semisimple
                : nonsplitA1Mixed
              : column === 0
                ? trialityA1SemisimpleCoefficients
                : trialityA1MixedCoefficients;
            expect(f.publishedCharacter).toEqual([nonsplit ? 7 : 3, row]);
            expect(f.characterWeight).toEqual([0, 0, 1, 0]);
            expect(f.dualLeviRoots).toEqual([0, 1, 3]);
            expect(f.parameter).toBe(cl);
            for (const [i, power] of [2, -2, 1, -1].entries()) {
              const actual = f.terms
                .filter((t) => exponent(t.theta.argument[0]).equals(power))
                .reduce((s, t) => add(s, t.coefficient), new a.RationalLaurentPolynomial(0));
              expect(actual).toEqual(
                new a.RationalLaurentPolynomial(new a.LaurentPolynomial(oracle[row][i])),
              );
            }
          }
  }
});

it('compares all six ordered A2 rows with exact coefficients on all four published class columns', () => {
  for (const characteristic of [0, 2, 3])
    for (const nonsplit of [false, true])
      for (const column of [0, 1]) {
        const cl = marked(G, nonsplit, column, characteristic);
        for (const expected of trialityA1ClassA2) {
          const character = { name: 'theta', unipotent: trialityA2Partitions[expected.row[1]] };
          const f =
            expected.row[0] === 4
              ? a.trialitySplitA2CharacterExpression(G, character, cl)
              : a.trialityUnitaryA2CharacterExpression(G, character, cl);
          expect(f.publishedCharacter).toEqual(expected.row);
          expect(f.dualCentralizerRoots).toEqual([2, 10, 11]);
          expect(f.terms.every((t) => exponent(t.theta.argument[0]).isZero)).toBe(true);
          expect(
            f.terms.reduce((s, t) => add(s, t.coefficient), new a.RationalLaurentPolynomial(0)),
          ).toEqual(
            new a.RationalLaurentPolynomial(
              new a.LaurentPolynomial(expected.coefficients[2 * Number(nonsplit) + column]),
            ),
          );
        }
      }
});

it('pins the prescribed quadratic pairing and both return-field Steinberg labels in the involution series', () => {
  for (const nonsplit of [false, true])
    for (const column of [0, 1]) {
      const cl = marked(G, nonsplit, column);
      const oracle = nonsplit ? trialityS2NonsplitA1Coefficients : trialityS2SplitA1Coefficients;
      for (const [row, character] of involutionRows.entries()) {
        const f = a.trialityInvolutionCharacterExpression(G, character, cl);
        expect(f.publishedCharacter).toEqual([2, row]);
        const coefficients = [
          new a.RationalLaurentPolynomial(0),
          new a.RationalLaurentPolynomial(0),
        ];
        for (const term of f.terms) {
          const power = term.theta.argument.reduce(
            (s, arg, i) => s.add(exponent(arg).mul(term.twiceCharacterWeight[i])),
            a.LaurentPolynomial.of(0),
          );
          const parity =
            power
              .divExact(a.q.add(nonsplit ? 1 : -1))
              .evaluate(1)
              .toBigInt() % 2n;
          const phase = Number((parity + 2n) % 2n);
          coefficients[phase] = add(coefficients[phase], term.coefficient);
        }
        expect(coefficients).toEqual(
          oracle[row][column].map(
            (v) => new a.RationalLaurentPolynomial(new a.LaurentPolynomial(v)),
          ),
        );
      }
    }
});

it('separates the Phi12 miss, unavailable strata and unknown or nonstable native labels', () => {
  for (const nonsplit of [false, true])
    for (const column of [0, 1]) {
      const cl = marked(G, nonsplit, column, 2);
      const f = a.trialityToralCharacterExpression(G, { family: 'phi12', name: 'theta' }, cl);
      expect(f.terms).toEqual([]);
      expect(
        f
          .specialize({
            fieldSize: 4,
            character: [1],
            eigenvalues: { a: new a.Rational(1, nonsplit ? 5 : 3) },
          })
          .value.equals(0),
      ).toBe(true);
      expect(() => f.specialize({ fieldSize: 4, character: [1], eigenvalues: { a: 0 } })).toThrow(
        /regularity/,
      );
      expect(() =>
        a.trialityJordanClass(G, {
          torus: cl.torus,
          coordinates: cl.coordinates,
          centralizerRoots: [0, 1, 3],
          characteristic: 2,
          label: '2,11,11',
        }),
      ).toThrow(/unipotent label/);
    }
  const cl = marked(G, true, 1, 2);
  expect(() => a.trialityInvolutionCharacterExpression(G, involutionRows[0], cl)).toThrow(
    /odd characteristic/,
  );
  expect(() =>
    a.trialityJordanClass(G, {
      torus: cl.torus,
      coordinates: cl.coordinates,
      centralizerRoots: [0, 1, 2, 3],
      characteristic: 2,
      label: '71',
    }),
  ).toThrow(/proper|centralizer/);
});

it('specializes the marked mixed values exactly across the even and both odd reference regimes', () => {
  for (const nonsplit of [false, true])
    for (const fieldSize of [4, 5, 7]) {
      const cl = marked(G, nonsplit, 1, fieldSize === 4 ? 2 : 0);
      const modulus = fieldSize + (nonsplit ? 1 : -1);
      const root = a.CyclotomicNumber.rootOfUnity(modulus);
      for (const [row, unipotent] of characters.entries()) {
        const f = nonsplit
          ? a.trialityNonsplitA1CharacterExpression(G, { name: 'theta', unipotent }, cl)
          : a.trialitySplitA1CharacterExpression(G, { name: 'theta', unipotent }, cl);
        const oracle = (nonsplit ? nonsplitA1Mixed : trialityA1MixedCoefficients)[row];
        const expected = [2, -2, 1, -1].reduce(
          (s, p, i) =>
            s.add(root.pow(p).mul(new a.LaurentPolynomial(oracle[i]).evaluate(fieldSize))),
          a.CyclotomicNumber.of(0),
        );
        expect(
          f
            .specialize({
              fieldSize,
              character: [1],
              eigenvalues: { a: new a.Rational(1, modulus) },
            })
            .value.equals(expected),
        ).toBe(true);
      }
    }
});

it('transports the same source mark in a changed integral character/cocharacter basis', () => {
  const B = [
    [1, 1, 0, 0],
    [0, 1, 0, 0],
    [0, 0, 1, 0],
    [0, 0, 0, 1],
  ];
  const Bi = integerInverse(B);
  const W = new a.RootDatum(
    multiply(G.W.simpleroots, B),
    multiply(G.W.simplecoroots, transpose(Bi)),
  );
  const input = new a.RootDatumCoset(W, multiply(multiply(Bi, G.F), B));
  const cl = marked(input, true, 1, 2);
  const f = a.trialityNonsplitA1CharacterExpression(
    input,
    { name: 'theta', unipotent: 'trivial' },
    cl,
  );
  expect(cl.centralizer.W.simpleroots).toEqual([0, 1, 3].map((i) => W.simpleroots[i]));
  expect(cl.greenTransport?.characterInclusion).toEqual(W.simpleroots);
  expect(f.terms).toHaveLength(4);
  expect(f.terms.every((t) => t.coefficient.equals(-1))).toBe(true);
  expect(
    f
      .specialize({ fieldSize: 2, character: [1], eigenvalues: { a: new a.Rational(1, 3) } })
      .value.equals(2),
  ).toBe(true);
});

it('keeps the source class and pairing under a reordered D4 simple-root base', () => {
  const order = [2, 0, 3, 1];
  const W = new a.RootDatum(
    order.map((i) => G.W.simpleroots[i]),
    order.map((i) => G.W.simplecoroots[i]),
  );
  const input = new a.RootDatumCoset(W, G.F);
  const cl = marked(input, true, 1, 2);
  const f = a.trialityNonsplitA1CharacterExpression(
    input,
    { name: 'theta', unipotent: 'trivial' },
    cl,
  );
  expect(cl.centralizer.simpleRootIndices).toEqual([1, 2, 3]);
  expect(cl.greenTransport?.characterInclusion).toEqual(W.simpleroots);
  expect(f.dualLeviRoots).toEqual([1, 2, 3]);
  expect(f.terms.every((term) => term.coefficient.equals(-1))).toBe(true);
  expect(
    f
      .specialize({ fieldSize: 2, character: [1], eigenvalues: { a: new a.Rational(1, 3) } })
      .value.equals(2),
  ).toBe(true);
});
