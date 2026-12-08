import type { IntegralMatrix, Matrix } from '../../../algebra/Matrix.js';
import type { Rational } from '../../../algebra/Rational.js';
import type { Permutation, Word } from '../../../coxeter/Coxeter.js';

/** A phase in Q/Z; integer inputs represent the identity torus coordinate. */
export type TorsionCoordinate = Rational | bigint | number;

/** Resource budget for enumerating distinct torus points, independently of Weyl-group order. */
export interface SemisimpleOrbitOptions {
  /** Maximum number of distinct points visited; defaults to 100,000. */
  readonly maximumElements?: number;
}

/** Resource budget for the finite algebraic fundamental group used in descent. */
export interface SemisimpleCentralizerOptions {
  /** Maximum number of fundamental-group candidates; defaults to 100,000. */
  readonly maximumComponents?: number;
}

/** A Weyl representative of a connected component, preserving the positive centralizer base. */
export interface SemisimpleComponent {
  /** Zero-based ambient simple-reflection word, multiplied in written order. */
  readonly word: Word;
  /** Full ambient character-lattice row action, including its action on the centralizer torus. */
  readonly matrix: Matrix;
  /** Action on all ambient roots, including those outside the connected centralizer. */
  readonly rootPermutation: Permutation;
}

/** Full integral character-lattice pullback; bigint input entries are evaluated exactly. */
export type TorusPullbackMatrix = IntegralMatrix;
