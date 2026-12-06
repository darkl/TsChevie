import { expect, it, vi } from 'vitest';
import * as api from '../src/index.js';
import { canonicalPolynomial } from './fixtures/canonical.ts';
import { rationalLeviPolynomialPower } from '../src/unipotent/levi/shared/LeviCharacters.js';
import { recomposedLeviDegrees } from './fixtures/LeviDegrees.ts';

it('recomposes signed sparse rows, zero rows and exact Laurent rational degrees', () => {
  const targets = [
    { degree: new api.RationalLaurentPolynomial(new api.LaurentPolynomial([1, 3], -1), 2) },
    { degree: new api.LaurentPolynomial([1, 2]) },
    { degree: new api.LaurentPolynomial([0, 0, 1]) },
  ];
  const scale = vi.spyOn(api.CyclotomicHalfPolynomial.prototype, 'scale');

  try {
    const result = recomposedLeviDegrees(
      api,
      [
        [2n, -1n, 0n],
        [0n, 0n, 0n],
        [-2n, 1n, 3n],
        [1n, 0n, 0n],
      ],
      targets,
    );
    expect(result.map(canonicalPolynomial)).toEqual([
      [
        [-1, '1', '0'],
        [0, '2', '0'],
        [1, '-2', '0'],
      ],
      [],
      [
        [-1, '-1', '0'],
        [0, '-2', '0'],
        [1, '2', '0'],
        [2, '3', '0'],
      ],
      [
        [-1, '1/2', '0'],
        [0, '3/2', '0'],
      ],
    ]);
    expect(scale).toHaveBeenCalledTimes(6);
    expect(Object.isFrozen(result)).toBe(true);
  } finally {
    vi.restoreAllMocks();
  }

  // Check the zero-scalar law once per coefficient representation; the fixture
  // loops need not repeat this arithmetic for every zero matrix entry.
  for (const character of targets) {
    expect(
      canonicalPolynomial(
        api.CyclotomicHalfPolynomial.of(character.degree).scale(0n).toRationalPolynomial(),
      ),
    ).toEqual([]);
  }
});

it('substitutes exact field powers in rational Laurent degrees without changing denominators', () => {
  const input = new api.RationalLaurentPolynomial(new api.LaurentPolynomial([1, 0, -3], -2), 2);
  expect(canonicalPolynomial(rationalLeviPolynomialPower(input, 3))).toEqual([
    [-6, '1/2', '0'],
    [0, '-3/2', '0'],
  ]);
  expect(
    canonicalPolynomial(rationalLeviPolynomialPower(new api.LaurentPolynomial([1, 2], -1), 2)),
  ).toEqual([
    [-2, '1', '0'],
    [0, '2', '0'],
  ]);
  expect(
    canonicalPolynomial(rationalLeviPolynomialPower(new api.RationalLaurentPolynomial(0, 3), 2)),
  ).toEqual([]);
});

it.each([0, -1, 1.5, Number.MAX_SAFE_INTEGER + 1])(
  'rejects an invalid rational field power %s',
  (degree: number) => {
    expect(() => rationalLeviPolynomialPower(api.q, degree)).toThrow(/positive safe integer/);
  },
);
