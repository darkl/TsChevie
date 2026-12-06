import { IntegerLattice, rowHermite } from '../algebra/IntegerLattice.js';
import {
  fractions,
  identity,
  integerInverse,
  inverse,
  multiply,
  rationalMultiply,
  transpose,
  type Matrix,
  type RationalMatrix,
} from '../algebra/Matrix.js';
import { lcm, safeNumber } from '../algebra/Rational.js';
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
 * Find the lattice-coupled blocks of semisimple Dynkin components.
 * In simple-root coordinates X has basis R^-1. Clear denominators columnwise:
 * this diagonal rescaling commutes with every component projector. Its canonical
 * Hermite basis has disjoint row supports precisely on independent lattice blocks.
 * Joining the components in each row preserves a coupled quotient as one factor,
 * and is invariant under an integral change of the ambient character basis.
 */
function integralRootBlocks(group: RootDatum, inverseRoots: RationalMatrix): number[][] {
  const denominators = Array.from({ length: group.rank }, (_, j) =>
    inverseRoots.reduce((d, row) => lcm(d, row[j].denominator), 1n),
  );
  const lattice = rowHermite(
    inverseRoots.map((row) => row.map((x, j) => x.numerator * (denominators[j] / x.denominator))),
  );
  const parents = group.components.map((_, i) => i);
  const find = (i: number): number => {
    while (parents[i] !== i) {
      i = parents[i];
    }
    return i;
  };

  for (const row of lattice) {
    const support = group.components.flatMap((component, i) => {
      if (component.indices.some((j) => row[j] !== 0)) {
        return [i];
      }
      return [];
    });
    for (const i of support) {
      parents[find(i)] = find(support[0]);
    }
  }

  const blocks = new Map<number, number[]>();
  for (const [i, component] of group.components.entries()) {
    const root = find(i);
    const block = blocks.get(root) ?? [];
    block.push(...component.indices);
    blocks.set(root, block);
  }
  return [...blocks.values()]
    .map((block) => block.sort((a, b) => a - b))
    .sort((a, b) => a[0] - b[0]);
}

/**
 * Certify a direct product in the integral paired lattices and split its ambient Frobenius.
 * Several Dynkin components can remain coupled inside one independent factor.
 * Their combined rational projector must preserve the entire character lattice.
 * Semisimple products allow integral basis changes; reductive products use paired
 * coordinate blocks. Each retained factor is dispatched through its own provider.
 * @throws RangeError for a reducible lattice without a proper certified splitting,
 * an unverified reductive splitting, or Frobenius mixing independent factors.
 */
export function directFactors(
  group: RootDatum,
  coset?: RootDatumCoset,
): readonly DirectFactor<RootDatum | RootDatumCoset>[] {
  let rootBlocks = group.components.map((c) => [...c.indices].sort((a, b) => a - b));
  let basis: Matrix;
  let sizes: readonly number[];

  if (group.rank === group.semisimpleRank) {
    const roots = fractions(group.simpleroots);
    const inv = inverse(roots);
    rootBlocks = integralRootBlocks(group, inv);
    if (rootBlocks.length === 1 && group.components.length > 1) {
      throw new RangeError(
        'Direct-product APIs require integral lattice factors; this central quotient couples components',
      );
    }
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

    if (coordinates.length === 1 && group.components.length > 1) {
      throw new RangeError('Direct-product APIs require certified integral paired-lattice blocks');
    }
    rootBlocks = coordinates.map((block) =>
      group.simpleroots.flatMap((row, i) => {
        if (block.some((j) => row[j] !== 0)) {
          return [i];
        }
        return [];
      }),
    );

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
