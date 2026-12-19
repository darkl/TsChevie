import { expect, it } from 'vitest';
import * as a from '../src/index.js';
import { matrixPower } from '../src/algebra/Matrix.js';
import { enumerateWeylGroup } from '../src/coxeter/WeylEnumeration.js';
import { elementPower } from '../src/unipotent/class-functions/symbolic/SymbolicElementArithmetic.js';
import {
  trialityS2InvolutionCoefficients,
  trialityS2Q3,
  trialityS2SplitA1Coefficients,
  trialityS2SplitA2,
  trialityS2UnitaryA2,
} from './fixtures/TrialityS2SeriesOracle.ts';

const G = a.rootdatum('3D4');
const rows = [
  { overQ: 'trivial', overQ3: 'trivial' },
  { overQ: 'steinberg', overQ3: 'trivial' },
  { overQ: 'trivial', overQ3: 'steinberg' },
  { overQ: 'steinberg', overQ3: 'steinberg' },
] as const;

function add(left: a.RationalLaurentPolynomial, right: a.RationalLaurentPolynomial) {
  return new a.RationalLaurentPolynomial(
    left.numerator.mul(right.denominator).add(right.numerator.mul(left.denominator)),
    left.denominator * right.denominator,
  );
}

// Independent exponent bookkeeping on the single-variable primary charts used below.
function exponent(value: a.EigenvalueExpression): a.LaurentPolynomial {
  switch (value.kind) {
    case 'constant':
      if (value.value !== 1) throw new Error('Unexpected negative constant in the type-A chart');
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
      throw new Error('Unexpected formal argument node in the independent type-A oracle');
  }
}

function twiceExponent(term: a.TrialityInvolutionCharacterTerm) {
  return term.theta.argument.reduce(
    (sum, x, i) => sum.add(exponent(x).mul(term.twiceCharacterWeight[i])),
    a.LaurentPolynomial.of(0),
  );
}

// At an order-two point the prescribed pairing is (-1)^(sum_i e_i*K_i(q)/2).
// Its sign depends only on q mod 4; the polynomial Green coefficient stays formal.
function involutionValue(f: a.TrialityInvolutionCharacterExpression, residue: 1 | 3) {
  return f.terms.reduce((sum, term) => {
    let twicePower = 0n;
    for (const [i, argument] of term.theta.argument.entries()) {
      if (argument.kind !== 'constant') throw new Error('Expected an order-two torus point');
      if (argument.value === -1)
        twicePower += term.twiceCharacterWeight[i].evaluate(residue).toBigInt();
    }
    if (twicePower % 2n !== 0n)
      throw new Error('The prescribed quadratic character must be integral');
    const sign = (twicePower / 2n) % 2n === 0n ? 1 : -1;
    return add(
      sum,
      new a.RationalLaurentPolynomial(
        term.coefficient.numerator.mul(sign),
        term.coefficient.denominator,
      ),
    );
  }, new a.RationalLaurentPolynomial(0));
}

it('constructs four degree-ordered rows with distinct q and q^3 Steinberg labels', () => {
  const D = a.q.pow(8).add(a.q.pow(4)).add(1);
  for (const [i, row] of rows.entries()) {
    const f = a.trialityInvolutionCharacterExpression(G, row, a.trialityInvolutionClasses(G)[0]);
    expect(f.publishedCharacter).toEqual([2, i]);
    expect(f.degree).toEqual(D.shift([0, 1, 3, 4][i]));
    expect(f.combination).toHaveLength(4);
    expect(
      f.combination.every((c) => c.torus.parent === G && c.twiceCharacterWeight.length === 4),
    ).toBe(true);
    expect(f.combination.map((c) => c.coefficient)).toEqual(
      f.combination.map(
        (c) =>
          new a.Rational(
            (row.overQ === 'steinberg' && !c.splitOverQ ? -1 : 1) *
              (row.overQ3 === 'steinberg' && !c.splitOverQ3 ? -1 : 1),
            4,
          ),
      ),
    );
    expect(f.conditions).toBe(f.parameter.conditions);
  }
});

it('matches every symbolic involution coefficient in both pinned odd-q regimes', () => {
  for (const [regime, residue] of ([1, 3] as const).entries()) {
    for (const [i, row] of rows.entries()) {
      for (const [j, cl] of a.trialityInvolutionClasses(G).entries()) {
        const f = a.trialityInvolutionCharacterExpression(G, row, cl);
        expect(involutionValue(f, residue)).toEqual(
          new a.RationalLaurentPolynomial(
            new a.LaurentPolynomial(trialityS2InvolutionCoefficients[regime][i][j]),
          ),
        );
      }
    }
  }
});

it('matches the independent q=3 degree-pinned four-by-five ordinary block', () => {
  for (const [i, row] of rows.entries()) {
    for (const [j, cl] of a.trialityInvolutionClasses(G).entries()) {
      const f = a.trialityInvolutionCharacterExpression(G, row, cl);
      expect(f.degree.evaluate(3).toBigInt()).toBe(trialityS2Q3[i].degree);
      expect(
        f.specialize({ fieldSize: 3, eigenvalues: {} }).value.equals(trialityS2Q3[i].values[j]),
      ).toBe(true);
    }
  }
});

it('retains the formal quadratic phase and unequal Green terms on split A1 semisimple and mixed classes', () => {
  const x = a.symbolicElement('a', { fieldDegree: 1 });
  for (const [column, label] of ['11,11,11', '2,2,2'].entries()) {
    const cl = a.trialityJordanClass(G, {
      torus: a.subspets(G, []),
      coordinates: [a.symbolicConstant(1), a.symbolicConstant(1), x, a.symbolicConstant(1)],
      centralizerRoots: [0, 1, 3],
      characteristic: 0,
      label,
    });
    for (const [row, character] of rows.entries()) {
      const f = a.trialityInvolutionCharacterExpression(G, character, cl);
      const coefficients = [new a.RationalLaurentPolynomial(0), new a.RationalLaurentPolynomial(0)];
      for (const term of f.terms) {
        // a^(q-1)=1. The parity of this quotient is constant for all odd q.
        const parity = Number(twiceExponent(term).divExact(a.q.sub(1)).evaluate(1).toBigInt() % 2n);
        const phase = (parity + 2) % 2;
        coefficients[phase] = add(coefficients[phase], term.coefficient);
      }
      expect(coefficients).toEqual(
        trialityS2SplitA1Coefficients[row][column].map(
          (c) => new a.RationalLaurentPolynomial(new a.LaurentPolynomial(c)),
        ),
      );
      if (column === 1) {
        const expected = row < 2 ? 0 : -1;
        expect(
          f
            .specialize({ fieldSize: 5, eigenvalues: { a: new a.Rational(1, 4) } })
            .value.equals(expected),
        ).toBe(true);
        expect(() =>
          f.specialize({ fieldSize: 3, eigenvalues: { a: new a.Rational(1, 2) } }),
        ).toThrow(/regularity/);
      }
    }
  }
});

it('compares all four rows on split and unitary A2 classes with polynomial coefficients and certified trivial phases', () => {
  const w0 = enumerateWeylGroup(G.W).elements.find((w) => w.word.length === G.W.N);
  if (w0 === undefined) throw new Error('Missing longest element');
  for (const unitary of [false, true]) {
    const z = a.symbolicElement('z', { fieldDegree: unitary ? 6 : 3 });
    const relation = a.q
      .pow(2)
      .add(a.q.mul(unitary ? -1 : 1))
      .add(1);
    for (const [column, label] of ['111', '21', '3'].entries()) {
      const cl = a.trialityJordanClass(G, {
        torus: a.subspets(G, [], unitary ? w0.word : []),
        coordinates: [
          z,
          a.symbolicFrobenius(z, 2),
          a.symbolicConstant(1),
          elementPower(a.symbolicFrobenius(z), unitary ? -1 : 1),
        ],
        centralizerRoots: [2, 10],
        characteristic: 0,
        label,
      });
      for (const [row, character] of rows.entries()) {
        const f = a.trialityInvolutionCharacterExpression(G, character, cl);
        for (const term of f.terms) {
          // z^(q^2 +/- q + 1)=1 with odd order. The quadratic character is trivial.
          expect(twiceExponent(term).divExact(relation).evaluate(1).toBigInt() % 2n).toBe(0n);
        }
        const value = f.terms.reduce(
          (sum, t) => add(sum, t.coefficient),
          new a.RationalLaurentPolynomial(0),
        );
        const oracle = unitary ? trialityS2UnitaryA2 : trialityS2SplitA2;
        expect(value).toEqual(
          new a.RationalLaurentPolynomial(new a.LaurentPolynomial(oracle[row][column])),
        );
        if (column === 2 && row === 1) {
          expect(f.terms.length).toBeGreaterThan(0);
          expect(
            f
              .specialize({ fieldSize: 3, eigenvalues: { z: new a.Rational(1, unitary ? 7 : 13) } })
              .value.equals(0),
          ).toBe(true);
        }
      }
    }
  }
});

it('keeps both native paired lattices and both triality orientations', () => {
  for (const name of ['3D4', '3D4sc'] as const) {
    const base = a.rootdatum(name);
    for (const F of [base.F, matrixPower(base.F, 2)]) {
      const input = new a.RootDatumCoset(base.W, F);
      for (const [i, row] of rows.entries()) {
        const cl = a.trialityInvolutionClasses(input)[1];
        const f = a.trialityInvolutionCharacterExpression(input, row, cl);
        expect(f.coset).toBe(input);
        expect(f.combination.every((c) => c.torus.parent === input)).toBe(true);
        expect(f.combination.every((c) => c.torus.W.rank === input.W.rank)).toBe(true);
        expect(
          f.specialize({ fieldSize: 3, eigenvalues: {} }).value.equals(trialityS2Q3[i].values[1]),
        ).toBe(true);
      }
    }
  }
});

it('rejects unavailable fields, foreign owners and unrepresented classes rather than returning zero', () => {
  const cl = a.trialityInvolutionClasses(G)[4];
  const f = a.trialityInvolutionCharacterExpression(G, rows[3], cl);
  expect(f.specialize({ fieldSize: 3, eigenvalues: {} }).value.equals(0)).toBe(true);
  expect(() => f.specialize({ fieldSize: 4, eigenvalues: {} })).toThrow(/characteristic/);
  expect(() => f.specialize({ fieldSize: 3, eigenvalues: {}, character: [1] })).toThrow(
    /prescribed|fixed/,
  );
  expect(() => a.trialityInvolutionCharacterExpression(a.rootdatum('3D4sc'), rows[0], cl)).toThrow(
    /owner/,
  );
  const unrepresented = { kind: 'unipotent', label: '11111111', characteristic: 0 } as const;
  expect(() => {
    const constructed: unknown = Reflect.construct(a.TrialityInvolutionCharacterExpression, [
      G,
      rows[0],
      unrepresented,
    ]);
    return constructed;
  }).toThrow(/Jordan class/);
  const wrongRow = { overQ: 'other', overQ3: 'trivial' } as const;
  expect(() => {
    const constructed: unknown = Reflect.construct(a.TrialityInvolutionCharacterExpression, [
      G,
      wrongRow,
      cl,
    ]);
    return constructed;
  }).toThrow(/trivial|Steinberg/);
  const x = a.symbolicElement('a', { fieldDegree: 1 });
  const evenClass = a.trialityJordanClass(G, {
    torus: a.subspets(G, []),
    coordinates: [a.symbolicConstant(1), a.symbolicConstant(1), x, a.symbolicConstant(1)],
    centralizerRoots: [0, 1, 3],
    characteristic: 2,
    label: '2,2,2',
  });
  expect(() => a.trialityInvolutionCharacterExpression(G, rows[0], evenClass)).toThrow(
    /odd characteristic/,
  );
});
