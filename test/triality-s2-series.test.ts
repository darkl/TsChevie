import { expect, it } from 'vitest';
import * as a from '../src/index.js';
import { matrixPower } from '../src/algebra/Matrix.js';
import {
  trialityS2InvolutionCoefficients,
  trialityS2Q3,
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
});
