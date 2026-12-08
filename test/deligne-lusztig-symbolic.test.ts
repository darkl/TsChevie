import { expect, it, vi } from 'vitest';
import * as api from '../src/index.js';
import * as field from '../src/unipotent/FiniteField.js';
import { integerInverse, multiply, transpose } from '../src/algebra/Matrix.js';
import {
  verifySymbolicGL2Case,
  verifySymbolicGL2Specialization,
} from './fixtures/verify-deligne-lusztig-symbolic.ts';
import { symbolicGL2Cases } from './fixtures/deligne-lusztig-symbolic.ts';

for (const c of symbolicGL2Cases) {
  it(`q-free GL2 formula: ${c.name}`, () => {
    verifySymbolicGL2Case(api, c);
  });
}

for (const c of symbolicGL2Cases) {
  for (const q of [3, 4, 5]) {
    for (const nontrivial of [false, true]) {
      it(`specializes ${c.name} at q=${q}, nontrivial theta=${nontrivial}`, () => {
        verifySymbolicGL2Specialization(api, c, q, nontrivial);
      });
    }
  }
}

it('keeps class existence separate, including an empty formula on an unrealizable stratum', () => {
  const expression = api.deligneLusztigExpression(
    api.rootdatum('gl', 2),
    [0],
    [
      { eigenvalue: 'a', degree: 1, partition: [1] },
      { eigenvalue: 'b', degree: 1, partition: [1] },
    ],
  );
  expect(expression.terms).toEqual([]);
  expect(expression.conditions).toEqual([
    { kind: 'nonzero', eigenvalue: 'a' },
    { kind: 'frobenius-orbit', eigenvalue: 'a', degree: 1 },
    { kind: 'nonzero', eigenvalue: 'b' },
    { kind: 'frobenius-orbit', eigenvalue: 'b', degree: 1 },
    { kind: 'distinct-orbits', left: 'a', right: 'b' },
  ]);
  expect(() => expression.specialize({ fieldSize: 2, eigenvalues: { a: 0, b: 0 } })).toThrow(
    /disjoint/,
  );
});

it('preserves the norm map and character pullback on a nonsplit spectrum', () => {
  const expression = api.deligneLusztigExpression(
    api.rootdatum('gl', 2),
    [0],
    [{ eigenvalue: 'x', degree: 2, partition: [1] }],
  );
  expect(expression.determinant).toEqual({
    kind: 'norm',
    value: { kind: 'eigenvalue', name: 'x', degree: 2 },
    fromDegree: 2,
    toDegree: 1,
  });
  for (const q of [3, 4, 5]) {
    const result = expression.specialize({
      fieldSize: q,
      eigenvalues: { x: new api.Rational(1, q * q - 1) },
      character: [q + 1],
    });
    expect(result.terms).toHaveLength(2);
    expect(result.terms.every((term) => term.theta.equals(result.determinant))).toBe(true);
    expect(result.value.equals(result.determinant.mul(2))).toBe(true);
  }
});

it('constructs the formula without a finite field, finite-torus enumeration or concrete theta', () => {
  const spy = vi.spyOn(field, 'finiteField').mockImplementation(() => {
    throw new Error('A field was chosen');
  });
  try {
    verifySymbolicGL2Case(api, symbolicGL2Cases[7]);
  } finally {
    spy.mockRestore();
  }
});

it('recovers the existing trivial-character coefficients in ranks one through four', () => {
  for (const n of [1, 2, 3, 4]) {
    const G = api.rootdatum('gl', n);
    const words: (readonly number[])[] = [[]];
    for (let j = 0; j < n - 1; j++) {
      words.push(Array.from({ length: j + 1 }, (_, i) => i));
    }
    if (n === 4) {
      words.push([0, 2]);
    }
    for (const word of words) {
      const reference = api.deligneLusztigCharacter(G, word);
      for (const c of reference.classTypes) {
        const parameter = c.parameter.map((primary, i) => ({ ...primary, eigenvalue: `a${i}` }));
        const expression = api.deligneLusztigExpression(G, word, parameter);
        const sum = expression.terms.reduce(
          (result, term) => result.add(term.coefficient),
          new api.LaurentPolynomial([]),
        );
        expect(sum.toJSON()).toEqual(reference.value(c.parameter).toJSON());
      }
    }
  }
});

it('preserves input owners, full lattice, explicit coset and root-frame character orientation', () => {
  const original = api.rootdatum('gl', 2);
  const change = [
    [0, 1],
    [1, 2],
  ];
  const G = new api.RootDatum(
    multiply(original.simpleroots, change),
    multiply(original.simplecoroots, transpose(integerInverse(change))),
  );
  const coset = api.spets(G);
  const expression = api.deligneLusztigExpression(
    coset,
    [0],
    [{ eigenvalue: 'x', degree: 2, partition: [1] }],
  );
  expect(expression.group).toBe(G);
  expect(expression.coset).toBe(coset);
  expect(expression.torus.parent).toBe(coset);
  expect(expression.torus.W.rank).toBe(G.rank);
  const y = [new api.Rational(1, 8), new api.Rational(3, 8)];
  const coordinates = integerInverse(expression.naturalWeights).map((row) =>
    row.reduce((sum, v, i) => sum.add(y[i].mul(v)), new api.Rational(0)),
  );
  const mixed = api.mixedClasses(api.rationalSemisimpleClasses(coset, api.ss(G, coordinates), 3));
  const reference = api.deligneLusztigMixedValue(mixed, expression.torus, 0, {
    character: expression.naturalWeights[expression.torusCycles[0][0]],
  });
  expect(
    expression
      .specialize({ fieldSize: 3, eigenvalues: { x: y[0] }, character: [1] })
      .value.equals(reference.value),
  ).toBe(true);
});

it('checks exact class conditions and character coordinates at specialization', () => {
  const expression = api.deligneLusztigExpression(
    api.rootdatum('gl', 2),
    [0],
    [{ eigenvalue: 'x', degree: 2, partition: [1] }],
  );
  expect(() => expression.specialize({ fieldSize: 6, eigenvalues: { x: 0 } })).toThrow(
    /prime power/,
  );
  expect(() => expression.specialize({ fieldSize: 3, eigenvalues: {} })).toThrow(/Missing/);
  expect(() =>
    expression.specialize({ fieldSize: 3, eigenvalues: { x: new api.Rational(1, 5) } }),
  ).toThrow(/extension field/);
  expect(() => expression.specialize({ fieldSize: 3, eigenvalues: { x: 0 } })).toThrow(
    /exact Frobenius/,
  );
  expect(() =>
    expression.specialize({
      fieldSize: 3,
      eigenvalues: { x: new api.Rational(1, 8) },
      character: [],
    }),
  ).toThrow(/one exponent/);
});

it('rejects unsupported forms, malformed symbolic inputs and truncated point sums', () => {
  const primary = [{ eigenvalue: 'a', degree: 1, partition: [1, 1] }];
  expect(() => api.deligneLusztigExpression(api.rootdatum('sl', 2), [], primary)).toThrow(
    /certified split GL/,
  );
  expect(() => api.deligneLusztigExpression(api.rootdatum('gl', 2), [1], primary)).toThrow(
    /indices/,
  );
  expect(() =>
    api.deligneLusztigExpression(
      api.rootdatum('gl', 2),
      [],
      [{ eigenvalue: 'a', degree: 0, partition: [2] }],
    ),
  ).toThrow(/positive/);
  expect(() =>
    api.deligneLusztigExpression(
      api.rootdatum('gl', 2),
      [],
      [{ eigenvalue: 'a', degree: 1, partition: [1] }],
    ),
  ).toThrow(/dimension/);
  for (const names of [
    ['a', 'a'],
    ['', 'b'],
  ]) {
    expect(() =>
      api.deligneLusztigExpression(
        api.rootdatum('gl', 2),
        [],
        names.map((eigenvalue) => ({ eigenvalue, degree: 1, partition: [1] })),
      ),
    ).toThrow(/names/);
  }
  expect(() => api.deligneLusztigExpression(api.rootdatum('gl', 2), [], primary, 0)).toThrow(
    /positive/,
  );
  expect(() =>
    api.deligneLusztigExpression(
      api.rootdatum('gl', 2),
      [0],
      [{ eigenvalue: 'x', degree: 2, partition: [1] }],
      1,
    ),
  ).toThrow(/maximumTerms/);
});

it('keeps extension-field Green coefficients symbolic in the ambient q', () => {
  const expression = api.deligneLusztigExpression(
    api.rootdatum('gl', 4),
    [0, 1, 2],
    [{ eigenvalue: 'x', degree: 2, partition: [1, 1] }],
  );
  expect(expression.torusDegrees).toEqual([4]);
  expect(
    expression.terms.map((term) =>
      api.CyclotomicHalfPolynomial.of(term.coefficient).toCanonical(1),
    ),
  ).toEqual([
    [
      [0, ['1']],
      [4, ['-1']],
    ],
    [
      [0, ['1']],
      [4, ['-1']],
    ],
  ]);
  expect(expression.terms[1].theta.argument).toEqual([
    { kind: 'frobenius', value: { kind: 'eigenvalue', name: 'x', degree: 2 }, power: 1 },
  ]);
});

for (const word of [
  [0, 1],
  [1, 0],
]) {
  it(`orients Frobenius conjugates in the actual torus lattice: ${word.join(',')}`, () => {
    const expression = api.deligneLusztigExpression(api.rootdatum('gl', 3), word, [
      { eigenvalue: 'x', degree: 3, partition: [1] },
    ]);
    const spectrum = Array<api.Rational>(3).fill(new api.Rational(0));
    const cycle = expression.torusCycles[0];
    for (const [power, index] of cycle.entries()) {
      spectrum[index] = new api.Rational(3n ** BigInt(power), 26);
    }
    const coordinates = integerInverse(expression.naturalWeights).map((row) =>
      row.reduce((sum, v, i) => sum.add(spectrum[i].mul(v)), new api.Rational(0)),
    );
    const point = api.ss(expression.group, coordinates);
    const image = expression.torus.F.map((row) =>
      row.reduce((sum, v, i) => sum.add(coordinates[i].mul(3 * v)), new api.Rational(0)),
    );
    expect(api.ss(expression.group, image).equals(point)).toBe(true);
    const mixed = api.mixedClasses(api.rationalSemisimpleClasses(expression.group, point, 3));
    const reference = api.deligneLusztigMixedValue(mixed, expression.torus, 0, {
      character: expression.naturalWeights[cycle[0]],
    });
    expect(
      expression
        .specialize({ fieldSize: 3, eigenvalues: { x: new api.Rational(1, 26) }, character: [1] })
        .value.equals(reference.value),
    ).toBe(true);
  });
}

it('canonicalizes reordered polynomial operations and padded coefficient representations', () => {
  const expression = api.deligneLusztigExpression(
    api.rootdatum('gl', 2),
    [0],
    [{ eigenvalue: 'a', degree: 1, partition: [1, 1] }],
  );
  const reordered = new api.LaurentPolynomial([-1], 1).add(1);
  const padded = new api.LaurentPolynomial([0, 1, -1, 0], -1);
  const expected = [
    [0, ['1']],
    [2, ['-1']],
  ];
  for (const polynomial of [expression.terms[0].coefficient, reordered, padded]) {
    expect(api.CyclotomicHalfPolynomial.of(polynomial).toCanonical(1)).toEqual(expected);
  }
});
