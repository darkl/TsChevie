import { splitG2Field, type SplitG2Field } from './Parameters.js';
import type { G2ClassMark } from './Marks.js';

/** Exact arithmetic in the supplied root-coordinate field.
 * Use F_q for split coordinates or F_(q²) for the unitary long A₂.
 * A larger common field containing these subfields also works.
 */
export interface G2RootArithmetic<T> {
  readonly zero: T;
  readonly one: T;
  /** Equality of field elements. */
  equal(a: T, b: T): boolean;
  /** Field sum. */
  add(a: T, b: T): T;
  /** Field product. */
  multiply(a: T, b: T): T;
}

/** Root entries after rational conjugation, with short α and long β.
 * For the quadratic sign, A and B lie on β and 2α+β. For order three
 * they are u₁₂ and u₂₃ in the long A₂ with s=λI. For the bad-prime
 * regular trace use the normalized N X_α coordinates Z,P on β+α,β+pα.
 */
export type G2RootCoordinates<T> =
  | { readonly kind: 'involution' | 'subregular'; readonly A: T; readonly B: T }
  | { readonly kind: 'order3'; readonly A: T; readonly B: T; readonly lambda: T }
  | { readonly kind: 'regular'; readonly Z: T; readonly P: T };

/** Nonnegative integer power in the supplied field, including its extension fields. */
export function power<T>(f: G2RootArithmetic<T>, base: T, n: bigint): T {
  let value = f.one;
  while (n > 0n) {
    if (n % 2n === 1n) {
      value = f.multiply(value, base);
    }
    n /= 2n;
    if (n > 0n) {
      base = f.multiply(base, base);
    }
  }
  return value;
}

/** Absolute trace of P−Z in a rational field of degree f over F₂ or F₃. */
export function trace<T>(f: G2RootArithmetic<T>, p: 2 | 3, degree: number, Z: T, P: T): 0 | 1 | 2 {
  let term = P;
  for (let i = 1; i < p; i++) {
    term = f.add(term, Z);
  }
  let sum = f.zero;
  for (let i = 0; i < degree; i++) {
    sum = f.add(sum, term);
    term = power(f, term, BigInt(p));
  }

  if (f.equal(sum, f.zero)) {
    return 0;
  }
  if (f.equal(sum, f.one)) {
    return 1;
  }
  if (p === 3 && f.equal(sum, f.add(f.one, f.one))) {
    return 2;
  }
  throw new RangeError('Expected a regular unipotent trace in the prime field');
}

function cubic<T>(f: G2RootArithmetic<T>, q: bigint, A: T, B: T, lambda: T): 0 | 1 | 2 {
  if (f.equal(lambda, f.one) || !f.equal(power(f, lambda, 3n), f.one)) {
    throw new RangeError('The scalar λ must have order three');
  }
  let left = B,
    right = A;
  let n = (q - 1n) / 3n;
  if (q % 3n === 2n) {
    if (!f.equal(power(f, A, q), B) || !f.equal(power(f, B, q), A)) {
      throw new RangeError('Unitary upper entries must satisfy B=A^q and A=B^q');
    }
    // Swap the quotient to account for the negative unitary exponent.
    left = A;
    right = B;
    n = (q + 1n) / 3n;
  } else if (!f.equal(power(f, A, q), A) || !f.equal(power(f, B, q), B)) {
    throw new RangeError('Split upper entries must lie in the base field');
  }

  const value = power(f, left, n);
  let target = power(f, right, n);
  for (const j of [0, 1, 2] as const) {
    if (f.equal(value, target)) {
      return j;
    }
    target = f.multiply(target, lambda);
  }
  throw new RangeError('The long A₂ ratio has no compatible cubic mark');
}

/** Compute a Lang mark from the normalized coordinates of the three cyclic supports. */
export function rootMark<T>(
  field: SplitG2Field,
  size: number | bigint,
  f: G2RootArithmetic<T>,
  input: G2RootCoordinates<T>,
): G2ClassMark {
  const { q, characteristic: p, exponent } = splitG2Field(field, size);
  const rational = (x: T) => f.equal(power(f, x, q), x);
  if (input.kind === 'regular') {
    if ((p !== 2 && p !== 3) || !rational(input.Z) || !rational(input.P)) {
      throw new RangeError('Regular trace coordinates require rational entries at p=2 or 3');
    }
    return { kind: input.kind, trace: trace(f, p, exponent, input.Z, input.P) };
  }

  const { A, B } = input;
  if (f.equal(A, f.zero) || f.equal(B, f.zero)) {
    throw new RangeError('Both regular root entries must be nonzero');
  }
  if (input.kind === 'order3') {
    if (p === 3) {
      throw new RangeError('The mixed cubic series requires characteristic different from three');
    }
    return { kind: input.kind, exponent: cubic(f, q, A, B, input.lambda) };
  }

  if (p === 2 || (input.kind === 'subregular' && p !== 3) || !rational(A) || !rational(B)) {
    throw new RangeError(
      'Expected two rational entries on a quadratic support in odd characteristic',
    );
  }
  return { kind: input.kind, productSign: quadraticSign(f, q, f.multiply(A, B)) };
}

/** Quadratic sign of a nonzero base-field element in odd characteristic. */
export function quadraticSign<T>(f: G2RootArithmetic<T>, q: bigint, value: T): 1 | -1 {
  const sign = power(f, value, (q - 1n) / 2n);
  if (f.equal(sign, f.one)) {
    return 1;
  }
  if (f.equal(f.add(sign, f.one), f.zero)) {
    return -1;
  }
  throw new RangeError('The value has no compatible quadratic sign');
}
