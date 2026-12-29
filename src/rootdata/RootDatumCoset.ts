// CHEVIE uses row vectors, and Frobenius acts by the INVERSE of phi.
// Adapted conventions: Chevie.jl src/Cosets.jl (MIT), Copyright (c) 2025
// Jean Michel and contributors. See LICENSES/Chevie.jl.txt.
import {
  equalMatrices,
  freezeMatrix,
  identity,
  integerInverse,
  matrixPower,
  multiply,
  rationalMultiply,
  rowTimes,
  transpose,
  validateMatrix,
  type Matrix,
} from '../algebra/Matrix.js';
import { Rational, integer, safeNumber } from '../algebra/Rational.js';
import { permutationOrder, permutationPower } from '../coxeter/WeylEnumeration.js';
import { verifiedCosetOrder, type RootDatumCosetOrigin } from './CosetOrder.js';
import { fixesCentralCharacters, rootRowPermutation } from './RootActions.js';
import { RootDatum } from './RootDatum.js';
import type { ReeFrobenius, ReeG2Frobenius } from './ReeFrobenius.js';

/**
 * A root datum and the normalized unscaled finite-order part of Frobenius.
 * F acts on character rows; the CHEVIE root-index operation uses the inverse of phi.
 */
export class RootDatumCoset {
  readonly #verified = true;
  /** Underlying root datum, retaining both integral lattices and all central directions. */
  readonly W: RootDatum;
  /** Positive-chamber representative, acting on row vectors in X. */
  readonly F: Matrix;
  /** Forward permutation of all roots induced by F; indices are zero based. */
  readonly phi: readonly number[];
  /**
   * Finite order of the normalized full ambient F, including its action on central directions.
   */
  readonly orderBigInt: bigint;

  /** Frobenius order as a safe number; use orderBigInt beyond that range. */
  get order(): number {
    return safeNumber(this.orderBigInt);
  }

  /**
   * Construct a root datum with an integral finite-order action on its character lattice.
   * The input is the unscaled part of Frobenius (no field-size q); it defaults to the identity.
   * Normalize the action by Weyl reflections so it preserves the positive chamber.
   * @throws RangeError if roots and paired coroots are not preserved, the matrix is not unimodular,
   * or an unrecognized central action exceeds the standalone 1024-step order search.
   * A verified ambient/power origin removes that search; actions fixing central characters use their root order.
   */
  constructor(W: RootDatum, input: Matrix = identity(W.rank), origin?: RootDatumCosetOrigin) {
    validateMatrix(input, W.rank);

    if (input.length !== W.rank) {
      throw new RangeError('Frobenius matrix must have the full ambient rank');
    }

    // This also verifies that the action is an automorphism of the integral lattice.
    const dualAction = transpose(integerInverse(input));
    if (
      origin !== undefined &&
      (!(origin.parent instanceof RootDatumCoset) || !(#verified in origin.parent))
    ) {
      throw new RangeError('An origin requires a certified parent RootDatumCoset');
    }
    const certifiedOrder = verifiedCosetOrder(W, input, origin);
    const original = rootRowPermutation(W.roots, input, 'Frobenius must preserve the roots'),
      dual = rootRowPermutation(
        W.coroots,
        dualAction,
        'Frobenius must preserve the paired coroots',
      );
    if (dual.some((r, i) => r !== original[i])) {
      throw new RangeError('Frobenius must preserve the paired coroots');
    }

    let f = input.map((row) => [...row]),
      p = original;

    for (let count = 0; ; count++) {
      const i = p.slice(0, W.semisimpleRank).findIndex((x) => x >= W.N);

      if (i < 0) {
        break;
      }

      if (count >= W.N) {
        throw new Error('Positive chamber normalization failed');
      }

      f = multiply(W.reflectionMatrices[i], f);
      // Prepending s_i to the row action sends r to p[s_i(r)]. The input
      // was already certified on both root lists and each s_i preserves them.
      p = W.generators[i].map((r) => p[r]);
    }

    this.W = W;
    this.F = freezeMatrix(f);
    this.phi = Object.freeze(p);
    if (certifiedOrder !== undefined) {
      this.orderBigInt = certifiedOrder(this.F);
    } else if (fixesCentralCharacters(W, this.F)) {
      this.orderBigInt = permutationOrder(this.phi);
    } else {
      let power = identity(W.rank),
        order = 0;
      do {
        if (order >= 1024) {
          throw new RangeError(
            'Frobenius must have finite order at most 1024 or a verified origin',
          );
        }
        power = multiply(power, f);
        order++;
      } while (!equalMatrices(power, identity(W.rank)));
      this.orderBigInt = BigInt(order);
    }
    Object.freeze(this);
  }

  /**
   * Return x * F^power for a row character in the full ambient lattice.
   * Negative powers are allowed; incompatible lengths or unsafe entries raise RangeError.
   */
  actCharacter(x: readonly number[], power: number | bigint = 1): number[] {
    return rowTimes(x, matrixPower(this.F, power));
  }

  /**
   * Return y * (F^-power)^transpose for a row cocharacter, preserving the root/coroot pairing.
   * Negative powers are allowed; incompatible lengths or unsafe entries raise RangeError.
   */
  actCocharacter(y: readonly number[], power: number | bigint = 1): number[] {
    return rowTimes(y, transpose(matrixPower(this.F, -integer(power))));
  }

  /**
   * Apply CHEVIE Frobenius to a root index: phi^(-power), not the forward root permutation.
   * Indices include positive and negative roots and are zero based.
   * @throws RangeError for an invalid root index or inexact numeric power.
   */
  frobeniusRoot(index: number, power: number | bigint = 1): number {
    if (!Number.isSafeInteger(index) || index < 0 || index >= this.phi.length) {
      throw new RangeError('Root index out of range');
    }

    return permutationPower(this.phi, -integer(power))[index];
  }
  /** Exact power of this normalized action on the same paired datum.
   * The verified power origin avoids any finite-order search. */
  power(exponent: number | bigint): RootDatumCoset {
    const k = integer(exponent);
    return new RootDatumCoset(this.W, matrixPower(this.F, k), {
      kind: 'power',
      parent: this,
      exponent: k,
    });
  }
}

/** Extend a diagram automorphism by the identity on the central subspace. */
export function diagramMatrix(W: RootDatum, permutation: readonly number[]): number[][] {
  const n = W.semisimpleRank;

  if (
    permutation.length !== n ||
    new Set(permutation).size !== n ||
    Array.from(permutation).some((i) => !Number.isSafeInteger(i) || i < 0 || i >= n)
  ) {
    throw new RangeError('Expected a permutation of the simple roots');
  }

  if (permutation.every((image, i) => image === i)) {
    return identity(W.rank);
  }

  // Fundamental coweights extract the simple-root coordinates of the
  // root-span projection. The remaining central character is fixed.
  const delta = W.simpleroots.map((r, i) =>
    r.map((x, j) => new Rational(BigInt(W.simpleroots[permutation[i]][j]) - BigInt(x))),
  );
  const correction = rationalMultiply(transpose(W.coweights), delta);

  return correction.map((row, i) =>
    row.map((x, j) => safeNumber(x.add(i === j ? 1 : 0).toBigInt())),
  );
}

/**
 * Construct a normalized root-datum coset from a diagram permutation or ambient matrix.
 * A flat array permutes zero-based simple roots and acts trivially on central directions.
 * A matrix specifies the full character-lattice action; omitting it gives the identity.
 * @throws RangeError if the action fails the integral paired-root or finite-order conditions.
 */
export function spets(W: RootDatum, action?: Matrix | readonly number[]): RootDatumCoset {
  if (action === undefined) {
    return new RootDatumCoset(W);
  }

  if (action.length === 0 || typeof action[0] === 'number') {
    return new RootDatumCoset(W, diagramMatrix(W, action as readonly number[]));
  }

  return new RootDatumCoset(W, action as Matrix);
}

/**
 * Compatibility alias for spets; accepts a simple-root permutation or full ambient action.
 */
export const reflection_coset = spets;

/**
 * Return a function (rootIndex, power=1) applying the inverse-root-permutation convention.
 * The result delegates to the normalized root-index operation and validates its indices and powers.
 * For a Ree isogeny, root multipliers are retained separately by pullback(Q).
 * @example Frobenius(rootdatum("3D4"))(0); // 3
 */
export function Frobenius(
  WF: RootDatumCoset | ReeFrobenius | ReeG2Frobenius,
): (root: number, power?: number) => number {
  return (root, power: number = 1) => WF.frobeniusRoot(root, power);
}
