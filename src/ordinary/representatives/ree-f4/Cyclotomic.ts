import { integerInverse } from '../../../algebra/Matrix.js';
import type { Rational } from '../../../algebra/Rational.js';
import { pairing } from '../../../rootdata/semisimple/geometric/TorsionCoordinates.js';
import type { Fields } from '../Field.js';
import type { NaturalModel } from '../NaturalStrings.js';

function primes(n: bigint) {
  const factors: bigint[] = [];
  for (let d = 3n; d * d <= n; d += 2n) {
    if (n % d === 0n) {
      factors.push(d);
      while (n % d === 0n) {
        n /= d;
      }
    }
  }
  if (n > 1n) {
    factors.push(n);
  }
  return factors;
}

/** The three last regular tori have orders P6 and P12±. Adjoin a
 * root of Z²+Z+1 or Z⁴+Z+1 to F_(Q³). These remain irreducible
 * since the absolute degree of that coefficient field is odd.
 * No scalar or index is represented by a floating point Q^12. */
function extension(tower: Fields, order: bigint, d: number) {
  const E = tower.over(3),
    { add, mul } = E;
  const zero = () => Array<number>(d).fill(0);
  const one = zero();
  one[0] = 1;
  function product(x: number[], y: number[]) {
    const r = Array<number>(2 * d - 1).fill(0);
    for (let i = 0; i < d; i++) {
      if (x[i] === 0) {
        continue;
      }
      for (let j = 0; j < d; j++) {
        if (y[j] !== 0) {
          r[i + j] = add(r[i + j], mul(x[i], y[j]));
        }
      }
    }
    for (let i = 2 * d - 2; i >= d; i--) {
      r[i - d] = add(r[i - d], r[i]);
      r[i - d + 1] = add(r[i - d + 1], r[i]);
    }
    return r.slice(0, d);
  }
  function power(x: number[], n: bigint) {
    let a = one;
    while (n > 0n) {
      if (n % 2n === 1n) {
        a = product(a, x);
      }
      n /= 2n;
      if (n > 0n) {
        x = product(x, x);
      }
    }
    return a;
  }
  function isOne(x: number[]) {
    return x.every((v, i) => v === one[i]);
  }
  const size = BigInt(E.size) ** BigInt(d);
  const factors = primes(order);
  // The first projection of exact order in base-E digit order. The
  // coefficient subfield alone cannot contain the whole torus.
  function generator() {
    const digits = zero();
    digits[1] = 1;
    for (;;) {
      const g = power(digits, (size - 1n) / order);
      if (factors.every((p) => !isOne(power(g, order / p))) && isOne(power(g, order))) {
        return g;
      }
      let i = 0;
      while (i < d && digits[i] === E.size - 1) {
        digits[i++] = 0;
      }
      if (i === d) {
        throw new Error('Missing cyclotomic generator');
      }
      digits[i]++;
    }
  }
  const z = generator();
  function at(t: Rational) {
    const exponent = t.mul(order).toBigInt();
    return power(z, ((exponent % order) + order) % order);
  }
  return { zero, one, add, product, at };
}

/** Evaluate the complete weight spectrum in a compatible cyclic frame
 * for the selected torus. No choices are made separately for the weights. */
export function cyclotomicSpectrum(
  tower: Fields,
  model: NaturalModel,
  type: number,
  x: readonly Rational[],
) {
  const q = BigInt(tower.base.size),
    r = BigInt(Math.sqrt(2 * tower.base.size));
  let period = q * q - q + 1n,
    d = 2;
  if (type !== 16) {
    d = 4;
    period = q * q + q + 1n + BigInt(2 * type - 35) * r * (q + 1n);
  }
  const { zero, one, product, at, add } = extension(tower, period, d);
  const inverse = integerInverse(model.cartan);
  const e = [one, ...model.weights.map(() => zero())];
  for (const [i, w] of model.weights.entries()) {
    const v = at(
      pairing(
        inverse.map((row) => row.reduce((s, x, j) => s + x * w[j], 0)),
        x,
      ),
    );
    for (let j = i + 1; j > 0; j--) {
      e[j] = product(e[j - 1], v).map((t, k) => add(t, e[j][k]));
    }
  }
  if (e.some((a) => a[0] >= tower.base.size || a.slice(1).some((v) => v !== 0))) {
    throw new Error('Nonrational Ree spectrum');
  }
  return { period, e: e.map((a) => a[0]) };
}
