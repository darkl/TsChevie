import { bigIdentity, transpose, type BigMatrix } from '../../../../algebra/Matrix.js';
import { integer } from '../Exact.js';
import {
  proper,
  read,
  apply,
  multiply,
  reduce,
  square,
  sign,
  type SpinMatrix,
  type SpinIsometry,
  type Sign,
} from './Forms.js';

/** An even vector product times a scalar. Over F_(p^f) give each v by f
 * successive rows β_i v for a single ordered field basis. A nonscalar
 * prime-field matrix represents multiplication by the indicated scalar. */
export interface SpinCliffordWord {
  readonly vectors: SpinMatrix;
  readonly scalar?: number | string | SpinMatrix;
}

/** A proper conjugator and two Clifford representatives.
 * For nonprime fields give the trace matrix in the basis of the words. */
export interface SpinCliffordInput extends SpinIsometry {
  readonly traceGram?: SpinMatrix;
  readonly reference: SpinCliffordWord;
  readonly actual: SpinCliffordWord;
}

type Element = BigMatrix;

function zero(a: Element): boolean {
  return a.every((row) => row.every((x) => x === 0n));
}

function inverse(a: BigMatrix, p: bigint): BigMatrix {
  const n = a.length;
  const unit = bigIdentity(n);
  const { rows, pivot } = reduce(
    a.map((r, i) => [...r, ...unit[i]]),
    p,
  );
  if (pivot[n - 1] !== n - 1) {
    throw new RangeError('Singular Clifford pairing or multiplication matrix');
  }
  return rows.map((r) => r.slice(n));
}

function scale(x: Element, c: bigint, p: bigint): Element {
  return x.map((row) => row.map((v) => (c * v) % p));
}

function subtract(x: Element, y: Element, p: bigint): Element {
  return x.map((r, i) => r.map((v, j) => (v - y[i][j]) % p));
}

function scalar(value: SpinCliffordWord['scalar'], f: number, p: bigint): Element {
  if (value !== undefined && typeof value === 'object') {
    return square(value, f, p);
  }
  return scale(bigIdentity(f), integer(value ?? 1), p);
}

// The scalar part of an even product is the signed sum over complete
// pairings by vw+wv=2(v,w). Compute its Pfaffian by skew elimination.
// Each nonzero entry acts by an invertible multiplication matrix.
function pfaffian(a: Element[][], p: bigint, f: number): Element {
  let result = bigIdentity(f);
  for (let i = 0; i < a.length; i += 2) {
    const j = i + 1;
    const pivot = a[i].findIndex((x, k) => k >= j && !zero(x));
    if (pivot < 0) {
      return scale(result, 0n, p);
    }
    if (pivot !== j) {
      [a[j], a[pivot]] = [a[pivot], a[j]];
      for (const row of a) {
        [row[j], row[pivot]] = [row[pivot], row[j]];
      }
      result = scale(result, -1n, p);
    }
    result = multiply(result, a[i][j], p);
    const inv = inverse(a[i][j], p);
    for (let k = j + 1; k < a.length; k++) {
      for (let l = k + 1; l < a.length; l++) {
        const delta = subtract(multiply(a[i][k], a[j][l], p), multiply(a[i][l], a[j][k], p), p);
        a[k][l] = subtract(a[k][l], multiply(inv, delta, p), p);
        a[l][k] = scale(a[k][l], -1n, p);
      }
    }
  }
  return result;
}

function traceMatrix(input: SpinCliffordInput, p: bigint, f: number): Element {
  if (f === 1 && input.traceGram === undefined) {
    return [[1n]];
  }
  if (input.traceGram === undefined) {
    throw new RangeError('Supply Tr(β_i β_j) for the basis of the Clifford words');
  }
  const trace = square(input.traceGram, f, p);
  if (!zero(subtract(trace, transpose(trace), p)) || sign(trace, p, f) !== 1) {
    throw new RangeError('Incompatible trace form of the field basis');
  }
  return trace;
}

// For V with rows β_i v, the (i,j) entry of VGWᵀ is Tr(β_i β_j (v,w)).
// Removing the trace form gives multiplication by (v,w), with no need
// for a primitive element or a choice of an irreducible polynomial.
function pairing(v: BigMatrix, w: BigMatrix, inverseTrace: BigMatrix, p: bigint): Element {
  const b = multiply(v, transpose(w), p);
  if (!zero(subtract(b, transpose(b), p))) {
    throw new RangeError('Use the same field basis for every Clifford vector');
  }
  return multiply(inverseTrace, b, p);
}

/** Determine spinor(h) and the central translate of actual relative to
 * h·reference·h⁻¹, verifying equality of the two vector projections.
 * The Clifford convention is v²=Q(v).
 * @throws RangeError for a singular reflection, different projections
 * or a ratio outside the order-two kernel. */
export function spinCliffordTransport(input: SpinCliffordInput): {
  readonly spinor: Sign;
  readonly lift: Sign;
} {
  const { p, f, n, gram, matrix, spinor } = proper(input);
  const trace = traceMatrix(input, p, f);
  const inverseTrace = inverse(trace, p);
  function blocks(x: SpinCliffordWord, transport: boolean) {
    const rows = read(x.vectors, n, p);
    if (rows.length % (2 * f) !== 0) {
      throw new RangeError('Use even Clifford products with a complete field basis');
    }
    const result: BigMatrix[] = [];
    for (let k = 0; k < rows.length; k += f) {
      const v = rows.slice(k, k + f);
      if (transport) {
        result.push(v.map((w) => apply(matrix, w, p)));
      } else {
        result.push(v);
      }
    }
    return result;
  }
  const left = blocks(input.actual, false);
  const right = blocks(input.reference, true);
  const vectors = [...left, ...right.reverse()];
  const pairs = vectors.map((v) => multiply(v, gram, p));
  let divisor = scalar(input.reference.scalar, f, p);
  inverse(divisor, p);
  let projection = bigIdentity(n);
  for (const [i, v] of vectors.entries()) {
    const norm = pairing(pairs[i], v, inverseTrace, p);
    if (zero(norm)) {
      throw new RangeError('A Clifford reflection vector must be anisotropic');
    }
    if (i >= left.length) {
      divisor = multiply(divisor, norm, p);
    }
    // Orthogonal projection to the F_q-line in restriction of scalars.
    const dual = multiply(inverse(multiply(trace, norm, p), p), pairs[i], p);
    const component = multiply(transpose(v), multiply(dual, projection, p), p);
    projection = subtract(projection, scale(component, 2n, p), p);
  }
  const unit = bigIdentity(n);
  if (!zero(subtract(projection, unit, p))) {
    throw new RangeError('The two Clifford projections disagree after transport');
  }
  const entries = pairs.map((v, i) =>
    vectors.map((w, j) => scale(pairing(v, w, inverseTrace, p), BigInt(Math.sign(j - i)), p)),
  );
  const value = multiply(scalar(input.actual.scalar, f, p), pfaffian(entries, p, f), p);
  for (const lift of [1, -1] as const) {
    if (zero(subtract(value, scale(divisor, BigInt(lift), p), p))) {
      return { spinor, lift };
    }
  }
  throw new RangeError('Incompatible Clifford normalization for the two lifts');
}
