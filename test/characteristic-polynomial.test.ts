import { describe, expect, it } from 'vitest';
import {
  characteristicPolynomial,
  determinantOneMinusVariable,
} from '../src/algebra/CharacteristicPolynomial.js';

describe('exact integral characteristic polynomials', () => {
  it('retains zero eigenvalues and the full monic degree', () => {
    const matrix = [
      [0, 1, 0],
      [0, 0, 1],
      [0, 0, 0],
    ];
    expect(determinantOneMinusVariable(matrix).toJSON()).toEqual({
      coefficients: ['1'],
      valuation: 0,
    });
    expect(characteristicPolynomial(matrix).toJSON()).toEqual({
      coefficients: ['1'],
      valuation: 3,
    });
    expect(characteristicPolynomial([]).equals(1)).toBe(true);
  });

  it('uses bigint traces when matrix powers exceed numeric precision', () => {
    const n = 2n ** 40n;
    const matrix = [
      [Number(n), 0],
      [0, Number(n)],
    ];
    expect(characteristicPolynomial(matrix).toJSON()).toEqual({
      coefficients: [String(n * n), String(-2n * n), '1'],
      valuation: 0,
    });
    expect(determinantOneMinusVariable(matrix).toJSON()).toEqual({
      coefficients: ['1', String(-2n * n), String(n * n)],
      valuation: 0,
    });
  });

  it('computes the primitive order-three determinant and rejects malformed input', () => {
    expect(
      characteristicPolynomial([
        [0, -1],
        [1, -1],
      ]).toJSON(),
    ).toEqual({ coefficients: ['1', '1', '1'], valuation: 0 });
    expect(() => characteristicPolynomial([[1, 0]])).toThrow(RangeError);
    expect(() => determinantOneMinusVariable([[0.5]])).toThrow(RangeError);
  });
});
