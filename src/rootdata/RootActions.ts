import { multiply, type Matrix } from '../algebra/Matrix.js';

const rootPositions = new WeakMap<Matrix, ReadonlyMap<string, number>>();

/**
 * Convert a character-row action to indices in an immutable list of root rows.
 * The rows and matrix use the same full ambient X basis. This internal operation
 * checks closure of the selected roots; paired-root and Frobenius validation
 * remain the responsibility of the root-datum constructors. Each caller supplies
 * its existing invariant-error message. Only root positions are cached.
 */
export function rootRowPermutation(
  roots: Matrix,
  matrix: Matrix,
  message: string,
): readonly number[] {
  let positions = rootPositions.get(roots);

  if (positions === undefined) {
    positions = new Map(roots.map((root, i) => [root.join(','), i]));
    rootPositions.set(roots, positions);
  }

  return multiply(roots, matrix).map((root) => {
    const index = positions.get(root.join(','));

    if (index === undefined) {
      throw new Error(message);
    }

    return index;
  });
}
