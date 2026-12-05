import { integer } from '../algebra/Rational.js';
import { identity } from '../algebra/Matrix.js';
import { RootDatum } from './RootDatum.js';
import { RootDatumCoset } from './RootDatumCoset.js';
import { ReeFrobenius, type ReePullbackMatrix } from './ReeFrobenius.js';

/** A factor whose lattice and Frobenius are independently specified. */
export type RootDatumFactor = RootDatum | RootDatumCoset | ReeFrobenius;

/**
 * An explicit product of integral root data with factor-preserving Frobenius.
 * Each ordinary factor has pullback qF; a Ree factor has its own integral tJ.
 * This keeps mixed exceptional/ordinary products separate from ordinary finite-order cosets.
 */
export class RootDatumProduct {
  /** Ordered, flattened factors; their character lattices form an integral direct sum. */
  readonly factors: readonly RootDatumFactor[];
  /** Block-diagonal paired datum, retaining all central-torus directions. */
  readonly W: RootDatum;

  /**
   * Flatten nested explicit products and retain the exact original factor inputs.
   * @throws RangeError for an empty list or an input without a supported root-data Frobenius.
   */
  constructor(factors: readonly (RootDatumFactor | RootDatumProduct)[]) {
    const flat = factors.flatMap((f) => {
      if (f instanceof RootDatumProduct) {
        return [...f.factors];
      }

      if (!(f instanceof RootDatum || f instanceof RootDatumCoset || f instanceof ReeFrobenius)) {
        throw new RangeError(
          'Direct products require integral root data or supported Frobenius factors',
        );
      }

      return [f];
    });

    if (flat.length === 0) {
      throw new RangeError('A root datum product requires at least one factor');
    }

    this.factors = Object.freeze(flat);
    this.W = flat
      .map((f) => {
        if (f instanceof RootDatum) {
          return f;
        }

        return f.W;
      })
      .reduce((a, b) => a.product(b));
    Object.freeze(this);
  }

  /**
   * Return the block-diagonal integral character-row pullback at positive integer q.
   * Ree factors additionally require q=2^(2m+1); other field restrictions belong to their APIs.
   * @throws RangeError for nonpositive/unsafe q or a Ree-incompatible field size.
   */
  pullback(fieldSize: number | bigint): ReePullbackMatrix {
    const q = integer(fieldSize);

    if (q <= 0n) {
      throw new RangeError('Product Frobenius requires a positive field size');
    }

    const result = Array.from({ length: this.W.rank }, () => Array<bigint>(this.W.rank).fill(0n));
    let offset = 0;

    for (const f of this.factors) {
      let matrix: ReePullbackMatrix;

      if (f instanceof ReeFrobenius) {
        matrix = f.pullback(q);
      } else {
        let rank: number;

        if (f instanceof RootDatum) {
          rank = f.rank;
        } else {
          rank = f.W.rank;
        }

        let F = identity(rank);

        if (f instanceof RootDatumCoset) {
          F = f.F.map((r) => [...r]);
        }

        matrix = F.map((r) => r.map((v) => BigInt(v) * q));
      }

      for (const [i, row] of matrix.entries()) {
        for (const [j, value] of row.entries()) {
          result[offset + i][offset + j] = value;
        }
      }

      offset += matrix.length;
    }

    return Object.freeze(result.map((r) => Object.freeze(r)));
  }
}

/**
 * Form an explicit direct product in factor order, preserving each integral lattice and Frobenius.
 * All unipotent APIs compose the corresponding supported factor capabilities.
 * @example directProduct(rootdatum('sl',2),rootdatum('sl',2)).W.semisimpleRank; // 2
 */
export function directProduct(
  ...factors: readonly (RootDatumFactor | RootDatumProduct)[]
): RootDatumProduct {
  return new RootDatumProduct(factors);
}
