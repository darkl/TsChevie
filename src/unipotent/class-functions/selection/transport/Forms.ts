import { primePower } from '../../../../algebra/FiniteField.js';
import { bigIdentity, transpose, type BigMatrix } from '../../../../algebra/Matrix.js';
import { modularInverse } from '../../../../algebra/Rational.js';
import { integer } from '../Exact.js';

export type Sign = 1 | -1;
type Scalar = number | string;
type Vector = readonly bigint[];
export type Rows = readonly Vector[];

/** Entries in the prime field. Use decimal strings outside the safe integer range. */
export type SpinMatrix = readonly (readonly Scalar[])[];

/** Endomorphism on columns. For q=p^f use the f-fold restriction of scalars over F_p. */
export interface SpinLinearMap {
  readonly fieldSize: Scalar;
  readonly matrix: SpinMatrix;
}

/** Symmetric Gram matrix for Q(x)=xᵗGx, half the polar form.
 * At q=p^f supply Tr(Q) in a common prime-field basis. */
export interface SpinQuadraticSpace {
  readonly fieldSize: Scalar;
  readonly gram: SpinMatrix;
}

/** A proper isometry over the indicated odd field. */
export interface SpinIsometry extends SpinLinearMap, SpinQuadraticSpace {}

/** Give the operator on one fixed eigenspace after removing its scalar. */
export type SpinJordanInput = SpinQuadraticSpace & SpinJordanOperator;

/** A unipotent isometry or its skew Cayley transform on a marked space. */
export type SpinJordanOperator =
  | { readonly cayley: SpinMatrix }
  | { readonly unipotent: SpinMatrix };

/** Ordered bases of two maximal totally isotropic spaces in split even dimension.
 * Each row records the coordinates of one basis vector. */
export interface SpinIsotropicBases extends SpinQuadraticSpace {
  readonly reference: SpinMatrix;
  readonly image: SpinMatrix;
}

export function field(size: Scalar) {
  const { characteristic: p, exponent: f } = primePower(integer(size));
  if (p === 2n) {
    throw new RangeError('Quadratic transports require an odd field');
  }
  return { p, f };
}

function residue(x: bigint, p: bigint): bigint {
  return ((x % p) + p) % p;
}

export function read(matrix: SpinMatrix, n: number, p: bigint): bigint[][] {
  if (matrix.some((v) => v.length !== n)) {
    throw new RangeError('Wrong dimension in the marked vector frame');
  }
  return matrix.map((v) => v.map((x) => residue(integer(x), p)));
}

export function square(matrix: SpinMatrix, n: number, p: bigint) {
  if (matrix.length !== n) {
    throw new RangeError('Supply a square matrix in the given basis');
  }
  return read(matrix, n, p);
}

export function dot(a: Vector, b: Vector, p: bigint): bigint {
  return residue(
    a.reduce((s, x, i) => s + x * b[i], 0n),
    p,
  );
}

export function apply(matrix: Rows, v: Vector, p: bigint): bigint[] {
  return matrix.map((row) => dot(row, v, p));
}

export function multiply(a: Rows, b: Rows, p: bigint): bigint[][] {
  const columns = transpose(b);
  return a.map((row) => apply(columns, row, p));
}

export function reduce(a: Rows, p: bigint) {
  const rows = a.map((row) => row.slice());
  const pivot: number[] = [];
  let det = 1n;
  for (let j = 0; j < (a[0]?.length ?? 0); j++) {
    const k = pivot.length;
    const i = rows.findIndex((r, h) => h >= k && r[j] !== 0n);
    if (i === -1) {
      continue;
    }
    if (i !== k) {
      [rows[k], rows[i]] = [rows[i], rows[k]];
      det = -det;
    }
    pivot.push(j);
    const u = rows[k][j];
    det = (det * u) % p;
    const scale = modularInverse(u, p);
    rows[k] = rows[k].map((x) => (x * scale) % p);
    for (const [h, row] of rows.entries()) {
      if (h !== k && row[j] !== 0n) {
        rows[h] = row.map((x, t) => residue(x - row[j] * rows[k][t], p));
      }
    }
  }
  return { rows, pivot, det: residue(det, p) };
}

export function zero(a: Rows): boolean {
  return a.every((row) => row.every((x) => x === 0n));
}

export function inverse(a: Rows, p: bigint): BigMatrix {
  const n = a.length;
  const unit = bigIdentity(n);
  const { rows, pivot } = reduce(
    a.map((r, i) => [...r, ...unit[i]]),
    p,
  );
  if (pivot[n - 1] !== n - 1) {
    throw new RangeError('Singular pairing or multiplication matrix');
  }
  return rows.map((r) => r.slice(n));
}

export function scale(x: Rows, c: bigint, p: bigint): BigMatrix {
  return x.map((row) => row.map((v) => residue(c * v, p)));
}

export function subtract(x: Rows, y: Rows, p: bigint): BigMatrix {
  return x.map((r, i) => r.map((v, j) => residue(v - y[i][j], p)));
}

function determinant(a: Rows, p: bigint): bigint {
  const { pivot, det } = reduce(a, p);
  if (pivot.length !== a.length) {
    throw new RangeError('Expected a nonsingular form or transporter');
  }
  return det;
}

function quadratic(x: bigint, p: bigint): Sign {
  let y = 1n;
  for (let k = (p - 1n) / 2n; k > 0n; k /= 2n) {
    if (k % 2n !== 0n) {
      y = (y * x) % p;
    }
    x = (x * x) % p;
  }
  if (y === 1n) {
    return 1;
  }
  return -1;
}

function dimension(n: number, f: number): number {
  if (n % f !== 0) {
    throw new RangeError('Use the complete restriction of scalars of an F_q space');
  }
  return n / f;
}

// The discriminant of the trace pairing is nonsquare in even extension
// degree. A rank-r form contributes r copies in addition to Norm(det G).
export function sign(a: Rows, p: bigint, f: number): Sign {
  const rank = dimension(a.length, f);
  const correction = (-1) ** (rank * (f - 1));
  return (correction * quadratic(determinant(a, p), p)) as Sign;
}

export function space(input: SpinQuadraticSpace, alternating: boolean = false) {
  const { p, f } = field(input.fieldSize);
  const n = input.gram.length;
  const rank = dimension(n, f);
  const gram = square(input.gram, n, p);
  if (alternating) {
    if (n === 0 || gram.some((r, i) => r.some((v, j) => (v + gram[j][i]) % p !== 0n))) {
      throw new RangeError('Expected a nonempty alternating Gram matrix');
    }
  } else if (n === 0 || gram.some((r, i) => r.some((v, j) => v !== gram[j][i]))) {
    throw new RangeError('Expected a nonempty symmetric Gram matrix');
  }
  determinant(gram, p);
  return { p, f, n, rank, gram };
}

/** Quadratic determinant mark of a full linear or unitary transporter.
 * For GL the prime-field determinant is the norm of the F_q determinant.
 * For U supply the isometry of the underlying quadratic form h(x,x)
 * over F_q. On one Hermitian line, multiplication by a/ā is the product
 * of the two reflections at a and 1. Its spinor norm is Norm(a), whose
 * quadratic sign is (a/ā)^((q+1)/2). Line isometries generate U. */
export function spinDeterminantSign(input: SpinLinearMap | SpinIsometry): Sign {
  const { p, f } = field(input.fieldSize);
  const n = input.matrix.length;
  const rank = dimension(n, f);
  if ('gram' in input) {
    if (rank % 2 !== 0) {
      throw new RangeError('Use the underlying quadratic space of a Hermitian isometry');
    }
    return spinorNorm(input);
  }
  return quadratic(determinant(square(input.matrix, n, p), p), p);
}

export function proper(input: SpinIsometry) {
  const { p, f, n, gram } = space(input);
  const matrix = square(input.matrix, n, p);
  const test = multiply(transpose(matrix), multiply(gram, matrix, p), p);
  if (test.some((r, i) => r.some((v, j) => v !== gram[i][j]))) {
    throw new RangeError('The transporter must be an isometry of the marked space');
  }
  const difference = matrix.map((r, i) => r.map((v, j) => residue(BigInt(i === j) - v, p)));
  const { pivot } = reduce(difference, p);
  if (dimension(pivot.length, f) % 2 !== 0) {
    throw new RangeError('The isometry must be proper');
  }
  // Wall form [ (1−g)x, (1−g)y ] = B((1−g)x,y).
  // The pivot columns of 1−g give a basis even in the presence of −1.
  const wall = pivot.map((i) =>
    pivot.map(
      (j) =>
        (2n *
          dot(
            difference.map((r) => r[i]),
            gram[j],
            p,
          )) %
        p,
    ),
  );
  return { p, f, n, matrix, gram, spinor: sign(wall, p, f) };
}

/** Quadratic spinor norm of a proper transporter, with no choice of a
 * factorization into reflections. Valid also on the −1 primary.
 * @throws RangeError for an improper or nonisometric transporter. */
export function spinorNorm(input: SpinIsometry): Sign {
  return proper(input).spinor;
}

/** Compare maximal isotropic families by the codimension of the intersection. */
export function spinMaximalFamily(input: SpinIsotropicBases): Sign {
  const { p, f, n, rank, gram } = space(input);
  function basis(rows: SpinMatrix) {
    const a = read(rows, n, p);
    if (
      rank % 2 !== 0 ||
      2 * a.length !== n ||
      reduce(a, p).pivot.length !== a.length ||
      multiply(multiply(a, gram, p), transpose(a), p).some((r) => r.some((x) => x !== 0n))
    ) {
      throw new RangeError('Supply a basis of a maximal totally isotropic space');
    }
    return a;
  }
  const both = [...basis(input.reference), ...basis(input.image)];
  const codimension = dimension(reduce(both, p).pivot.length - n / 2, f);
  return ((-1) ** codimension) as Sign;
}

export function operator(input: SpinJordanOperator, n: number, p: bigint): bigint[][] {
  if ('cayley' in input) {
    if ('unipotent' in input) {
      throw new RangeError('Supply just one Jordan operator');
    }
    return square(input.cayley, n, p);
  }
  // Solve (u+1)L=u−1, without any Jordan-basis choices.
  const u = square(input.unipotent, n, p);
  const system = u.map((r, i) => [
    ...r.map((v, j) => (v + BigInt(i === j)) % p),
    ...r.map((v, j) => residue(v - BigInt(i === j), p)),
  ]);
  const { rows, pivot } = reduce(system, p);
  if (pivot[n - 1] !== n - 1) {
    throw new RangeError('The Cayley denominator must be invertible');
  }
  return rows.map((row) => row.slice(n));
}

export function kernel(a: Rows, p: bigint): bigint[][] {
  const { rows, pivot } = reduce(a, p);
  const basis: bigint[][] = [];
  for (const [i, e] of bigIdentity(a[0].length).entries()) {
    if (!pivot.includes(i)) {
      for (const [j, k] of pivot.entries()) {
        e[k] = residue(-rows[j][i], p);
      }
      basis.push(e);
    }
  }
  return basis;
}

/** Recover the Jordan partition and primitive Cayley determinants on one
 * fixed space. Restrict B(x,L^(r−1)y)/2 to ker L^r and factor out its
 * radical. The quotient is the multiplicity space of length r.
 * @throws RangeError unless L is skew adjoint and nilpotent. */
export function spinCayleyClass(input: SpinJordanInput): {
  readonly partition: readonly number[];
  readonly signs: readonly Sign[];
} {
  return primitiveClass(input, false);
}

/** Symplectic Jordan space in a common pinned frame. Use the trace of
 * the alternating pairing at a nonprime field. */
export type SymplecticJordanInput = SpinJordanOperator & {
  readonly fieldSize: number | string;
  readonly gram: SpinMatrix;
};

/** Signs of B(L^(j−1)x,y) on the nonzero symmetric primitive
 * quotients, in decreasing order of distinct lengths. */
export function primitiveClass(
  input: SpinJordanInput | SymplecticJordanInput,
  alternating: boolean,
) {
  const { p, f, n, rank, gram } = space(input, alternating);
  const L = operator(input, n, p);
  const skew = multiply(gram, L, p);
  const symmetry = BigInt(1 - 2 * Number(alternating));
  if (skew.some((r, i) => r.some((v, j) => (v + symmetry * skew[j][i]) % p !== 0n))) {
    throw new RangeError('The Cayley operator must be skew adjoint');
  }
  let power = bigIdentity(n);
  const partition: number[] = [];
  const signs: Sign[] = [];
  for (let length = 1; length <= rank; length++) {
    const previous = power;
    power = multiply(power, L, p);
    const K = kernel(power, p);
    if (K.length === 0) {
      break;
    }
    // Columns come from K, so transpose the first variable after
    // applying L^(length−1). This fixes the alternating-space sign.
    const columns = transpose(K);
    const restriction = multiply(
      transpose(multiply(previous, columns, p)),
      multiply(gram, columns, p),
      p,
    );
    const { pivot } = reduce(restriction, p);
    const m = dimension(pivot.length, f);
    if (m !== 0) {
      if ((length % 2 === 0) === alternating) {
        const primitive = pivot.map((i) => pivot.map((j) => restriction[i][j]));
        signs.unshift(sign(primitive, p, f));
      } else if (m % 2 !== 0) {
        throw new RangeError('Alternating primitive spaces must have even multiplicity');
      }
      partition.unshift(...Array<number>(m).fill(length));
    }
    if (K.length === n) {
      return { partition, signs };
    }
  }
  throw new RangeError('The Cayley operator must be nilpotent');
}
