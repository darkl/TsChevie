import { IntegerLattice, rowHermite } from '../algebra/IntegerLattice.js';
import {
  fractions,
  freezeMatrix,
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

/** A failed paired-lattice product certificate; alternate explicit class models may handle it. */
export class IntegralFactorizationError extends RangeError {}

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
function coordinateBlocks(
  group: RootDatum,
  separateCentralTorus: boolean,
): readonly (readonly number[])[] {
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
  if (!separateCentralTorus) {
    noncentral[0]?.push(...central);
  }
  noncentral.sort((a, b) => {
    const first = (v: readonly number[]): number =>
      group.simpleroots.findIndex((r) => v.some((j) => r[j] !== 0));
    return first(a) - first(b);
  });

  if (separateCentralTorus && central.length !== 0) {
    noncentral.push(central);
  }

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

/** A certified lattice block in the direct-sum basis, with its original simple-root indices. */
export interface FramedDirectFactor extends DirectFactor<RootDatum> {
  readonly offset: number;
}

/** Exact integral direct-sum coordinates shared by fixed-factor and cyclic-factor consumers. */
export interface DirectFactorFrame {
  readonly basis: Matrix;
  readonly inverseBasis: Matrix;
  readonly factors: readonly FramedDirectFactor[];
}

/**
 * Certify independent paired-lattice blocks before imposing any Frobenius rule.
 * Hermite/projector certificates preserve coupled Dynkin components as one block;
 * reductive data use the existing paired-coordinate certificate. The basis and
 * its inverse are integral, so consumers can restrict the full ambient action.
 * Cyclic consumers can retain unused central coordinates as a separate torus;
 * fixed-factor callers retain their existing first-factor central attachment.
 * @throws RangeError when the proposed direct product is not certified in both lattices.
 */
export function directFactorFrame(
  group: RootDatum,
  separateCentralTorus: boolean = false,
): DirectFactorFrame {
  let rootBlocks = group.components.map((c) => [...c.indices].sort((a, b) => a - b));
  let basis: Matrix;
  let sizes: readonly number[];

  if (group.rank === group.semisimpleRank) {
    const roots = fractions(group.simpleroots);
    const inv = inverse(roots);
    rootBlocks = integralRootBlocks(group, inv);
    if (rootBlocks.length === 1 && group.components.length > 1) {
      throw new IntegralFactorizationError(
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
        throw new IntegralFactorizationError(
          'Direct-product APIs require integral lattice factors; this central quotient couples components',
        );
      }

      return new IntegerLattice(projector.map((r) => r.map((v) => safeNumber(v.numerator)))).basis;
    });
    basis = bases.flatMap((b) => [...b]);
    sizes = bases.map((b) => b.length);
  } else {
    const coordinates = coordinateBlocks(group, separateCentralTorus);

    if (coordinates.length === 1 && group.components.length > 1) {
      throw new IntegralFactorizationError(
        'Direct-product APIs require certified integral paired-lattice blocks',
      );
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
  const factors: FramedDirectFactor[] = [];
  let offset = 0;

  for (const [i, indices] of rootBlocks.entries()) {
    const end = offset + sizes[i];
    const input = new RootDatum(
      indices.map((j) => roots[j].slice(offset, end)),
      indices.map((j) => coroots[j].slice(offset, end)),
      { rank: sizes[i] },
    );
    factors.push(Object.freeze({ input, rootIndices: Object.freeze(indices), offset }));
    offset = end;
  }

  return Object.freeze({
    basis: freezeMatrix(basis),
    inverseBasis: freezeMatrix(inverseBasis),
    factors: Object.freeze(factors),
  });
}

/**
 * Certify a direct product in the integral paired lattices and split a
 * factor-preserving full Frobenius. Coupled Dynkin components stay together;
 * an action between independent lattice factors is rejected at this boundary.
 * @throws RangeError for uncertified lattices or Frobenius mixing independent factors.
 */
export function directFactors(
  group: RootDatum,
  coset?: RootDatumCoset,
): readonly DirectFactor<RootDatum | RootDatumCoset>[] {
  const frame = directFactorFrame(group);
  const F = multiply(multiply(frame.basis, coset?.F ?? identity(group.rank)), frame.inverseBasis);
  const result: DirectFactor<RootDatum | RootDatumCoset>[] = [];

  for (const factor of frame.factors) {
    const offset = factor.offset;
    const end = offset + factor.input.rank;

    for (let r = 0; r < group.rank; r++) {
      for (let c = 0; c < group.rank; c++) {
        if ((r >= offset && r < end) !== (c >= offset && c < end) && F[r][c] !== 0) {
          throw new RangeError('Direct-product APIs require factor-preserving Frobenius');
        }
      }
    }

    let input: RootDatum | RootDatumCoset = factor.input;
    if (coset !== undefined) {
      input = new RootDatumCoset(
        factor.input,
        F.slice(offset, end).map((r) => r.slice(offset, end)),
      );
    }
    result.push(Object.freeze({ input, rootIndices: factor.rootIndices }));
  }

  return Object.freeze(result);
}
