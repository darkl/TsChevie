import assert from 'node:assert/strict';
import { Cyclotomic3, CyclotomicLaurentPolynomial as P, Rational } from 'tschevie';
import type { CubicCoordinate, RawPolynomial } from './ParityInput.ts';
import { readCubicArithmetic } from './ParityInput.ts';
const records = readCubicArithmetic(process.argv[2]);
const fraction = (s: string) => {
  const [n, d = '1'] = s.split('/');
  return new Rational(BigInt(n), BigInt(d));
};
const scalar = (x: CubicCoordinate) => new Cyclotomic3(fraction(x.a), fraction(x.b));
const polynomial = (p: RawPolynomial<CubicCoordinate>) =>
  new P(p.coefficients.map(scalar), p.valuation);
let scalarCases = 0,
  polynomialCases = 0,
  checks = 0;
for (const row of records) {
  if (row.kind === 'scalar') {
    scalarCases++;
    const x = scalar(row.x),
      y = scalar(row.y);
    assert.deepEqual(x.toJSON(), row.x);
    assert.deepEqual(y.toJSON(), row.y);
    for (const [key, value] of [
      ['sum', x.add(y)],
      ['difference', x.sub(y)],
      ['product', x.mul(y)],
      ['conjugate', x.conjugate()],
      ['norm', Cyclotomic3.of(x.norm())],
      ['power', x.pow(5)],
    ] as const) {
      assert.deepEqual(value.toJSON(), row[key], `Q(zeta3) ${key}`);
      checks++;
    }
    if (row.quotient) {
      assert.deepEqual(x.div(y).toJSON(), row.quotient);
      checks++;
    }
    if (row.inversePower) {
      assert.deepEqual(x.pow(-3).toJSON(), row.inversePower);
      checks++;
    }
  } else {
    assert.equal(row.kind, 'polynomial');
    polynomialCases++;
    const x = polynomial(row.x),
      y = polynomial(row.y);
    assert.deepEqual(x.toJSON(), row.x);
    assert.deepEqual(y.toJSON(), row.y);
    for (const [key, value] of [
      ['sum', x.add(y)],
      ['difference', x.sub(y)],
      ['product', x.mul(y)],
      ['quotient', x.mul(y).divExact(y)],
      ['conjugate', x.conjugate()],
      ['power', x.pow(3)],
    ] as const) {
      assert.deepEqual(value.toJSON(), row[key], `Q(zeta3)[q,q^-1] ${key}`);
      checks++;
    }
    assert.deepEqual(x.evaluate(BigInt(row.point)).toJSON(), row.evaluation);
    checks++;
  }
}
assert.equal(scalarCases, 64);
assert.equal(polynomialCases, 8);
console.log(
  `Pinned CHEVIE cyclotomic arithmetic passed: ${scalarCases} scalar cases, ${polynomialCases} Laurent cases, ${checks} exact operations through the installed package`,
);
