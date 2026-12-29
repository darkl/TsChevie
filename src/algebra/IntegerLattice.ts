import {
  bigIdentity,
  bigMultiply,
  freezeMatrix,
  bigInverse,
  toBig,
  toNumbers,
  transpose,
  validateMatrix,
  type BigMatrix,
  type Matrix,
  type IntegralMatrix,
} from './Matrix.js';
import { integer } from './Rational.js';

function swapRows(a: BigMatrix, i: number, j: number): void {
  [a[i], a[j]] = [a[j], a[i]];
}

function swapCols(a: BigMatrix, i: number, j: number): void {
  for (const row of a) {
    [row[i], row[j]] = [row[j], row[i]];
  }
}

function addRow(a: BigMatrix, i: number, j: number, q: bigint): void {
  a[i] = a[i].map((x, k) => x + q * a[j][k]);
}

function addCol(a: BigMatrix, i: number, j: number, q: bigint): void {
  for (const row of a) {
    row[i] += q * row[j];
  }
}

function floorDiv(a: bigint, b: bigint): bigint {
  const q = a / b;

  if (a % b < 0n) {
    return q - 1n;
  } else {
    return q;
  }
}

/**
 * Return integer unimodular U,V and diagonal D with U*A*V=D.
 * Diagonal entries are positive and divide the following entries. Track every row/column
 * operation in U/V: their full bases are needed for integral kernels and isogeny changes.
 * Input entries and all intermediate operations may use bigint; columns retains the width of an empty matrix.
 */
export function smithNormalForm(
  matrix: IntegralMatrix,
  columns: number = matrix[0]?.length ?? 0,
): { diagonal: BigMatrix; left: BigMatrix; right: BigMatrix; rank: number } {
  validateMatrix(matrix, columns);
  const a = toBig(matrix),
    u = bigIdentity(a.length),
    v = bigIdentity(columns);
  const rows = a.length;
  let rank = 0;

  for (let k = 0; k < Math.min(rows, columns); k++) {
    let pos: [number, number] | undefined;

    for (let i = k; i < rows; i++) {
      for (let j = k; j < columns; j++) {
        if (a[i][j] !== 0n) {
          if (!pos || abs(a[i][j]) < abs(a[pos[0]][pos[1]])) {
            pos = [i, j];
          }
        }
      }
    }

    if (!pos) {
      break;
    }

    swapRows(a, k, pos[0]);
    swapRows(u, k, pos[0]);
    swapCols(a, k, pos[1]);
    swapCols(v, k, pos[1]);

    while (true) {
      let changed = false;

      for (let i = k + 1; i < rows; i++) {
        if (a[i][k] !== 0n) {
          const q = -a[i][k] / a[k][k];
          addRow(a, i, k, q);
          addRow(u, i, k, q);

          if (a[i][k] !== 0n) {
            swapRows(a, i, k);
            swapRows(u, i, k);
          }

          changed = true;
          break;
        }
      }

      if (changed) {
        continue;
      }

      for (let j = k + 1; j < columns; j++) {
        if (a[k][j] !== 0n) {
          const q = -a[k][j] / a[k][k];
          addCol(a, j, k, q);
          addCol(v, j, k, q);

          if (a[k][j] !== 0n) {
            swapCols(a, j, k);
            swapCols(v, j, k);
          }

          changed = true;
          break;
        }
      }

      if (changed) {
        continue;
      }

      // A diagonal pivot is not yet Smith-normal unless it divides the untouched
      // submatrix. Add an offending row, then repeat Euclidean reduction to shrink it.
      let indivisible = -1;

      for (let i = k + 1; i < rows && indivisible < 0; i++) {
        for (let j = k + 1; j < columns; j++) {
          if (a[i][j] % a[k][k] !== 0n) {
            indivisible = i;
            break;
          }
        }
      }

      if (indivisible < 0) {
        break;
      }

      addRow(a, k, indivisible, 1n);
      addRow(u, k, indivisible, 1n);
    }

    if (a[k][k] < 0n) {
      a[k] = a[k].map((x) => -x);
      u[k] = u[k].map((x) => -x);
    }

    rank++;
  }

  return { diagonal: a, left: u, right: v, rank };
}

function abs(x: bigint): bigint {
  if (x < 0n) {
    return -x;
  } else {
    return x;
  }
}

/** Canonical row Hermite basis, with positive pivots and reduced entries above. */
export function rowHermite(
  matrix: IntegralMatrix,
  columns: number = matrix[0]?.length ?? 0,
): number[][] {
  validateMatrix(matrix, columns);

  return toNumbers(bigRowHermite(toBig(matrix), columns));
}

/** Internal exact basis for lattice orbits before conversion to public safe entries. */
export function bigRowHermite(matrix: readonly (readonly bigint[])[], columns: number): BigMatrix {
  const a = matrix.map((row) => [...row]);
  let k = 0;

  for (let col = 0; col < columns && k < a.length; col++) {
    const p = a.findIndex((row, i) => i >= k && row[col] !== 0n);

    if (p < 0) {
      continue;
    }

    swapRows(a, k, p);

    for (let i = k + 1; i < a.length; i++) {
      while (a[i][col] !== 0n) {
        addRow(a, i, k, -a[i][col] / a[k][col]);

        if (a[i][col] !== 0n) {
          swapRows(a, i, k);
        }
      }
    }

    if (a[k][col] < 0n) {
      a[k] = a[k].map((x) => -x);
    }

    for (let i = 0; i < k; i++) {
      addRow(a, i, k, -floorDiv(a[i][col], a[k][col]));
    }

    k++;
  }

  return a.slice(0, k);
}

/**
 * The abelian quotient Z^ambientRank/L: a free part plus cyclic torsion factors greater than one.
 */
export interface LatticeQuotient {
  readonly freeRank: number;
  readonly torsion: readonly bigint[];
}

/** A row sublattice of Z^ambientRank, retaining its integral embedding. */
export class IntegerLattice {
  /**
   * Canonical integral row Hermite basis of the embedded lattice.
   */
  readonly basis: Matrix;
  /**
   * Number of independent lattice generators after Hermite reduction.
   */
  readonly rank: number;
  /**
   * Number of coordinates in the containing integer lattice.
   */
  readonly ambientRank: number;
  /**
   * Free and finite cyclic factors of the ambient lattice modulo this lattice.
   */
  readonly quotient: LatticeQuotient;
  readonly #smith: ReturnType<typeof smithNormalForm>;

  /**
   * Construct the row span of integral generators in Z^ambientRank.
   * Dependent rows are reduced to a Hermite basis; the Smith quotient retains torsion.
   * Pass ambientRank for an empty lattice in a nonzero ambient space.
   * Numeric generators must be safe integers; bigint generators are reduced exactly.
   * @throws RangeError for inconsistent rows, unsafe numeric inputs or a reduced basis outside the safe-integer range.
   */
  constructor(generators: IntegralMatrix, ambientRank: number = generators[0]?.length ?? 0) {
    if (!Number.isSafeInteger(ambientRank) || ambientRank < 0) {
      throw new RangeError('Invalid lattice rank');
    }

    validateMatrix(generators, ambientRank);
    this.ambientRank = ambientRank;
    this.basis = freezeMatrix(rowHermite(generators, ambientRank));
    this.#smith = smithNormalForm(this.basis, ambientRank);
    this.rank = this.#smith.rank;
    this.quotient = Object.freeze({
      freeRank: ambientRank - this.rank,
      torsion: Object.freeze(
        Array.from({ length: this.rank }, (_, i) => this.#smith.diagonal[i][i]).filter(
          (x) => x > 1n,
        ),
      ),
    });
    Object.freeze(this);
  }

  /**
   * Test membership in the integral lattice using Smith coordinates.
   * @throws RangeError if vector has the wrong ambient length or nonintegral entries.
   */
  contains(vector: readonly number[]): boolean {
    if (vector.length !== this.ambientRank) {
      throw new RangeError('Incompatible lattice vector');
    }

    const transformed = bigMultiply([vector.map(integer)], this.#smith.right)[0];

    return transformed.every((x, i) =>
      i < this.rank ? x % this.#smith.diagonal[i][i] === 0n : x === 0n,
    );
  }

  /**
   * Return (Q*L) intersect Z^ambientRank, preserving the ambient embedding.
   * The saturated lattice has the same rank and rational span as this lattice.
   */
  saturation(): IntegerLattice {
    const basis = bigInverse(this.#smith.right).slice(0, this.rank);

    return new IntegerLattice(toNumbers(bigRowHermite(basis, this.ambientRank)), this.ambientRank);
  }
}

/**
 * Return the saturated row lattice {x in Z^columns : matrix*transpose(x)=0}.
 * In U*A*V=D, the trailing columns of V form its integral basis. Independent denominator
 * clearing of a rational nullspace would not in general give the full integer kernel.
 */
export function integerKernel(
  matrix: Matrix,
  columns: number = matrix[0]?.length ?? 0,
): IntegerLattice {
  const s = smithNormalForm(matrix, columns);
  const basis = bigRowHermite(transpose(s.right).slice(s.rank), columns);

  return new IntegerLattice(toNumbers(basis), columns);
}
