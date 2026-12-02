import { describe, expect, it } from 'vitest';
import { Cyclotomic3, Rational, zeta3 } from '../src/index.js';

describe('exact Q(zeta3) coefficients', () => {
  it('satisfies the defining relation and canonical conjugation', () => {
    expect(zeta3.pow(2).equals(new Cyclotomic3(-1, -1))).toBe(true);
    expect(zeta3.pow(2).add(zeta3).add(1).isZero).toBe(true);
    expect(zeta3.pow(3).equals(1)).toBe(true);
    expect(zeta3.conjugate().equals(zeta3.pow(2))).toBe(true);
    expect(zeta3.pow(-1).equals(zeta3.conjugate())).toBe(true);
    expect(zeta3.norm().toBigInt()).toBe(1n);
    expect(zeta3.toJSON()).toEqual({ a: '0', b: '1' });
    expect(zeta3.toString()).toBe('zeta3');
  });
  it('computes rational-coordinate products and quotients exactly', () => {
    const x = new Cyclotomic3(new Rational(1, 3), new Rational(2, 5));
    const y = new Cyclotomic3(-7, new Rational(11, 13));
    expect(x.mul(y).toJSON()).toEqual({ a: '-521/195', b: '-557/195' });
    expect(x.div(y).mul(y).equals(x)).toBe(true);
    expect(x.add(y).sub(y).equals(x)).toBe(true);
    expect(x.neg().add(x).isZero).toBe(true);
    const inverse = new Cyclotomic3(2, 1).pow(-1);
    expect(inverse.toJSON()).toEqual({ a: '1/3', b: '-1/3' });
    expect(inverse.div(1).equals(inverse)).toBe(true);
    expect(inverse.conjugate().conjugate().equals(inverse)).toBe(true);
  });
  it('retains exact large integers and field norms', () => {
    const n = 2n ** 100n;
    const x = new Cyclotomic3(n, 1);
    expect(x.mul(x.conjugate()).toBigInt()).toBe(n * n - n + 1n);
    expect(x.norm().toBigInt()).toBe(n * n - n + 1n);
    expect(x.pow(2).equals(x.mul(x))).toBe(true);
    expect(x.pow(0).toBigInt()).toBe(1n);
    expect(Cyclotomic3.of(x)).toBe(x);
  });
  it('uses normalized rationals and immutable exact coordinates', () => {
    const x = new Cyclotomic3(new Rational(2, 6), new Rational(-6, 9));
    expect(x.a.toString()).toBe('1/3');
    expect(x.b.toString()).toBe('-2/3');
    expect(x.toString()).toBe('1/3 - 2/3*zeta3');
    expect(Object.isFrozen(x)).toBe(true);
    expect(Object.isFrozen(x.a)).toBe(true);
    expect(new Cyclotomic3(-2, -3).toString()).toBe('-2 - 3*zeta3');
    expect(new Cyclotomic3(0, -1).toString()).toBe('-zeta3');
    expect(new Cyclotomic3(2, 3).toString()).toBe('2 + 3*zeta3');
    expect(Cyclotomic3.of(new Rational(2, 3)).toRational().toString()).toBe('2/3');
    expect(Cyclotomic3.of(4n).isRational).toBe(true);
    expect(Cyclotomic3.of(0).isZero).toBe(true);
    expect(Cyclotomic3.of(0).toString()).toBe('0');
  });
  it('rejects zero divisors, noninteger powers, and lossy conversions', () => {
    expect(() => zeta3.div(0)).toThrow(/zero/);
    expect(() => Cyclotomic3.of(0).pow(-1)).toThrow(/zero/);
    expect(() => zeta3.pow(0.5)).toThrow(/integer/);
    expect(() => zeta3.toRational()).toThrow(/not rational/);
    expect(() => zeta3.toBigInt()).toThrow(/not rational/);
    expect(() => Cyclotomic3.of(new Rational(1, 3)).toBigInt()).toThrow(/integer/);
    expect(() => new Cyclotomic3(0.5)).toThrow(/integer/);
    expect(() => new Cyclotomic3(2 ** 80)).toThrow(/integer/);
    expect(new Cyclotomic3(1).equals(new Cyclotomic3(1, 1))).toBe(false);
  });
});
