import { expect, it } from 'vitest';
import * as a from '../src/index.js';
import {
  sl3SplitAtPrintedOrigin,
  sl3SplitDegreeNumerator,
  sl3SplitLabelReference,
  sl3SplitSubregularNumerator,
  sl3SplitTraceWeights,
} from './fixtures/SL3SplitLabels.ts';
import { primitiveField } from './fixtures/finite-field/FiniteField.ts';
import { determinant, identity, inverse, product } from './fixtures/finite-field/MatrixClasses.ts';

function splitRow(index: number, mark: number, partition: readonly number[] = [3]) {
  const G = a.rootdatum('sl', 3);
  const selected = a.determinantOneJordanClass(
    G,
    {
      kind: 'special-linear',
      primary: [{ degree: 1, partition, element: a.symbolicConstant(1) }],
    },
    mark,
  );
  return a
    .specialLinearCharacterExpression(
      G,
      {
        factors: ['one', 'chi', 'chiSquared'].map((character) => ({
          degree: 1,
          partition: [1],
          character,
        })),
        descent: 'psl',
      },
      selected,
    )
    .orderedConstituent({
      order: 3,
      index,
      determinantPermutation: [1, 2, 0],
      originPower: 0,
    });
}

it('pins the published origin row by exact Whittaker multiplicities', () => {
  const q = a.q;
  const degree3 = new a.LaurentPolynomial(sl3SplitDegreeNumerator);
  const subregular3 = new a.LaurentPolynomial(sl3SplitSubregularNumerator);
  for (const [u, cubicSum] of [2, -1, -1].entries()) {
    // In U3, the total inverse-psi weight is zero. Identity has weight 1,
    // the regular set weight q, hence the subregular set weight -1-q.
    // G(chi)G(chi^-1)=q fixes the weighted regular numerator q*(1+c*q^2).
    const regular3 = q.mul(q.pow(2).mul(cubicSum).add(1));
    const multiplicity = new a.RationalLaurentPolynomial(
      degree3.sub(q.add(1).mul(subregular3)).add(regular3).shift(-3),
      3,
    );
    expect(multiplicity.equals(u === 0 ? 1 : 0)).toBe(true);
  }
  expect(sl3SplitLabelReference.externalZeroRow).toBe(0);
  expect(sl3SplitLabelReference.otherPrintedIndices).toBe('unresolved between u=1 and u=2');
});

it('matches the named Simpson-Frame origin entries as polynomials before choosing q', () => {
  for (const index of [0, 1, 2]) {
    const row = splitRow(index, 0);
    const [ordinary, cubic] = row.components;
    expect(row.whittakerIntervals).toEqual([3]);
    expect(
      row.degree.equals(
        new a.RationalLaurentPolynomial(new a.LaurentPolynomial(sl3SplitDegreeNumerator), 3),
      ),
    ).toBe(true);
    expect(row.components.map((c) => c.order)).toEqual([1, 3]);
    expect(ordinary.coefficient.equals(new a.RationalLaurentPolynomial(1, 3))).toBe(true);
    expect(cubic.gauss).toEqual({ kind: 'gauss-product', order: 3, power: 1 });
    expect(ordinary.source.terms).toHaveLength(1);
    expect(ordinary.source.terms[0].coefficient.equals(1)).toBe(true);
    expect(ordinary.source.terms[0].theta.argument).toEqual([
      { kind: 'constant', value: 1 },
      { kind: 'constant', value: 1 },
      { kind: 'constant', value: 1 },
    ]);
    expect(cubic.source.terms).toHaveLength(1);
    expect(cubic.source.terms[0].coefficient.equals(1)).toBe(true);
    expect(cubic.source.terms[0].theta.argument).toEqual([{ kind: 'constant', value: 1 }]);
    expect(cubic.coordinates.map((c) => [c.sourceCoordinate, c.power, c.shift.toString()])).toEqual(
      [[0, 3, '1']],
    );

    // This is the independent identity B3=q, not a sampled Gauss sum.
    // At mark zero the two equal low entries do not order external u=1,2.
    expect(ordinary.coefficient.denominator).toBe(3n);
    expect(cubic.coefficient.denominator).toBe(3n);
    const reduced = new a.RationalLaurentPolynomial(
      ordinary.coefficient.numerator.add(cubic.coefficient.numerator.mul(a.q)),
      3,
    );
    expect(
      reduced.equals(
        new a.RationalLaurentPolynomial(new a.LaurentPolynomial(sl3SplitAtPrintedOrigin[index]), 3),
      ),
    ).toBe(true);
  }
});

it('orders Bonnafe GGGR labels and determinant-class transports symbolically', () => {
  for (const index of [0, 1, 2]) {
    for (const mark of [0, 1, 2]) {
      const row = splitRow(index, mark);
      const weight = sl3SplitTraceWeights[index][mark];
      expect(row.selection.index).toBe(index);
      expect(row.selection.originPower).toBe(0);
      expect(row.components[1].coefficient.equals(new a.RationalLaurentPolynomial(weight, 3))).toBe(
        true,
      );
      // Psi_t has inverse diagonal scale gamma^-t, so its line is in
      // the zeta3^t eigenspace, as A*rho(D_t)=zeta3^t*rho(D_t)*A.
      expect(
        new a.RationalLaurentPolynomial(
          row.components[0].coefficient.numerator.add(
            a.q.mul(row.components[1].coefficient.numerator),
          ),
          3,
        ).equals(new a.RationalLaurentPolynomial(a.q.mul(index === mark ? 2 : -1).add(1), 3)),
      ).toBe(true);
    }
  }
});

it('checks exact PSL descent on both characteristics after the symbolic comparison', () => {
  for (const q of [4, 7, 13, 16]) {
    for (const index of [0, 1, 2]) {
      for (const mark of [0, 1, 2]) {
        const value = splitRow(index, mark).specialize({
          fieldSize: q,
          character: [0, (q - 1) / 3, (2 * (q - 1)) / 3],
          eigenvalues: {},
        });
        expect(value.value.equals(index === mark ? (2 * q + 1) / 3 : (1 - q) / 3)).toBe(true);
        expect(value.degree.equals(((q + 1) * (q * q + q + 1)) / 3)).toBe(true);
        expect(value.label.power).toBe(mark);
        expect(value.projectiveLabel).toEqual(value.unipotentLabel);
      }
    }
  }
});

it('fixes inverse diagonal transport on the actual trace character over F4', () => {
  const F = primitiveField(2, 2),
    gamma = F.generator;
  const trace = (x: number) => F.add(x, F.pow(x, 2));
  const D = identity(3);
  D[0][0] = gamma;
  const v = identity(3);
  v[0][1] = gamma;
  const moved = product(product(inverse(D, F), v, F), D, F);
  const wrong = product(product(D, v, F), inverse(D, F), F);
  expect(trace(moved[0][1])).toBe(0);
  expect(trace(wrong[0][1])).toBe(1);
  expect(a.CyclotomicNumber.rootOfUnity(2, trace(moved[0][1])).equals(1)).toBe(true);
  expect(a.CyclotomicNumber.rootOfUnity(2, trace(wrong[0][1])).equals(-1)).toBe(true);
});

it('reproduces the printed C3 representative obstruction without inventing a theta mark', () => {
  const F = primitiveField(7, 1),
    theta = 3;
  expect(F.pow(theta, 3)).not.toBe(1); // The printed condition in section 7.
  const lower = identity(3);
  lower[1][0] = lower[2][1] = 1;
  for (const ell of [0, 1, 2]) {
    const t = F.pow(theta, ell);
    const D = [
      [F.inverse(t), 0, 0],
      [0, 1, 0],
      [0, 0, t],
    ];
    const printed = identity(3);
    printed[1][0] = printed[2][1] = t;
    expect(determinant(D, F)).toBe(1);
    expect(product(product(D, lower, F), inverse(D, F), F)).toEqual(printed);
    const P = [
      [0, 0, 1],
      [0, t, 0],
      [F.mul(t, t), 0, 0],
    ];
    const J = identity(3);
    J[0][1] = J[1][2] = 1;
    expect(product(product(P, J, F), inverse(P, F), F)).toEqual(printed);
    expect(F.pow(determinant(P, F), 2)).toBe(1); // The determinant is a cube in F7*.
  }
  // The table's u=0 entry would be (5,-2,-2) at its three abstract labels.
  // The matrices as printed are a single SL-class and all have origin mark zero.
  expect(
    sl3SplitAtPrintedOrigin.map((numerator) =>
      new a.RationalLaurentPolynomial(new a.LaurentPolynomial(numerator), 3).evaluate(7).toBigInt(),
    ),
  ).toEqual([5n, -2n, -2n]);
});
