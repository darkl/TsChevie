import { describe, expect, it } from 'vitest';
import {
  CyclotomicHalfPolynomial,
  CyclotomicNumber,
  CyclotomicRadicalValue,
  Rational,
  SquareRootLaurentPolynomial,
} from '../src/index.js';

describe('exact cyclotomic half-power coefficients', () => {
  it('reduces primitive roots in power bases and embeds compatible conductors', () => {
    const z = CyclotomicNumber.rootOfUnity(5);
    expect(z.pow(5).equals(1)).toBe(true);
    expect(z.pow(4).add(z.pow(3)).add(z.pow(2)).add(z).add(1).isZero).toBe(true);
    expect(CyclotomicNumber.rootOfUnity(6).equals(CyclotomicNumber.rootOfUnity(3).add(1))).toBe(
      true,
    );
    expect(z.mul(z.conjugate()).equals(1)).toBe(true);
    expect(
      CyclotomicNumber.rootOfUnity(8).add(CyclotomicNumber.rootOfUnity(8, -1)).pow(2).equals(2),
    ).toBe(true);
  });
  it('normalizes rationals and alternative coefficient representations', () => {
    const a = new CyclotomicNumber(3, [new Rational(-2, -4), 1, 1]);
    expect(a.toCanonical(6)).toEqual(['-1/2', '0']);
    expect(new CyclotomicNumber(3, [0, 0, 1]).toCanonical(3)).toEqual(['-1', '-1']);
    expect(() => a.toCanonical(5)).not.toThrow();
    expect(() => CyclotomicNumber.rootOfUnity(3).toCanonical(5)).toThrow(/multiple/);
  });
  it('keeps negative Laurent half-powers and exact radical specialization', () => {
    const z = CyclotomicNumber.rootOfUnity(3);
    const p = new CyclotomicHalfPolynomial([z, 0, z.neg()], -0.5);
    expect(p.toCanonical(6)).toEqual([
      [-1, ['-1', '1']],
      [1, ['1', '-1']],
    ]);
    expect(p.evaluate(9).toJSON()).toEqual({
      a: { order: 3, coefficients: ['0', '-8/3'] },
      b: { order: 1, coefficients: ['0'] },
      radicand: '1',
    });
    const value = new CyclotomicRadicalValue(0, z, 12);
    expect(value.radicand).toBe(3n);
    expect(value.b.equals(z.mul(2))).toBe(true);
    expect(
      CyclotomicHalfPolynomial.of(new SquareRootLaurentPolynomial([1], 0.5))
        .evaluate(9)
        .toBigInt(),
    ).toBe(3n);
  });
  it('rejects invalid exponents and preserves frozen exact coefficients', () => {
    expect(() => new CyclotomicNumber(0, [1])).toThrow(/positive/);
    expect(() => CyclotomicNumber.rootOfUnity(3).pow(0.5)).toThrow(/safe integer/);
    expect(() => new CyclotomicHalfPolynomial([1], 0.1)).toThrow(/half-integer/);
    expect(() => new CyclotomicHalfPolynomial([1], 0.5).toRationalPolynomial()).toThrow(/exact/);
    const p = new CyclotomicHalfPolynomial([0, 1, 0], -1);
    expect(p.valuation).toBe(-0.5);
    expect(Object.isFrozen(p.coefficients)).toBe(true);
  });

  it('absorbs positive sqrt(2) already represented by an eighth-root coefficient field', () => {
    const root2 = CyclotomicNumber.rootOfUnity(8).add(CyclotomicNumber.rootOfUnity(8, -1));
    expect(new CyclotomicRadicalValue(3, root2.mul(5), 2).toBigInt()).toBe(13n);
    expect(new CyclotomicRadicalValue(root2.neg(), 1, 2).toBigInt()).toBe(0n);
    const mixed = new CyclotomicRadicalValue(0, root2.add(CyclotomicNumber.rootOfUnity(3)), 2);
    expect(mixed.radicand).toBe(1n);
    expect(mixed.b.isZero).toBe(true);
    expect(mixed.a.equals(root2.mul(CyclotomicNumber.rootOfUnity(3)).add(2))).toBe(true);
    const separate = new CyclotomicRadicalValue(0, CyclotomicNumber.rootOfUnity(4), 2);
    expect(separate.radicand).toBe(2n);
    expect(separate.b.equals(CyclotomicNumber.rootOfUnity(4))).toBe(true);
  });
});
