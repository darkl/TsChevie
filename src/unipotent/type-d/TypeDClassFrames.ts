// Weighted-diagram and D-fork conventions follow MIT Chevie.jl.
// (C) Jean Michel, Frank Luebeck, Goetz Pfeiffer 1994-2001.
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
import { IntegerLattice } from '../../algebra/IntegerLattice.js';
import { transpose, type Matrix } from '../../algebra/Matrix.js';
import { RootDatum } from '../../rootdata/RootDatum.js';
import { isD2RootSystem } from './so4/SO4Datum.js';

/**
 * Weighted Dynkin diagram of an SO Jordan partition, in CHEVIE's D root order.
 * The sl2 eigenvalues of a block of size a are 1-a,3-a,...,a-1. Choose the
 * dominant half-spectrum; the second very-even orbit reverses its first sign.
 * Paired root relabeling then transports these diagrams without a class table.
 */
export function typeDWeightedDynkin(
  partition: readonly number[],
  negative: boolean = false,
): readonly number[] {
  const spectrum = partition.flatMap((part) =>
    Array.from({ length: part }, (_, i) => 1 - part + 2 * i),
  );
  spectrum.sort((a, b) => a - b);
  const x = spectrum.slice(spectrum.length / 2);
  if (negative) {
    x[0] = -x[0];
  }

  return Object.freeze([x[0] + x[1], ...x.slice(1).map((value, i) => value - x[i])]);
}

/** Canonical paired D frames, including both D2 root components and the conjugate D4 arm actions. */
export function classicalDGraphFrames(group: RootDatum): readonly (readonly number[])[] {
  if (isD2RootSystem(group)) {
    return Object.freeze([
      Object.freeze(group.components.flatMap((component) => [...component.indices])),
    ]);
  }

  const indices = group.components[0].indices;
  const orders = [indices];

  if (indices.length === 4) {
    orders.push([indices[0], indices[3], indices[2], indices[1]]);
    orders.push([indices[1], indices[3], indices[2], indices[0]]);
  }

  return orders;
}

/**
 * Twice the defining weights of a D fork, in the ambient lattice.
 * For roots e₂+e₁ and e₂−e₁ the difference and sum give 2e₁ and 2e₂.
 * Doubling also works on the adjoint and half-spin lattices.
 */
export function doubledVectorWeights(group: RootDatum, chain: readonly number[]): Matrix {
  const [a, b] = chain.map((i) => group.simpleroots[i]);
  const natural = [a.map((v, j) => v - b[j]), a.map((v, j) => v + b[j])];

  for (const root of chain.slice(2)) {
    natural.push(natural[natural.length - 1].map((v, j) => v + 2 * group.simpleroots[root][j]));
  }
  return natural;
}

const vectorNodes = new WeakMap<RootDatum, number | undefined>();

/**
 * Identify the vector highest weight from the integral index-two character
 * lattice and its Weyl-orbit size 2n. The orbit stabilizer is the parabolic
 * omitting that node; its order is computed from roots, without Weyl enumeration.
 * D4's three minuscule orbits all have size eight, so the lattice selects the
 * correct one even when canonical graph recognition picks a half-spin frame.
 * Larger half-spin lattices have spin orbits of size 2^(n-1). A chain
 * frame can carry the same orthogonal datum: its only possible self-dual
 * fundamental weight is the middle one. The index and orbit tests then
 * recognize the exterior square of the four-dimensional representation.
 * Return the actual input-root index, or undefined without a unique vector form.
 */
export function orthogonalVectorNode(group: RootDatum): number | undefined {
  if (vectorNodes.has(group)) {
    return vectorNodes.get(group);
  }
  const component = group.components[0];
  if (group.components.length !== 1 || (component.type !== 'D' && component.type !== 'A')) {
    return undefined;
  }
  const roots = component.indices;
  const rank = roots.length;
  let nodes = [0, 1, rank - 1];
  if (component.type === 'A') {
    if (group.rank !== rank || rank % 2 === 0) {
      return undefined;
    }
    nodes = [Math.floor(rank / 2)];
  }

  const image = new IntegerLattice(
    transpose(group.simplecoroots).map((row) => roots.map((i) => row[i])),
    rank,
  );
  if (image.quotient.torsion.length !== 1 || image.quotient.torsion[0] !== 2n) {
    vectorNodes.set(group, undefined);
    return undefined;
  }
  const candidates = nodes.filter((node) => {
    if (!image.contains(Array.from({ length: rank }, (_, i) => Number(i === node)))) {
      return false;
    }
    const other = roots.filter((_, i) => i !== node);
    const stabilizer = new RootDatum(
      other.map((i) => group.simpleroots[i]),
      other.map((i) => group.simplecoroots[i]),
      { rank: group.rank },
    );
    return group.orderBigInt === BigInt(2 * rank) * stabilizer.orderBigInt;
  });
  let node: number | undefined;
  if (candidates.length === 1) {
    node = roots[candidates[0]];
  }
  vectorNodes.set(group, node);
  return node;
}
