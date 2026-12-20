import { expect, it } from 'vitest';
import * as a from '../src/index.js';
import {
  su3SplitAtMarkedOrigin,
  su3SplitDegreeNumerator,
  su3SplitSubregularNumerator,
  su3SplitTraceWeights,
} from './fixtures/SU3SplitLabels.ts';
import { primitiveField, type FixtureField } from './fixtures/finite-field/FiniteField.ts';
import { determinant, identity, inverse, product } from './fixtures/finite-field/MatrixClasses.ts';

const one = a.symbolicElement('x', { fieldDegree: 2, norm: a.symbolicConstant(1) });

function cubicRow(index: number, mark: number, partition: readonly number[] = [3]) {
  const G = a.rootdatum('su', 3);
  return a
    .specialUnitaryCharacterExpression(
      G,
      {
        factors: ['one', 'alpha', 'alphaSquared'].map((character) => ({
          degree: 1,
          partition: [1],
          character,
        })),
        descent: 'psu',
      },
      a.determinantOneJordanClass(
        G,
        {
          kind: 'special-unitary',
          primary: [{ degree: 1, partition, element: one }],
        },
        mark,
      ),
    )
    .orderedConstituent({
      order: 3,
      index,
      determinantPermutation: [1, 2, 0],
      originPower: 0,
    });
}

function adjoint(M: readonly (readonly number[])[], F: FixtureField, q: number): number[][] {
  return M[0].map((_, j) => M.map((row) => F.pow(row[j], q)));
}

function absoluteTrace(x: number, F: FixtureField): number {
  let result = 0;
  for (let j = 0; j < F.degree; j++) result = F.add(result, F.pow(x, F.prime ** j));
  expect(result).toBeLessThan(F.prime);
  return result;
}

it('compares published degree and subregular entries before selecting a field', () => {
  for (const index of [0, 1, 2]) {
    const regular = cubicRow(index, 0);
    expect(regular.degree.toJSON()).toEqual(
      new a.RationalLaurentPolynomial(new a.LaurentPolynomial(su3SplitDegreeNumerator), 3).toJSON(),
    );
    const subregular = cubicRow(index, 0, [2, 1]);
    expect(subregular.components).toHaveLength(1);
    expect(subregular.components[0].coefficient.equals(new a.RationalLaurentPolynomial(1, 3))).toBe(
      true,
    );
    expect(subregular.components[0].source.terms).toHaveLength(1);
    expect(subregular.components[0].source.terms[0].coefficient.toJSON()).toEqual(
      new a.LaurentPolynomial(su3SplitSubregularNumerator).toJSON(),
    );
  }
});

it('matches all nine marked GGGR row and determinant-class values symbolically', () => {
  for (const index of [0, 1, 2])
    for (const mark of [0, 1, 2]) {
      const row = cubicRow(index, mark);
      const [ordinary, cubic] = row.components;
      expect(row.components.map((c) => c.order)).toEqual([1, 3]);
      expect(ordinary.coefficient.equals(new a.RationalLaurentPolynomial(1, 3))).toBe(true);
      expect(ordinary.source.terms[0].coefficient.equals(-1)).toBe(true);
      expect(ordinary.source.terms[0].theta.argument).toEqual([
        one.expression,
        one.expression,
        one.expression,
      ]);
      expect(
        cubic.coefficient.equals(
          new a.RationalLaurentPolynomial(a.q.mul(su3SplitTraceWeights[index][mark]), 3),
        ),
      ).toBe(true);
      expect(cubic.regularScalar).toEqual({
        kind: 'unitary-regular-scalar',
        order: 3,
        minusOnePower: 1,
        quadraticGauss: false,
      });
      expect(cubic.source.terms[0].coefficient.equals(1)).toBe(true);
      expect(cubic.source.terms[0].theta.argument).toEqual([one.expression]);
      expect(
        cubic.coordinates.map((c) => [c.sourceCoordinate, c.power, c.shift.toString()]),
      ).toEqual([[0, 3, '1']]);
      const reduced = new a.RationalLaurentPolynomial(
        ordinary.coefficient.numerator.mul(-1).add(cubic.coefficient.numerator),
        3,
      );
      const expected = new a.RationalLaurentPolynomial(a.q.mul(index === mark ? 2 : -1).sub(1), 3);
      expect(reduced.equals(expected)).toBe(true);
      if (mark === 0)
        expect(reduced.toJSON()).toEqual(
          new a.RationalLaurentPolynomial(
            new a.LaurentPolynomial(su3SplitAtMarkedOrigin[index]),
            3,
          ).toJSON(),
        );
    }
});

it('checks the marked Whittaker multiplicity vector as an exact polynomial identity', () => {
  const degree3 = new a.LaurentPolynomial(su3SplitDegreeNumerator);
  const subregular3 = new a.LaurentPolynomial(su3SplitSubregularNumerator);
  for (const [index, cubicSum] of [2, -1, -1].entries()) {
    // |U|=q^3. Identity has inverse-Psi weight 1, a=0,b!=0 has q-1,
    // and the regular set has total weight -q. Both nonconstant
    // norm-one cubic weighted sums are +q by the independent line count.
    const regular3 = a.q.mul(a.q.pow(2).mul(cubicSum).add(1));
    const multiplicity = new a.RationalLaurentPolynomial(
      degree3.add(a.q.sub(1).mul(subregular3)).add(regular3).shift(-3),
      3,
    );
    expect(multiplicity.equals(index === 0 ? 1 : 0)).toBe(true);
  }
});

it('checks both simple-root sums with absolute trace, including a nonprime base field', () => {
  for (const [p, f] of [
    [2, 1],
    [5, 1],
    [2, 3],
    [11, 1],
  ]) {
    const q = p ** f,
      F = primitiveField(p, 2 * f);
    const additive = a.CyclotomicNumber.rootOfUnity(p);
    const cubic = a.CyclotomicNumber.rootOfUnity(3);
    const gamma = F.pow(F.generator, q - 1);
    expect(F.pow(gamma, q + 1)).toBe(1);
    expect(F.pow(gamma, (q + 1) / 3)).not.toBe(1);
    for (const power of [1, 2]) {
      let sum = a.CyclotomicNumber.of(0);
      for (let k = 0; k < q * q - 1; k++) {
        const t = F.pow(F.generator, k);
        expect(F.pow(t, q * q - q)).toBe(F.pow(gamma, (q + 1 - (k % (q + 1))) % (q + 1)));
        sum = sum.add(cubic.pow(-power * k).mul(additive.pow(absoluteTrace(t, F))));
      }
      expect(sum.equals(q)).toBe(true);
    }
  }
});

it('preserves the Hermitian origin and fixes the inverse norm-one determinant transport', () => {
  for (const [p, f] of [
    [2, 1],
    [5, 1],
    [2, 3],
  ]) {
    const q = p ** f,
      F = primitiveField(p, 2 * f);
    const minus = F.neg(1),
      gamma = F.pow(F.generator, q - 1);
    const trace = (x: number) => F.add(x, F.pow(x, q));
    const norm = (x: number) => F.pow(x, q + 1);
    const lambda = Array.from({ length: F.size - 1 }, (_, k) => k + 1).find(
      (x) => norm(x) === minus,
    );
    const b0 = Array.from({ length: F.size }, (_, k) => k).find((x) => trace(x) === minus);
    if (lambda === undefined || b0 === undefined) throw new Error('Missing Hermitian frame data');
    const H0 = [
      [0, 0, 1],
      [0, 1, 0],
      [1, 0, 0],
    ];
    const HA = [
      [0, 0, 1],
      [0, minus, 0],
      [1, 0, 0],
    ];
    const C = [
      [lambda, 0, 0],
      [0, lambda, 0],
      [0, 0, F.neg(lambda)],
    ];
    expect(product(product(adjoint(C, F, q), H0, F), C, F)).toEqual(HA);
    const u0 = [
      [1, 1, b0],
      [0, 1, minus],
      [0, 0, 1],
    ];
    expect(product(product(adjoint(u0, F, q), H0, F), u0, F)).toEqual(H0);
    const J = product(product(inverse(C, F), u0, F), C, F);
    expect(J).toEqual([
      [1, 1, F.neg(b0)],
      [0, 1, 1],
      [0, 0, 1],
    ]);
    const c = F.neg(F.pow(b0, q));
    expect(trace(c)).toBe(1);
    expect(J[0][2]).toBe(F.pow(c, q));

    for (const t of [0, 1, 2]) {
      const D = identity(3);
      D[1][1] = F.pow(gamma, t);
      expect(product(product(adjoint(D, F, q), HA, F), D, F)).toEqual(HA);
      expect(determinant(D, F)).toBe(F.pow(gamma, t));
      const Jt = product(product(D, J, F), inverse(D, F), F);
      expect(Jt[0][1]).toBe(F.pow(gamma, (q + 1 - t) % (q + 1)));
      // P=diag(a,1,a^-q) produces this simple coordinate. Its determinant
      // is gamma^(-2t), equal to gamma^t in K/K^3.
      const mark = F.mul(Jt[0][1], F.inverse(F.pow(Jt[0][1], q)));
      expect(mark).toBe(F.pow(gamma, (2 * (q + 1) - 2 * t) % (q + 1)));
      expect(F.pow(F.mul(mark, F.inverse(determinant(D, F))), (q + 1) / 3)).toBe(1);
      if (t !== 0) expect(F.pow(mark, (q + 1) / 3)).not.toBe(1);
      expect(product(product(inverse(D, F), Jt, F), D, F)).toEqual(J);
    }

    // At t=1, inverse conjugation multiplies a by gamma, not gamma^-1.
    // A nondegenerate absolute-trace pairing distinguishes the two maps.
    const coordinate = Array.from({ length: F.size - 1 }, (_, k) => k + 1).find(
      (x) => absoluteTrace(F.mul(x, gamma), F) !== absoluteTrace(F.mul(x, F.inverse(gamma)), F),
    );
    if (coordinate === undefined) throw new Error('Missing trace-pairing discriminator');
    const P = [
      [coordinate, 0, 0],
      [0, 1, 0],
      [0, 0, F.inverse(F.pow(coordinate, q))],
    ];
    const D = identity(3);
    D[1][1] = gamma;
    const v = product(product(P, J, F), inverse(P, F), F);
    const correct = product(product(inverse(D, F), v, F), D, F);
    const wrong = product(product(D, v, F), inverse(D, F), F);
    const phase = (M: readonly (readonly number[])[]) =>
      a.CyclotomicNumber.rootOfUnity(p, absoluteTrace(M[0][1], F));
    expect(phase(correct).equals(phase(wrong))).toBe(false);
  }
});

it('checks PSU descent and all determinant labels after the symbolic comparison', () => {
  for (const q of [2, 5, 8, 11]) {
    for (const index of [0, 1, 2])
      for (const mark of [0, 1, 2]) {
        const value = cubicRow(index, mark).specialize({
          fieldSize: q,
          character: [0, (q + 1) / 3, (2 * (q + 1)) / 3],
          eigenvalues: { x: 0 },
        });
        expect(value.value.equals(index === mark ? (2 * q - 1) / 3 : -(q + 1) / 3)).toBe(true);
        expect(value.degree.equals(((q - 1) * (q * q - q + 1)) / 3)).toBe(true);
        expect(value.label.power).toBe(mark);
        expect(value.projectiveLabel).toEqual(value.unipotentLabel);
        const relifted = cubicRow(index, mark).specialize({
          fieldSize: q,
          character: [0, (q + 1) / 3, (2 * (q + 1)) / 3],
          eigenvalues: { x: new a.Rational(1, 3) },
        });
        expect(relifted.value.equals(value.value)).toBe(true);
        expect(relifted.projectiveLabel).toEqual(value.projectiveLabel);
      }
  }
});

it('rejects a cubic SU packet that does not descend to PSU', () => {
  const G = a.rootdatum('su', 3);
  const parameter = a.determinantOneJordanClass(G, {
    kind: 'special-unitary',
    primary: [{ degree: 1, partition: [3], element: one }],
  });
  const character = { factors: [{ degree: 3, partition: [1], character: 'eta' }] };
  const options = { fieldSize: 2, character: [1], eigenvalues: { x: 0 } };
  for (const index of [0, 1, 2]) {
    const selection = { order: 3, index, determinantPermutation: [2, 0, 1], originPower: 0 };
    expect(() =>
      a
        .specialUnitaryCharacterExpression(G, character, parameter)
        .orderedConstituent(selection)
        .specialize(options),
    ).not.toThrow();
    expect(() =>
      a
        .specialUnitaryCharacterExpression(G, { ...character, descent: 'psu' }, parameter)
        .orderedConstituent(selection)
        .specialize(options),
    ).toThrow(/scalar/);
  }
});
