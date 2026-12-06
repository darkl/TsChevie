import { IntegerLattice } from '../algebra/IntegerLattice.js';
import {
  fractions,
  identity,
  integerInverse,
  inverse,
  multiply,
  rationalMultiply,
  transpose,
  type Matrix,
} from '../algebra/Matrix.js';
import { safeNumber } from '../algebra/Rational.js';
import type { RootDatumFactor, RootDatumProduct } from './RootDatumProduct.js';
import { RootDatum } from './RootDatum.js';
import { RootDatumCoset } from './RootDatumCoset.js';

/** One certified integral factor, with its simple roots mapped to the caller's numbering. */
export interface DirectFactor<Input extends RootDatumFactor = RootDatumFactor> {
  readonly input: Input;
  readonly rootIndices: readonly number[];
}

/** Retain explicit factor inputs and map their simple roots into the ordered product frame. */
export function explicitFactors(input: RootDatumProduct): readonly DirectFactor[] {
  // Root indices count simple generators; central lattice directions contribute no offset.
  let offset = 0;

  return Object.freeze(
    input.factors.map((factor) => {
      let group: RootDatum;

      if ('W' in factor) {
        group = factor.W;
      } else {
        group = factor;
      }

      const rootIndices = Object.freeze(
        Array.from({ length: group.semisimpleRank }, (_, i) => offset + i),
      );
      offset += group.semisimpleRank;

      return Object.freeze({ input: factor, rootIndices });
    }),
  );
}

// Coordinate support uses both paired lattices: disjoint root supports alone
// would incorrectly accept central quotients coupled through the coroot lattice.
function coordinateBlocks(group: RootDatum): readonly (readonly number[])[] {
  const parents = Array.from({ length: group.rank }, (_, i) => i);
  const find = (i: number): number => {
    while (parents[i] !== i) {
      i = parents[i];
    }

    return i;
  };

  for (let r = 0; r < group.semisimpleRank; r++) {
    const support = parents.flatMap((_, j) => {
      if (group.simpleroots[r][j] !== 0 || group.simplecoroots[r][j] !== 0) {
        return [j];
      }

      return [];
    });

    for (const j of support) {
      parents[find(j)] = find(support[0]);
    }
  }

  const blocks = new Map<number, number[]>();

  for (let i = 0; i < group.rank; i++) {
    const key = find(i);
    const row = blocks.get(key) ?? [];
    row.push(i);
    blocks.set(key, row);
  }

  const noncentral: number[][] = [];
  const central: number[] = [];

  for (const row of blocks.values()) {
    if (group.simpleroots.some((r) => row.some((j) => r[j] !== 0))) {
      noncentral.push(row);
    } else {
      central.push(...row);
    }
  }

  // A torus direction contributes no unipotent parameter. Retaining it on the
  // first factor preserves ambient Frobenius and its field validation.
  noncentral[0]?.push(...central);
  noncentral.sort((a, b) => {
    const first = (v: readonly number[]): number =>
      group.simpleroots.findIndex((r) => v.some((j) => r[j] !== 0));
    return first(a) - first(b);
  });

  return noncentral;
}

/**
 * Certify a direct product in the integral paired lattices and split its ambient Frobenius.
 * A disconnected Dynkin diagram alone is insufficient: rational projectors must
 * preserve the entire character lattice. Semisimple products allow any integral
 * basis change; reductive products require a paired coordinate-block certificate.
 * @throws RangeError for coupled quotients, unverified reductive splittings, or Frobenius mixing factors.
 */
export function directFactors(
  group: RootDatum,
  coset?: RootDatumCoset,
): readonly DirectFactor<RootDatum | RootDatumCoset>[] {
  const rootBlocks = group.components.map((c) => [...c.indices].sort((a, b) => a - b));
  let basis: Matrix;
  let sizes: readonly number[];

  if (group.rank === group.semisimpleRank) {
    const roots = fractions(group.simpleroots);
    const inv = inverse(roots);
    const bases = rootBlocks.map((indices) => {
      const projected = group.simpleroots.map((row, i) =>
        row.map((v) => {
          if (indices.includes(i)) {
            return v;
          }

          return 0;
        }),
      );
      const projector = rationalMultiply(inv, fractions(projected));

      if (projector.some((r) => r.some((v) => v.denominator !== 1n))) {
        throw new RangeError(
          'Direct-product APIs require integral lattice factors; this central quotient couples components',
        );
      }

      return new IntegerLattice(projector.map((r) => r.map((v) => safeNumber(v.numerator)))).basis;
    });
    basis = bases.flatMap((b) => [...b]);
    sizes = bases.map((b) => b.length);
  } else {
    const coordinates = coordinateBlocks(group);

    if (coordinates.length !== rootBlocks.length) {
      throw new RangeError('Direct-product APIs require certified integral paired-lattice blocks');
    }

    basis = coordinates.flatMap((b) => b.map((i) => identity(group.rank)[i]));
    sizes = coordinates.map((b) => b.length);
  }

  const inverseBasis = integerInverse(basis);
  const roots = multiply(group.simpleroots, inverseBasis);
  const coroots = multiply(group.simplecoroots, transpose(basis));
  const F = multiply(multiply(basis, coset?.F ?? identity(group.rank)), inverseBasis);
  const result: DirectFactor<RootDatum | RootDatumCoset>[] = [];
  let offset = 0;

  for (const [i, indices] of rootBlocks.entries()) {
    const end = offset + sizes[i];

    for (let r = 0; r < group.rank; r++) {
      for (let c = 0; c < group.rank; c++) {
        if ((r >= offset && r < end) !== (c >= offset && c < end) && F[r][c] !== 0) {
          throw new RangeError('Direct-product APIs require factor-preserving Frobenius');
        }
      }
    }

    const datum = new RootDatum(
      indices.map((j) => roots[j].slice(offset, end)),
      indices.map((j) => coroots[j].slice(offset, end)),
      { rank: sizes[i] },
    );
    let input: RootDatum | RootDatumCoset = datum;

    if (coset !== undefined) {
      input = new RootDatumCoset(
        datum,
        F.slice(offset, end).map((r) => r.slice(offset, end)),
      );
    }

    result.push(Object.freeze({ input, rootIndices: Object.freeze(indices) }));
    offset = end;
  }

  return Object.freeze(result);
}
