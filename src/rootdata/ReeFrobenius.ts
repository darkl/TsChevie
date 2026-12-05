// The exceptional F4 isogeny is transported from the symmetric CHEVIE frame.
// Chevie.jl src/Cosets.jl and tbl/weyl2f4.jl (MIT): Meinolf Geck, Jean Michel.
// Copyright (C) 1998-2001 The Chevie Team; Copyright (c) 2025 Jean Michel
// and contributors. See LICENSES/Chevie.jl.txt.
import { freezeMatrix, integerInverse, multiply, type Matrix } from '../algebra/Matrix.js';
import { integer } from '../algebra/Rational.js';
import { RootDatum, coxgroup } from './RootDatum.js';

/** Immutable exact integer character-lattice pullback; entries have unrestricted bigint precision. */
export type ReePullbackMatrix = readonly (readonly bigint[])[];

function fieldParameter(value: number | bigint): { readonly q: bigint; readonly t: bigint } {
  const q = integer(value);
  let rest = q;
  let t = 1n;

  while (rest > 2n && rest % 4n === 0n) {
    rest /= 4n;
    t *= 2n;
  }

  if (rest !== 2n) {
    throw new RangeError('Ree F4 field size must be Q=2^(2m+1), with m a nonnegative integer');
  }

  return { q, t };
}

/**
 * The exceptional characteristic-two F4 Frobenius isogeny, before choosing a field.
 * For Q=2t² and t=2^m, its character-row pullback is tJ and (tJ)²=QI.
 * J sends long simple roots to twice the reversed short roots and short roots
 * to the reversed long roots. This integral isogeny has its own type; ordinary
 * RootDatumCoset continues to describe unimodular finite-order automorphisms.
 */
export class ReeFrobenius {
  /** Original semisimple integral F4 datum, including its paired root frame. */
  readonly W: RootDatum;
  /** Defining characteristic of the exceptional isogeny. */
  readonly characteristic: 2 = 2;
  /** Order of the normalized root permutation; the full pullback squares to QI. */
  readonly twistOrder: 2 = 2;
  /** Integral base pullback on ambient character rows, with J²=2I. */
  readonly J: Matrix;
  /** Reversal of the four simple roots, in the caller's simple-root indices. */
  readonly simpleRootPermutation: readonly number[];
  /** Normalized forward permutation of all 48 roots, after removing positive root multipliers. */
  readonly phi: readonly number[];
  /** Positive integer factors 1 or 2, satisfying root[r]*J=rootMultipliers[r]*root[phi[r]]. */
  readonly rootMultipliers: readonly number[];

  /**
   * Transport the Ree isogeny to a paired integral F4 root basis; default is the adjoint datum.
   * Canonical simple roots are ordered long,long,short,short. Reordering or an
   * integral ambient basis change preserves the input datum and transports J.
   * @throws RangeError for another root system, a central-torus extension or an unsafe ambient matrix.
   * @example new ReeFrobenius().groupOrder(2); // 35942400n
   */
  constructor(W: RootDatum = coxgroup('F', 4)) {
    const component = W.components[0];
    if (
      W.rank !== 4 ||
      W.components.length !== 1 ||
      component?.type !== 'F' ||
      component.indices.length !== 4
    ) {
      throw new RangeError('Ree Frobenius requires a semisimple rank-four F4 root datum');
    }

    const basis = component.indices.map((i) => W.simpleroots[i]);
    const canonical: Matrix = [
      [0, 0, 0, 2],
      [0, 0, 2, 0],
      [0, 1, 0, 0],
      [1, 0, 0, 0],
    ];
    this.W = W;
    this.J = freezeMatrix(multiply(multiply(integerInverse(basis), canonical), basis));

    const simple = Array<number>(4);

    for (const [i, r] of component.indices.entries()) {
      simple[r] = component.indices[3 - i];
    }

    this.simpleRootPermutation = Object.freeze(simple);

    // Every crystallographic root maps to a root or twice a root. Retaining
    // this factor is essential: a permutation alone loses the inseparable part.
    const locate = new Map(W.roots.map((root, i) => [root.join(','), i]));
    const phi: number[] = [];
    const scales: number[] = [];

    for (const image of multiply(W.roots, this.J)) {
      let r = locate.get(image.join(','));
      let scale = 1;

      if (r === undefined && image.every((x) => x % 2 === 0)) {
        r = locate.get(image.map((x) => x / 2).join(','));
        scale = 2;
      }

      if (r === undefined) {
        throw new RangeError(
          'Ree Frobenius must send each root to a positive integer multiple of a root',
        );
      }

      phi.push(r);
      scales.push(scale);
    }

    this.phi = Object.freeze(phi);
    this.rootMultipliers = Object.freeze(scales);
    Object.freeze(this);
  }

  /**
   * Return the full character-row pullback tJ for Q=2t², t=2^m and m≥0.
   * Pass the field size Q=2^(2m+1). CHEVIE's symmetric table parameter is v=sqrt(Q).
   * Every entry is an exact bigint, including fields beyond Number's safe range.
   * @throws RangeError unless Q is an odd positive power of 2, or a number input is unsafe.
   */
  pullback(fieldSize: number | bigint): ReePullbackMatrix {
    const { t } = fieldParameter(fieldSize);

    return Object.freeze(this.J.map((row) => Object.freeze(row.map((x) => BigInt(x) * t))));
  }

  /**
   * Return |²F₄(Q)|=Q¹²(Q⁶+1)(Q⁴−1)(Q³+1)(Q−1) as an exact bigint.
   * At Q=2 this is the full group of order 35,942,400, the index-two extension
   * of the Tits simple group of order 17,971,200.
   * @throws RangeError for an invalid Ree field size or unsafe number input.
   */
  groupOrder(fieldSize: number | bigint): bigint {
    const { q } = fieldParameter(fieldSize);

    return q ** 12n * (q ** 6n + 1n) * (q ** 4n - 1n) * (q ** 3n + 1n) * (q - 1n);
  }

  /**
   * Apply the inverse normalized root permutation phi^(-power) to a zero-based root index.
   * This records root directions; pullback(Q) separately retains their positive multipliers.
   * Negative integer powers are allowed for the normalized involution.
   * @throws RangeError for an invalid root index or a non-safe-integer power.
   */
  frobeniusRoot(index: number, power: number = 1): number {
    if (!Number.isSafeInteger(index) || index < 0 || index >= this.phi.length) {
      throw new RangeError('Root index out of range');
    }

    if (!Number.isSafeInteger(power)) {
      throw new RangeError('Frobenius power must be an integer');
    }

    if (power % 2 === 0) {
      return index;
    }

    return this.phi[index];
  }
}
