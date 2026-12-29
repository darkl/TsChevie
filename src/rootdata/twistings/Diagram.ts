// Graph generators and Y-integrality convention follow MIT Chevie.jl
// src/Cosets.jl:470–546 and src/PermRoot.jl:1566–1635.
// Copyright (c) 2025 Jean Michel and contributors. See LICENSES/Chevie.jl.txt.
import { bigRowHermite } from '../../algebra/IntegerLattice.js';
import {
  equalMatrices,
  toBig,
  transpose,
  validateMatrix,
  type Matrix,
} from '../../algebra/Matrix.js';
import { integer } from '../../algebra/Rational.js';
import type { CartanComponent } from '../../coxeter/CartanFamilies.js';
import { permutationLimits, resourceBound } from '../../coxeter/Computation.js';
import type { Permutation } from '../../coxeter/Coxeter.js';
import { checkOptions, snapshotIndices } from '../../coxeter/Inputs.js';
import {
  permutationIdentity,
  PermutationGroupWork,
  schreierStabilizer,
} from '../../coxeter/PermutationGroup.js';
import { indexPermutationGroup, type PermutationIndex } from '../../coxeter/PermutationIndex.js';
import { permutationCycles, permutationOrder } from '../../coxeter/WeylEnumeration.js';
import { fixesCentralCharacters, rootRowPermutation } from '../RootActions.js';
import { RootDatum } from '../RootDatum.js';
import { RootDatumCoset, spets } from '../RootDatumCoset.js';
import { isProperSubsystem } from '../RootSubsystem.js';

/** Bounds for computing lattice and point stabilizers, independent of the Weyl order. */
export interface DiagramTwistingOptions {
  /** Maximum size of any one lattice or simple-point orbit. Default 10000. */
  readonly maximumObjects?: number | bigint;
  /** Budget for explicit permutation operations and lattice coordinates. Default 10000000. */
  readonly maximumOperations?: number | bigint;
}

/** A based diagram action, with central characters fixed pointwise. */
export interface DiagramTwisting {
  /** Zero-based position in the filtered diagram transversal order. */
  readonly index: bigint;
  /** Disjoint cycles on zero-based simple roots, with () for the identity. */
  readonly label: string;
  /** Forward simple images in the supplied frame. Inverse images give CHEVIE Frobenius. */
  readonly permutation: readonly number[];
  /** Exact order of the resulting full lattice action. */
  readonly order: bigint;
  /** Construct the immutable paired action on first access. */
  readonly coset: RootDatumCoset;
}

/** All integral diagram actions, including distinct elements of the same conjugacy class. */
export interface DiagramTwistings {
  /** Standalone datum, with its integral lattices and original simple numbering. */
  readonly W: RootDatum;
  /** Exact number of actions, without materializing the cosets. */
  readonly size: bigint;
  /** Work charged during construction. Lattice objects count distinct translates of Y. */
  readonly computation: {
    readonly operations: bigint;
    readonly latticeObjects: number;
    readonly pointObjects: number;
  };
  /** Return one action by zero-based position. */
  entry(index: number | bigint): DiagramTwisting;
  /** Iterate entries without a Cartesian array. */
  entries(): Generator<DiagramTwisting, void, undefined>;
  /** Iterate the corresponding positive-chamber cosets in the same order. */
  forms(): Generator<RootDatumCoset, void, undefined>;
  /** Materialize the same list as twistings(W). Default maximumForms is 10000. */
  toArray(maximumForms?: number | bigint): readonly RootDatumCoset[];
  /** Recognize a forward permutation on the simple roots, including the lattice test. */
  permutationIndex(permutation: readonly number[]): bigint;
  /** Recognize a based character-row matrix or the normalized F of a coset on this paired datum.
   * Rejects nontrivial central actions, even for an identical simple permutation. */
  indexOf(action: Matrix | RootDatumCoset): bigint;
}

/** One internal generating set per isomorphism type, and adjacent exchanges
 * of like components. The canonical Cartan frames include the B2/C2 reversal. */
function graphGenerators(W: RootDatum): Permutation[] {
  const generators: Permutation[] = [],
    blocks = new Map<string, CartanComponent[]>();
  function swap(a: readonly number[], b: readonly number[]): void {
    const p = permutationIdentity(W.semisimpleRank);
    for (const [i, x] of a.entries()) {
      p[x] = b[i];
      p[b[i]] = x;
    }
    generators.push(p);
  }
  for (const component of W.components) {
    const key = component.type + component.indices.length;
    const group = blocks.get(key) ?? [];
    group.push(component);
    blocks.set(key, group);
  }
  for (const group of blocks.values()) {
    for (let i = 1; i < group.length; i++) {
      swap(group[i - 1].indices, group[i].indices);
    }
    const { type, indices: J } = group[0],
      n = J.length;
    if (type === 'A' && n > 1) {
      const half = Math.floor(n / 2);
      swap(J.slice(0, half), J.slice(-half).reverse());
    } else if (type === 'D') {
      swap([J[0]], [J[1]]);
      if (n === 4) {
        swap([J[0]], [J[3]]);
      }
    } else if (type === 'E' && n === 6) {
      swap([J[0], J[2]], [J[5], J[4]]);
    }
  }
  return generators;
}

/** In the rational frame B = (simple roots; central characters), Y has
 * row basis B^t. An extended diagram permutation acts on those columns.
 * Canonical Hermite keys capture the entire lattice, including central glue. */
function latticeStabilizer(
  W: RootDatum,
  work: PermutationGroupWork,
): {
  readonly index: PermutationIndex;
  readonly objects: number;
} {
  const n = W.semisimpleRank,
    generators = graphGenerators(W);
  if (generators.length === 0) {
    return { index: indexPermutationGroup(n, [], undefined, work), objects: 1 };
  }
  const y = toBig(transpose([...W.simpleroots, ...W.centralCharacters.basis]));
  function lattice(p: Permutation): string {
    work.take(W.rank * W.rank);
    const rows = y.map((row) => {
      const image = [...row];
      for (let i = 0; i < n; i++) {
        image[p[i]] = row[i];
      }
      return image;
    });
    return bigRowHermite(rows, W.rank)
      .map((r) => r.join(','))
      .join(';');
  }
  const stabilizer = schreierStabilizer(
    n,
    lattice(permutationIdentity(n)),
    generators,
    work,
    (_x, _g, path) => lattice(path),
    (size) => work.checkOrbit(size),
  );
  let subgroup: readonly Permutation[] | undefined;
  if (stabilizer.orbit.size > 1) {
    subgroup = stabilizer.generators;
  }
  return {
    index: indexPermutationGroup(n, generators, subgroup, work),
    objects: stabilizer.orbit.size,
  };
}

function describe(W: RootDatum, index: bigint, permutation: Permutation): DiagramTwisting {
  const cycles = permutationCycles(permutation).filter((c) => c.length > 1);
  let coset: RootDatumCoset | undefined;
  return Object.freeze({
    index,
    permutation,
    label: '(' + cycles.map((c) => c.join(',')).join(')(') + ')',
    order: permutationOrder(permutation),
    get coset(): RootDatumCoset {
      coset ??= spets(W, permutation);
      return coset;
    },
  });
}

/** A based matrix is determined by the images of simple roots and of
 * central characters. A raw input is checked as written, without Weyl reduction. */
function simpleImages(W: RootDatum, action: Matrix | RootDatumCoset): Permutation {
  let matrix: Matrix;
  if (action instanceof RootDatumCoset) {
    if (
      action.W.rank !== W.rank ||
      !equalMatrices(action.W.simpleroots, W.simpleroots) ||
      !equalMatrices(action.W.simplecoroots, W.simplecoroots)
    ) {
      throw new RangeError('The coset requires the same ordered paired datum');
    }
    matrix = action.F;
  } else {
    matrix = action;
  }
  if (!Array.isArray(matrix) || matrix.length !== W.rank) {
    throw new RangeError('Expected a full character-lattice matrix');
  }
  for (const row of matrix) {
    if (!Array.isArray(row)) {
      throw new RangeError('Expected character-lattice rows');
    }
  }
  validateMatrix(matrix, W.rank);
  if (!fixesCentralCharacters(W, matrix)) {
    throw new RangeError('Diagram twistings must fix the central characters pointwise');
  }
  return rootRowPermutation(
    W.simpleroots,
    matrix,
    'Expected an action on the positive simple base',
  );
}

/**
 * Index the one-argument CHEVIE twistings(W) by their actual lattice actions.
 * Uses a lattice stabilizer and a point stabilizer chain, without enumerating
 * the Weyl group, all diagram permutations or their conjugacy classes.
 * Use rationalTwistings(parent, roots) for an embedded reflection subgroup.
 * @throws RangeError for a proper embedded subsystem, invalid options or exhausted allowances.
 * @example diagramTwistings(rootdatum('so',8)).size; // 2n
 */
export function diagramTwistings(
  W: RootDatum,
  options: DiagramTwistingOptions = {},
): DiagramTwistings {
  if (!(W instanceof RootDatum) || isProperSubsystem(W)) {
    throw new RangeError(
      'Supply a standalone RootDatum. For a proper embedded subgroup use rationalTwistings(parent, roots)',
    );
  }
  checkOptions(options, 'diagram twistings');
  const work = new PermutationGroupWork(permutationLimits(options), 'Diagram twistings');
  work.checkOrbit(1);
  const { index, objects } = latticeStabilizer(W, work);
  function entry(position: number | bigint): DiagramTwisting {
    const i = integer(position);
    return describe(W, i, index.at(i));
  }
  function* entries(): Generator<DiagramTwisting, void, undefined> {
    for (let i = 0n; i < index.size; i++) {
      yield entry(i);
    }
  }
  function* forms(): Generator<RootDatumCoset, void, undefined> {
    for (const e of entries()) {
      yield e.coset;
    }
  }
  return Object.freeze({
    W,
    size: index.size,
    entry,
    entries,
    forms,
    computation: Object.freeze({
      operations: work.operations,
      latticeObjects: objects,
      pointObjects: work.pointObjects,
    }),
    toArray(maximumForms?: number | bigint): readonly RootDatumCoset[] {
      if (index.size > resourceBound(maximumForms, 10000n) || index.size > 0xffff_ffffn) {
        throw new RangeError(
          'Diagram twistings exceed maximumForms or the array limit. Use indexed entries',
        );
      }
      return Object.freeze([...forms()]);
    },
    permutationIndex(permutation: Permutation): bigint {
      return index.indexOf(snapshotIndices(permutation, 'Diagram permutation'));
    },
    indexOf(action: Matrix | RootDatumCoset): bigint {
      return index.indexOf(simpleImages(W, action));
    },
  });
}
