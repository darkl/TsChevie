// Partitions and closure conventions use MIT Chevie.jl's classical tables.
// Jean Michel & Goetz Pfeiffer (C) 1994-2012.
// (C) Jean Michel, Frank Luebeck, Goetz Pfeiffer 1994-2001.
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
import type { RootDatum } from '../rootdata/RootDatum.js';
import type { RootDatumCoset } from '../rootdata/RootDatumCoset.js';
import { classicalSpringerData, type ClassicalSpringerData } from './ClassicalSpringer.js';
import { typeDSpringerData } from './TypeDSpringer.js';
import { classicalClosureCovers } from './ClassicalClassParameters.js';
import type { UnipotentClass, UnipotentClassMetadata, UnipotentFamily } from './UnipotentFamily.js';

type SpinForm = 'spin' | 'halfspin0' | 'halfspin1';

interface ComponentStructure {
  readonly componentGroupOrder: number;
  readonly componentGroupIsAbelian: boolean;
  readonly componentGroupInvariantFactors?: readonly number[];
}

/**
 * Geometric component order and abelian invariant factors, before Frobenius descent.
 * For an SO partition, odd block multiplicities give factors O(m); even blocks give
 * connected symplectic factors. A repeated odd block puts the covering kernel -1 in
 * the identity component. Otherwise the even Clifford products give a double cover
 * of the SO component group (Lusztig, Character sheaves II, §14.1).
 */
function component(c: UnipotentClass, form: SpinForm, rank: number): ComponentStructure {
  const odd = c.partition.filter((x) => x % 2 !== 0),
    sizes = [...new Set(odd)];
  const distinct = sizes.length === odd.length;
  let order = c.componentGroupOrder,
    abelian = true,
    cyclicFour = false;

  if (form === 'spin') {
    if (distinct) {
      order *= 2;
      // Products of two odd block volumes anticommute when they share one block.
      // With two blocks the square is (-1)^rank: even blocks occur in pairs and
      // contribute a multiple of four to the natural representation's dimension.
      abelian = sizes.length <= 2;
      cyclicFour = sizes.length === 2 && rank % 2 !== 0;
    }
  } else if (sizes.length === 0) {
    // The two very-even classes are exchanged by the spin-node graph automorphism.
    // The chosen half-spin weight distinguishes which central kernel survives.
    let survivingClass = '-';

    if (form === 'halfspin0') {
      survivingClass = '+';
    }

    if (c.name.endsWith(survivingClass)) {
      order = 2;
    } else {
      order = 1;
    }
  } else if (distinct) {
    // Quotient by a volume lift of -I. The commutator -1 survives for >=4 blocks.
    abelian = sizes.length <= 2;
  } else if (sizes.some((x) => odd.filter((y) => y === x).length % 2 !== 0)) {
    // In SO, -I has determinant (-1)^m on each odd multiplicity space.
    // Its component is nontrivial exactly when one such m is odd.
    order /= 2;
  }

  if (!Number.isSafeInteger(order)) {
    throw new RangeError('Component group exceeds safe indexing');
  }

  const structure = {
    componentGroupOrder: order,
    componentGroupIsAbelian: abelian,
  };

  if (abelian) {
    let factors: number[];

    if (cyclicFour) {
      factors = [4];
    } else {
      factors = Array.from({ length: Math.log2(order) }, () => 2);
    }

    return { ...structure, componentGroupInvariantFactors: Object.freeze(factors) };
  }

  return structure;
}

/**
 * Rank-general odd-characteristic Spin/half-spin geometric records and closures.
 * Orders and abelian structures refer to full geometric centralizers. In particular
 * odd-rank D has regular C4, independently of q and of Frobenius filtering in the oracle.
 */
export class SpinUnipotentFamily implements UnipotentFamily {
  readonly geometricClasses: readonly UnipotentClass[];
  readonly classMetadata: UnipotentClassMetadata;

  /** Use SO partition data and the actual central quotient; a D twist retains stable classes. */
  constructor(group: RootDatum, form: SpinForm, coset?: RootDatumCoset) {
    const rank = group.semisimpleRank;
    let base: ClassicalSpringerData;

    if (group.components[0].type === 'B') {
      base = classicalSpringerData('B', rank, true, 0);
    } else {
      base = typeDSpringerData(rank, 0, false, coset !== undefined);
    }

    this.geometricClasses = Object.freeze(
      base.classes.map((c) =>
        Object.freeze({
          partition: c.partition,
          name: c.name,
          dimension: c.dimension,
          dimBu: c.dimBu,
          ...component(c, form, rank),
        }),
      ),
    );
    this.classMetadata = Object.freeze({
      closureCovers: classicalClosureCovers(this.geometricClasses),
    });
    Object.freeze(this);
  }

  /** Reject table requests while keeping geometric records and closures available. */
  valueProvider(): never {
    throw new RangeError(
      'Spin value tables currently require a connected center; Springer and rational descent are not yet implemented',
    );
  }
}
