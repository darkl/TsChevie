import { describe, expect, it } from 'vitest';
import { Cyclotomic3, CyclotomicNumber, Rational } from '../src/index.js';

const one = CyclotomicNumber.of(1);

describe('exact division in general cyclotomic fields', () => {
  it('reduces inverses to known rational power-basis coordinates', () => {
    const z = CyclotomicNumber.rootOfUnity(5);

    // (1-z)(4+3z+2z²+z³)=5, using 1+z+z²+z³+z⁴=0.
    expect(one.div(one.sub(z)).toJSON()).toEqual({
      order: 5,
      coefficients: ['4/5', '3/5', '2/5', '1/5'],
    });
    expect(z.add(1).pow(-1).toCanonical(5)).toEqual(['0', '-1', '0', '-1']);
    expect(new CyclotomicNumber(8, [0, 1, 0, -1]).pow(-1).toCanonical(8)).toEqual([
      '0',
      '1/2',
      '0',
      '-1/2',
    ]);
  });

  it.each([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 15, 24, 30])(
    'satisfies inverse and quotient laws in order %i',
    (order) => {
      const z = CyclotomicNumber.rootOfUnity(order);
      const a = z.add(new Rational(2, 3));
      const b = z.pow(2).sub(new Rational(5, 7));
      const inverse = a.pow(-1);

      expect(a.mul(inverse).toJSON()).toEqual({ order: 1, coefficients: ['1'] });
      expect(inverse.pow(-1).equals(a)).toBe(true);
      expect(a.div(b).mul(b).equals(a)).toBe(true);
      expect(a.div(a).toBigInt()).toBe(1n);
      expect(a.pow(-3).mul(a.pow(5)).equals(a.pow(2))).toBe(true);
      expect(a.pow(-3).equals(inverse.pow(3))).toBe(true);
      expect(a.div(b).conjugate().equals(a.conjugate().div(b.conjugate()))).toBe(true);
    },
  );

  it('retains exact coordinates beyond the safe integer range', () => {
    const large = 2n ** 80n;
    const denominator = large * large + 1n;
    const value = new CyclotomicNumber(4, [large, 1]);

    expect(value.pow(-1).toCanonical(4)).toEqual([
      new Rational(large, denominator).toString(),
      new Rational(-1, denominator).toString(),
    ]);
  });

  it('agrees with the compact Q(zeta3) arithmetic while preserving its public format', () => {
    const compact = new Cyclotomic3(new Rational(2, 3), new Rational(-5, 7));
    const general = new CyclotomicNumber(3, [compact.a, compact.b]);
    const divisor = new Cyclotomic3(1, 2);
    const quotient = compact.div(divisor);
    const negative = compact.pow(-3);

    expect(general.div(new CyclotomicNumber(3, [divisor.a, divisor.b])).toCanonical(3)).toEqual([
      quotient.a.toString(),
      quotient.b.toString(),
    ]);
    expect(general.pow(-3).toCanonical(3)).toEqual([negative.a.toString(), negative.b.toString()]);
    expect(compact.toJSON()).toEqual({ a: '2/3', b: '-5/7' });
    expect(compact.toString()).toBe('2/3 - 5/7*zeta3');
  });

  it('embeds different orders before comparing exact quotients', () => {
    const z3 = CyclotomicNumber.rootOfUnity(3);
    const z4 = CyclotomicNumber.rootOfUnity(4);
    const z5 = CyclotomicNumber.rootOfUnity(5);
    const z6 = CyclotomicNumber.rootOfUnity(6);

    expect(z3.div(z4).toJSON()).toEqual({
      order: 12,
      coefficients: ['0', '1', '0', '0'],
    });
    expect(z3.div(z6).equals(z6)).toBe(true);
    expect(z5.add(2).div(z3.sub(1)).mul(z3.sub(1)).equals(z5.add(2))).toBe(true);
    expect(new CyclotomicNumber(10, [0, 0, 1]).pow(-1).toCanonical(10)).toEqual(
      z5.pow(-1).toCanonical(10),
    );
  });

  it('normalizes rational quotients and leaves operands immutable', () => {
    const z = CyclotomicNumber.rootOfUnity(7);
    const original = z.toJSON();

    expect(CyclotomicNumber.of(new Rational(-2, 3)).pow(-3).toRational().toString()).toBe('-27/8');
    expect(z.div(new Rational(2, 3)).mul(new Rational(2, 3)).equals(z)).toBe(true);
    expect(z.div(2).equals(z.div(2n))).toBe(true);
    expect(CyclotomicNumber.of(0).div(z).toBigInt()).toBe(0n);
    expect(z.div(z).order).toBe(1);
    expect(z.toJSON()).toEqual(original);
    expect(Object.isFrozen(z.div(2).coefficients)).toBe(true);
  });

  it('retains the zero-exponent convention and accepts safe negative boundary exponents', () => {
    expect(CyclotomicNumber.of(0).pow(0).toBigInt()).toBe(1n);
    expect(CyclotomicNumber.of(0).pow(3).toBigInt()).toBe(0n);
    expect(CyclotomicNumber.rootOfUnity(4).pow(Number.MIN_SAFE_INTEGER).toCanonical(4)).toEqual([
      '0',
      '1',
    ]);
    expect(one.pow(Number.MIN_SAFE_INTEGER).toBigInt()).toBe(1n);
  });

  it('rejects division by zero after cyclotomic reduction', () => {
    const zero = new CyclotomicNumber(5, [1, 1, 1, 1, 1]);

    for (const divisor of [0, 0n, new Rational(0), zero]) {
      expect(() => one.div(divisor)).toThrow(/division by zero/);
      expect(() => CyclotomicNumber.of(0).div(divisor)).toThrow(/division by zero/);
      expect(() => CyclotomicNumber.of(divisor).pow(-1)).toThrow(/division by zero/);
    }
  });

  it.each([
    0.5,
    -0.5,
    NaN,
    Infinity,
    -Infinity,
    Number.MAX_SAFE_INTEGER + 1,
    Number.MIN_SAFE_INTEGER - 1,
  ])('rejects the non-safe-integer exponent %s', (exponent) => {
    expect(() => one.pow(exponent)).toThrow(/safe integer/);
  });
});
