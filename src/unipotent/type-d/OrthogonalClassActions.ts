import type { RootDatum } from '../../rootdata/RootDatum.js';
import { isSpecialOrthogonal } from '../classical/isogeny/OrthogonalIsogeny.js';
import type { UnipotentClass } from '../UnipotentFamily.js';

/**
 * Certify a semisimple ordinary SO ambient group on its vector lattice.
 * Its rational centralizer components restrict to isometries of the eigenspaces.
 * A general similitude or central quotient can also induce diagonal actions;
 * those require a separate certificate even when the root permutation agrees.
 */
export function ordinaryOrthogonalAmbient(ambient: RootDatum): boolean {
  if (ambient.rank !== ambient.semisimpleRank || ambient.components.length !== 1) {
    return false;
  }
  const component = ambient.components[0];
  return (
    (component.type === 'B' && ambient.rootLattice.quotient.torsion.length === 0) ||
    (component.type === 'D' && isSpecialOrthogonal(ambient))
  );
}

/**
 * Forward action of an orthogonal reflection on SO rational unipotent labels.
 * The caller certifies the SO lattice, an odd field, and the natural fork.
 * Gonshaw--Liebeck--O'Brien Proposition 2.4(i) shows that an O(q) class splits
 * in SO(q) exactly for a very-even partition. An odd Jordan block has a
 * rational nondegenerate summand: -I there centralizes u and has determinant
 * -1. Multiplying by it replaces any outer conjugator by an SO(q) conjugator,
 * so each rational label on that support is fixed, not just its partition.
 * On very-even supports the outer reflection exchanges the two geometric
 * classes; their SO component groups are trivial. Select them by the actual
 * partition, without interpreting printed +/- names.
 * Returns undefined for a graph action outside identity or the natural fork
 * swap (in particular, an unverified D4 triality frame).
 */
export function orthogonalClassPermutation(
  rootPermutation: readonly number[],
  fork: readonly [number, number],
  classes: readonly UnipotentClass[],
  columns: readonly (readonly [number, number])[],
): readonly number[] | undefined {
  if (rootPermutation.every((image, i) => image === i)) {
    return Object.freeze(columns.map((_, i) => i));
  }

  const [first, second] = fork;
  if (
    rootPermutation[first] !== second ||
    rootPermutation[second] !== first ||
    rootPermutation.some((image, i) => i !== first && i !== second && image !== i)
  ) {
    return undefined;
  }

  const byPartition = new Map<string, number[]>();
  for (const [i, c] of classes.entries()) {
    const key = JSON.stringify(c.partition);
    const supports = byPartition.get(key) ?? [];
    supports.push(i);
    byPartition.set(key, supports);
  }
  const byColumn = new Map(columns.map(([c, a], i) => [JSON.stringify([c, a]), i]));

  return Object.freeze(
    columns.map(([c, a], i) => {
      const source = classes[c];
      if (source.partition.some((part) => part % 2 !== 0)) {
        return i;
      }

      const supports = byPartition.get(JSON.stringify(source.partition))!;
      const other = supports.find((support) => support !== c);
      if (
        source.partition.length === 0 ||
        supports.length !== 2 ||
        other === undefined ||
        source.componentGroupOrder !== 1 ||
        classes[other].componentGroupOrder !== 1
      ) {
        throw new RangeError('An SO very-even pair requires two certified component-free supports');
      }
      const image = byColumn.get(JSON.stringify([other, a]));
      if (image === undefined) {
        throw new RangeError('The orthogonal action must preserve the rational class list');
      }
      return image;
    }),
  );
}
