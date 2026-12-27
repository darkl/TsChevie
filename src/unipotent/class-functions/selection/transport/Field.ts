import { bigIdentity, transpose, type BigMatrix } from '../../../../algebra/Matrix.js';
import {
  apply,
  multiply,
  inverse,
  reduce,
  square,
  sign,
  space,
  subtract,
  zero,
  type SpinMatrix,
  type SpinQuadraticSpace,
} from './Forms.js';

/** Multiplication by a field generator on the restricted space. An
 * extension field needs this action when constructing an isometry. */
export interface SpinFieldSpace extends SpinQuadraticSpace {
  readonly generator?: SpinMatrix;
}

export function power(base: BigMatrix, k: bigint, p: bigint): BigMatrix {
  let result = bigIdentity(base.length);
  while (k > 0n) {
    if (k % 2n !== 0n) {
      result = multiply(result, base, p);
    }
    k /= 2n;
    if (k > 0n) {
      base = multiply(base, base, p);
    }
  }
  return result;
}

function same(a: BigMatrix, b: BigMatrix, p: bigint): boolean {
  return zero(subtract(a, b, p));
}

function linearCombination(
  basis: readonly BigMatrix[],
  c: readonly bigint[],
  p: bigint,
): BigMatrix {
  return basis[0].map((r, i) =>
    r.map((_, j) => basis.reduce((s, b, k) => s + b[i][j] * c[k], 0n) % p),
  );
}

// The cyclic span of one nonzero vector gives the power basis. Verify
// a common minimal polynomial and that its factors all have degree f.
function scalarAction(input: SpinFieldSpace, s: ReturnType<typeof space>) {
  const { p, f, n, gram } = s;
  const id = bigIdentity(n);
  if (f === 1) {
    if (input.generator !== undefined) {
      throw new RangeError('Omit the field generator over a prime field');
    }
    return { alpha: [[1n]], powers: [id] };
  }
  if (input.generator === undefined) {
    throw new RangeError('Supply multiplication by a field generator');
  }
  const C = square(input.generator, n, p);
  const adj = multiply(gram, C, p);
  if (!same(adj, transpose(adj), p)) {
    throw new RangeError('The field generator must be self-adjoint');
  }
  const powers = [id];
  for (let i = 1; i < f; i++) {
    powers.push(multiply(C, powers[i - 1], p));
  }
  const rows = powers.map((b) => b.map((row) => row[0]));
  const { pivot } = reduce(rows, p);
  if (pivot.length !== f) {
    throw new RangeError('The scalar is not a field generator');
  }
  const X = multiply(C, powers[f - 1], p);
  const coordinates = pivot.map((i) => rows.map((r) => r[i]));
  const c = apply(
    inverse(coordinates, p),
    pivot.map((i) => X[i][0]),
    p,
  );
  if (!same(linearCombination(powers, c, p), X, p)) {
    throw new RangeError('Inconsistent field generator on the summands');
  }
  const alpha = c.map((x, i) => [
    ...Array.from({ length: f - 1 }, (_, j) => BigInt(i === j + 1)),
    x,
  ]);
  let a = alpha;
  for (let i = 1; i <= f; i++) {
    a = power(a, p, p);
    if (i < f && f % i === 0 && reduce(subtract(a, alpha, p), p).pivot.length !== f) {
      throw new RangeError('Reducible generator polynomial');
    }
  }
  if (!same(a, alpha, p)) {
    throw new RangeError('Wrong field generator degree');
  }
  return { alpha, powers };
}

/** A certified restriction of scalars and its local power basis. */
export function markedField(input: SpinFieldSpace) {
  const s = space(input);
  const { p, f } = s;
  const { alpha, powers } = scalarAction(input, s);
  function line(x: readonly bigint[]) {
    return powers.map((a) => apply(a, x, p));
  }
  function linear(h: BigMatrix) {
    if (f > 1 && !same(multiply(h, powers[1], p), multiply(powers[1], h, p), p)) {
      throw new RangeError('The map must be linear over the selected field');
    }
  }
  function scalar(h: BigMatrix) {
    const x = line(bigIdentity(s.n)[0]);
    const { pivot } = reduce(x, p);
    const columns = pivot.map((i) => x.map((r) => r[i]));
    const c = apply(
      inverse(columns, p),
      pivot.map((i) => h[i][0]),
      p,
    );
    if (!same(h, linearCombination(powers, c, p), p)) {
      throw new RangeError('Expected a similitude with a scalar multiplier');
    }
    return multiply(
      inverse(columns, p),
      multiply(h, transpose(x), p).filter((_, i) => pivot.includes(i)),
      p,
    );
  }
  function nonsquareScalar(): BigMatrix {
    const coefficients = nonsquare(alpha, p).map((row) => row[0]);
    return linearCombination(powers, coefficients, p);
  }
  return { ...s, alpha, line, linear, scalar, nonsquareScalar };
}

// Find a nonsquare in the power basis. In even degree every nonzero
// prime-field scalar is square, so skip that entire subfield.
function nonsquare(alpha: BigMatrix, p: bigint): BigMatrix {
  const f = alpha.length;
  const basis = [bigIdentity(f)];
  for (let i = 1; i < f; i++) {
    basis.push(multiply(basis[i - 1], alpha, p));
  }
  let start = 2n;
  if (f % 2 === 0) {
    start = p;
  }
  const q = p ** BigInt(f);
  for (let i = start; i < q; i++) {
    let r = i;
    const a = linearCombination(
      basis,
      basis.map(() => {
        const d = r % p;
        r /= p;
        return d;
      }),
      p,
    );
    if (sign(a, p, 1) === -1) {
      return a;
    }
  }
  throw new Error('The quadratic character must be nontrivial');
}

// Tonelli–Shanks in the f by f multiplication matrices. Only the
// ratio of two primitive pairings is needed, so no field logarithms.
export function fieldRoot(x: BigMatrix, alpha: BigMatrix, p: bigint): BigMatrix {
  const f = alpha.length;
  const id = bigIdentity(f);
  if (same(x, id, p)) {
    return id;
  }
  let d = p ** BigInt(f) - 1n,
    m = 0;
  while (d % 2n === 0n) {
    d /= 2n;
    m++;
  }
  let root = power(x, (d + 1n) / 2n, p),
    t = power(x, d, p);
  if (same(t, id, p)) {
    return root;
  }
  let g = power(nonsquare(alpha, p), d, p);
  while (!same(t, id, p)) {
    let k = 1;
    let u = multiply(t, t, p);
    while (k < m && !same(u, id, p)) {
      u = multiply(u, u, p);
      k++;
    }
    if (k >= m) {
      throw new RangeError('Distinct quadratic classes on the primitive lines');
    }
    const b = power(g, 2n ** BigInt(m - k - 1), p);
    root = multiply(root, b, p);
    g = multiply(b, b, p);
    t = multiply(t, g, p);
    m = k;
  }
  return root;
}
