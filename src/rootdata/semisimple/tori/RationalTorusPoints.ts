import { smithNormalForm } from '../../../algebra/IntegerLattice.js';
import type { Matrix } from '../../../algebra/Matrix.js';
import { Rational } from '../../../algebra/Rational.js';
import type { RootDatum } from '../../RootDatum.js';
import { SemisimpleElement } from '../geometric/SemisimpleElement.js';

interface FixedTorusLattice {
  readonly order: bigint;
  readonly diagonal: readonly bigint[];
  readonly left: readonly (readonly bigint[])[];
  readonly right: readonly (readonly bigint[])[];
}

/**
 * A rational torus is ker(qF-I) on Y tensor Q/Z. For U(qF-I)V=D,
 * its points are V D^-1 a modulo the ORIGINAL integral lattice, with
 * 0 <= a_i < D_ii. Bigint input retains large central/basis shears.
 */
export function fixedTorusLattice(F: Matrix, q: bigint): FixedTorusLattice {
  const matrix = F.map((row, i) => row.map((a, j) => q * BigInt(a) - BigInt(i === j)));
  const smith = smithNormalForm(matrix, F.length);
  if (smith.rank !== F.length) {
    throw new Error('A finite-field torus must have a full-rank qF-I lattice');
  }

  const diagonal = Array.from({ length: F.length }, (_, i) => smith.diagonal[i][i]);
  return {
    order: diagonal.reduce((product, d) => product * d, 1n),
    diagonal,
    left: smith.left,
    right: smith.right,
  };
}

/** Smith digits for the fixed torus, its translates and its dual, including rank zero. */
export function* torusDigits(
  diagonal: readonly bigint[],
): Generator<readonly bigint[], void, undefined> {
  const digits = Array<bigint>(diagonal.length).fill(0n);

  while (true) {
    yield digits.slice();

    let i = diagonal.length - 1;
    while (i >= 0) {
      digits[i]++;
      if (digits[i] < diagonal[i]) {
        break;
      }
      digits[i] = 0n;
      i--;
    }
    if (i < 0) {
      return;
    }
  }
}

/** Enumerate each Smith residue tuple once, keeping all coordinates exact. */
export function* fixedTorusPoints(
  W: RootDatum,
  lattice: FixedTorusLattice,
): Generator<SemisimpleElement, void, undefined> {
  for (const digits of torusDigits(lattice.diagonal)) {
    yield new SemisimpleElement(
      W,
      lattice.right.map((row) =>
        row.reduce(
          (sum, a, i) => sum.add(new Rational(a * digits[i], lattice.diagonal[i])),
          new Rational(0),
        ),
      ),
    );
  }
}
