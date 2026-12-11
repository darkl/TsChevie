import { inversePermutation } from '../../coxeter/WeylEnumeration.js';
import { orthogonalVectorNode, typeDWeightedDynkin } from './TypeDClassFrames.js';
import type { RootDatum } from '../../rootdata/RootDatum.js';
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
    orthogonalVectorNode(ambient) !== undefined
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
 * swap. General embedded D frames use orthogonalRootClassPermutation.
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

/**
 * Transport an ordinary orthogonal component action through the provider's
 * canonical D diagrams. Its vector node comes from X and orbit size, so graph
 * recognition may use any triality-related D4 frame. An orthogonal component
 * fixes that node. Weighted diagrams identify the moved geometric supports;
 * the odd-block isometry argument fixes each rational label on fixed supports.
 * Moved supports must have trivial components, as for natural very-even pairs.
 * Returns undefined for another lattice or an action outside its vector stabilizer.
 */
export function orthogonalRootClassPermutation(
  group: RootDatum,
  rootPermutation: readonly number[],
  classes: readonly UnipotentClass[],
  columns: readonly (readonly [number, number])[],
): readonly number[] | undefined {
  const vector = orthogonalVectorNode(group);
  if (vector === undefined || rootPermutation[vector] !== vector) {
    return undefined;
  }
  const roots = group.components[0].indices;
  const action = roots.map((root) => roots.indexOf(rootPermutation[root]));
  if (
    action.some((image) => image < 0) ||
    roots.some((i) =>
      roots.some(
        (j) => group.cartan[i][j] !== group.cartan[rootPermutation[i]][rootPermutation[j]],
      ),
    )
  ) {
    return undefined;
  }
  // In dimension 2 modulo 4 there is always an odd Jordan block: even
  // sizes occur with even multiplicity. A determinant -1 isometry on an
  // odd summand fixes each rational class. This test precedes any reading
  // of partitions, which in a chain frame refer to the covering group.
  if (roots.length % 2 !== 0) {
    return Object.freeze(columns.map((_, i) => i));
  }

  const inverse = inversePermutation(action);
  const diagrams = classes.map((c) => typeDWeightedDynkin(c.partition, c.name.endsWith('-')));
  const byDiagram = new Map(diagrams.map((diagram, i) => [JSON.stringify(diagram), i]));
  if (byDiagram.size !== classes.length) {
    throw new Error('D weighted diagrams must distinguish the geometric supports');
  }
  const byColumn = new Map(columns.map(([c, a], i) => [JSON.stringify([c, a]), i]));
  return Object.freeze(
    columns.map(([c, a], i) => {
      const moved = inverse.map((source) => diagrams[c][source]);
      const target = byDiagram.get(JSON.stringify(moved));
      if (target === undefined) {
        throw new RangeError(
          'The orthogonal action must preserve Frobenius-stable geometric supports',
        );
      }
      if (target === c) {
        return i;
      }
      if (classes[c].componentGroupOrder !== 1 || classes[target].componentGroupOrder !== 1) {
        throw new RangeError('A moved orthogonal support must be a component-free very-even class');
      }
      const column = byColumn.get(JSON.stringify([target, a]));
      if (column === undefined) {
        throw new RangeError('The orthogonal action must preserve the full rational class list');
      }
      return column;
    }),
  );
}
