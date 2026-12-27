// The exceptional F4 isogeny is transported from the symmetric CHEVIE frame.
// Chevie.jl src/Cosets.jl and tbl/weyl2f4.jl (MIT): Meinolf Geck, Jean Michel.
// Copyright (C) 1998-2001 The Chevie Team; Copyright (c) 2025 Jean Michel
// and contributors. See LICENSES/Chevie.jl.txt.
import { freezeMatrix, integerInverse, multiply, type Matrix } from '../algebra/Matrix.js';
import { integer } from '../algebra/Rational.js';
import { RootDatum, coxgroup } from './RootDatum.js';

/** Immutable exact integer character-lattice pullback; entries have unrestricted bigint precision. */
export type ReePullbackMatrix = readonly (readonly bigint[])[];

/** Validate Q=p^(2m+1) and recover t=p^m and m using exact integer division. */
export function fieldParameter(
  value: number | bigint,
  characteristic: 2 | 3,
): { readonly q: bigint; readonly t: bigint; readonly m: number } {
  const q = integer(value);
  const p = BigInt(characteristic);
  let rest = q;
  let t = 1n;
  let m = 0;

  while (rest > p && rest % (p * p) === 0n) {
    rest /= p * p;
    t *= p;
    m++;
  }

  if (rest !== p) {
    throw new RangeError(`Ree field size must be Q=${p}^(2m+1), with m a nonnegative integer`);
  }

  return { q, t, m };
}

/** Common geometry for the two integral Ree isogenies in paired root frames. */
abstract class ReeIsogeny<P extends 2 | 3> {
  /** Original semisimple integral datum, including its paired root frame. */
  readonly W: RootDatum;
  /** Defining characteristic of the exceptional isogeny. */
  readonly characteristic: P;
  /** Order of the normalized root permutation; the full pullback squares to QI. */
  readonly twistOrder: 2 = 2;
  /** Integral base pullback on ambient character rows, with J²=pI. */
  readonly J: Matrix;
  /** Reversal of the simple roots, in the caller's simple-root indices. */
  readonly simpleRootPermutation: readonly number[];
  /** Normalized forward permutation of all roots, after removing positive root multipliers. */
  readonly phi: readonly number[];
  /** Positive integer factors 1 or p, satisfying root[r]*J=rootMultipliers[r]*root[phi[r]]. */
  readonly rootMultipliers: readonly number[];

  protected constructor(W: RootDatum, p: P, type: 'G' | 'F', canonical: Matrix) {
    const component = W.components[0];
    const rank = canonical.length;

    if (
      W.rank !== rank ||
      W.components.length !== 1 ||
      component?.type !== type ||
      component.indices.length !== rank
    ) {
      throw new RangeError(`Ree Frobenius requires a semisimple ${type}${rank} root datum`);
    }

    this.characteristic = p;
    const basis = component.indices.map((i) => W.simpleroots[i]);
    this.W = W;
    this.J = freezeMatrix(multiply(multiply(integerInverse(basis), canonical), basis));

    const simple = Array<number>(rank);

    for (const [i, r] of component.indices.entries()) {
      simple[r] = component.indices[rank - 1 - i];
    }

    this.simpleRootPermutation = Object.freeze(simple);

    // Every crystallographic root maps to a root or p times a root. Retaining
    // this factor is essential: a permutation alone loses the inseparable part.
    const locate = new Map(W.roots.map((root, i) => [root.join(','), i]));
    const phi: number[] = [];
    const scales: number[] = [];

    for (const image of multiply(W.roots, this.J)) {
      let r = locate.get(image.join(','));
      let scale = 1;

      if (r === undefined && image.every((x) => x % p === 0)) {
        r = locate.get(image.map((x) => x / p).join(','));
        scale = p;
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
   * Return the full character-row pullback tJ for Q=pt², t=p^m and m≥0.
   * Pass the field size Q=p^(2m+1). CHEVIE's symmetric table parameter is v=sqrt(Q).
   * Every entry is an exact bigint, including fields beyond Number's safe range.
   * @throws RangeError unless Q is an odd positive power of p, or a number input is unsafe.
   */
  pullback(fieldSize: number | bigint): ReePullbackMatrix {
    const { t } = fieldParameter(fieldSize, this.characteristic);

    return Object.freeze(this.J.map((row) => Object.freeze(row.map((x) => BigInt(x) * t))));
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

/**
 * The exceptional characteristic-two F4 Frobenius isogeny, before choosing a field.
 * For Q=2t² and t=2^m, its character-row pullback is tJ and (tJ)²=QI.
 * J sends long simple roots to twice the reversed short roots and short roots
 * to the reversed long roots. This integral isogeny has its own type; ordinary
 * RootDatumCoset continues to describe unimodular finite-order automorphisms.
 */
export class ReeFrobenius extends ReeIsogeny<2> {
  /**
   * Transport the Ree isogeny to a paired integral F4 root basis; default is the adjoint datum.
   * Canonical simple roots are ordered long,long,short,short. Reordering or an
   * integral ambient basis change preserves the input datum and transports J.
   * @throws RangeError for another root system, a central-torus extension or an unsafe ambient matrix.
   * @example new ReeFrobenius().groupOrder(2); // 35942400n
   */
  constructor(W: RootDatum = coxgroup('F', 4)) {
    const canonical: Matrix = [
      [0, 0, 0, 2],
      [0, 0, 2, 0],
      [0, 1, 0, 0],
      [1, 0, 0, 0],
    ];
    super(W, 2, 'F', canonical);
  }

  /**
   * Return |²F₄(Q)|=Q¹²(Q⁶+1)(Q⁴−1)(Q³+1)(Q−1) as an exact bigint.
   * At Q=2 this is the full group of order 35,942,400, the index-two extension
   * of the Tits simple group of order 17,971,200.
   * @throws RangeError for an invalid Ree field size or unsafe number input.
   */
  groupOrder(fieldSize: number | bigint): bigint {
    const { q } = fieldParameter(fieldSize, this.characteristic);

    return q ** 12n * (q ** 6n + 1n) * (q ** 4n - 1n) * (q ** 3n + 1n) * (q - 1n);
  }
}

/**
 * Characteristic-three Ree isogeny of G₂. For Q=3t², t=3^m, the
 * character-row pullback tJ interchanges root lengths and squares to QI.
 */
export class ReeG2Frobenius extends ReeIsogeny<3> {
  /** Transport the long-first simple-root matrix [[0,3],[1,0]] to the given paired G₂ datum. */
  constructor(W: RootDatum = coxgroup('G', 2)) {
    super(W, 3, 'G', [
      [0, 3],
      [1, 0],
    ]);
  }

  /**
   * Order of the full fixed group ²G₂(Q), including the field automorphisms
   * of PSL₂(8) at Q=3.
   * @throws RangeError unless Q is a positive odd power of three.
   * @example rootdatum('2G2').groupOrder(3); // 1512n
   */
  groupOrder(fieldSize: number | bigint): bigint {
    const { q } = fieldParameter(fieldSize, this.characteristic);

    return q ** 3n * (q ** 3n + 1n) * (q - 1n);
  }
}
