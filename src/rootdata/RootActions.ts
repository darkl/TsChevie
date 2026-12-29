import { bigMultiply, toBig, multiply, validateMatrix, type Matrix } from '../algebra/Matrix.js';
import { requireIndices } from '../coxeter/Inputs.js';
import type { RootDatum } from './RootDatum.js';

const rootPositions = new WeakMap<Matrix, ReadonlyMap<string, number>>();

/** Check the full lattice before either chamber reduction or based recognition.
 * Iterating the rows also rejects holes skipped by Array.every. */
export function validateLatticeAction(W: RootDatum, matrix: Matrix): void {
  if (!Array.isArray(matrix) || matrix.length !== W.rank) {
    throw new RangeError('Frobenius matrix must have the full ambient rank');
  }
  for (const row of matrix) {
    requireIndices(row, 'A character-lattice row');
  }
  validateMatrix(matrix, W.rank);
}

function positionsOf(roots: Matrix): ReadonlyMap<string, number> {
  let positions = rootPositions.get(roots);
  if (positions === undefined) {
    positions = new Map(roots.map((root, i) => [root.join(','), i]));
    rootPositions.set(roots, positions);
  }
  return positions;
}

/** Locate the ordered source simples and verify their paired coroots in
 * the very same ambient lattices. No abstract type identification suffices. */
export function pairedRootIndices(parent: RootDatum, source: RootDatum): readonly number[] {
  if (source.rank !== parent.rank) {
    throw new RangeError('An embedded subsystem must retain the full ambient lattice rank');
  }
  const positions = positionsOf(parent.roots);
  return Object.freeze(
    source.simpleroots.map((root, s) => {
      const i = positions.get(root.join(','));
      if (i === undefined || !parent.coroots[i].every((x, j) => x === source.simplecoroots[s][j])) {
        throw new RangeError('Subsystem roots and paired coroots must be embedded in the parent');
      }
      return i;
    }),
  );
}

/**
 * Convert a character-row action to indices in an immutable list of root rows.
 * Rows use the full X or Y basis of the supplied action. The paired
 * permutation is checked separately. Only immutable row positions are cached.
 */
export function rootRowPermutation(
  roots: Matrix,
  matrix: Matrix,
  message: string,
): readonly number[] {
  const positions = positionsOf(roots);
  return multiply(roots, matrix).map((root) => {
    const index = positions.get(root.join(','));

    if (index === undefined) {
      throw new RangeError(message);
    }

    return index;
  });
}

/** Test the actual rational central subspace on its integral basis.
 * Keep products in bigint even for a nontrivial action in a sheared basis. */
export function fixesCentralCharacters(W: RootDatum, matrix: Matrix): boolean {
  if (W.rank === W.semisimpleRank) {
    return true;
  }
  const basis = toBig(W.centralCharacters.basis);
  return bigMultiply(basis, toBig(matrix)).every((row, i) =>
    row.every((x, j) => x === basis[i][j]),
  );
}
