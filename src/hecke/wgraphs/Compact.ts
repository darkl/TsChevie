// Compact convention of MIT Chevie.jl Chars.jl, lines 1514–1609.
// Copyright (c) 2025 Jean Michel and contributors. See LICENSES/Chevie.jl.txt.
import type { MultivariateScalar as Scalar } from '../../algebra/MultivariateTypes.js';
import type { Coxeter } from '../../coxeter/Coxeter.js';
import { Rational } from '../../algebra/Rational.js';
import { wGraph, type WGraph, type WGraphConvention, type WGraphEdgeInput } from './Graph.js';

type Node = readonly number[] | number;
type Pair = readonly [Scalar, Scalar];
type Label = Scalar | Pair;
type EdgeBlock = readonly [Label, readonly (readonly number[])[]];

/**
 * Native one-based CHEVIE format. A positive integer repeats the preceding node
 * that many extra times. Each fan [x,y,z,...] lists pairs (x,y), (x,z), ...
 * with a common scalar or ordered pair [μ(x,y), μ(y,x)].
 */
export type ChevieWGraph = readonly [readonly Node[], readonly EdgeBlock[]];

function directional(value: Label): value is Pair {
  return Array.isArray(value);
}

/** Expand a compact graph. The default convention is the stored table rule.
 * Select the cell convention explicitly when importing a Hecke left cell. */
export function wGraphFromChevie(
  group: Coxeter,
  data: ChevieWGraph,
  convention: WGraphConvention = 'table',
): WGraph {
  return expand(group, data, group.rank, convention);
}

/** Transport the native descent sets once. Edge endpoints always index the basis. */
export function expand(
  group: Coxeter,
  [nodes, blocks]: ChevieWGraph,
  frame: readonly number[],
  convention: WGraphConvention = 'table',
): WGraph {
  const sets: number[][] = [];
  for (const node of nodes) {
    if (typeof node === 'number') {
      if (
        !Number.isSafeInteger(node) ||
        node <= 0 ||
        sets.length === 0 ||
        sets.length + node > 0xffffffff
      ) {
        throw new RangeError('Invalid W-graph node repetition');
      }
      const previous = sets[sets.length - 1];
      for (let i = 0; i < node; i++) {
        sets.push(previous);
      }
    } else {
      sets.push(node.map((i) => frame[i - 1]));
    }
  }
  const edges: WGraphEdgeInput[] = [];
  for (const [label, fans] of blocks) {
    // Lift the label once for every fan in this block. Rational is immutable.
    let xy: Rational;
    let yx: Rational;
    if (directional(label)) {
      if (label.length !== 2) {
        throw new RangeError('A directed W-graph label requires two coefficients');
      }
      xy = Rational.of(label[0]);
      yx = Rational.of(label[1]);
    } else {
      xy = yx = Rational.of(label);
    }
    for (const [x, ...others] of fans) {
      if (others.length === 0) {
        throw new RangeError('An edge list requires at least two vertices');
      }
      for (const y of others) {
        edges.push({ x: x - 1, y: y - 1, xy, yx });
      }
    }
  }
  return wGraph(group, sets, edges, convention);
}

function scalar(x: Rational): Scalar {
  if (x.denominator === 1n && Number.isSafeInteger(Number(x.numerator))) {
    return Number(x.numerator);
  }
  return x;
}

/** Encode in the current generator and basis order, compressing consecutive
 * repeated nodes and grouping edges by weight and then by first endpoint.
 * The graph data omit the parameter, the sign convention and row metadata. */
export function toChevieWGraph(graph: WGraph): ChevieWGraph {
  const nodes: Node[] = [];
  for (let i = 0; i < graph.descents.length; ) {
    const set = graph.descents[i];
    nodes.push(Object.freeze(set.map((s) => s + 1)));
    const start = i++;
    while (i < graph.descents.length && graph.descents[i].join() === set.join()) {
      i++;
    }
    if (i - start > 1) {
      nodes.push(i - start - 1);
    }
  }
  const blocks = new Map<string, { label: Label; fans: Map<number, number[]> }>();
  for (const { x, y, xy, yx } of graph.edges) {
    const key = xy.toString() + ',' + yx.toString();
    let block = blocks.get(key);
    if (block === undefined) {
      let label: Label = scalar(xy);
      if (!xy.equals(yx)) {
        label = Object.freeze([label, scalar(yx)] as const);
      }
      block = { label, fans: new Map<number, number[]>() };
      blocks.set(key, block);
    }
    const fan = block.fans.get(x) ?? [x + 1];
    fan.push(y + 1);
    block.fans.set(x, fan);
  }
  const labels = [...blocks.values()].map(({ label, fans }): EdgeBlock => {
    const lists = [...fans.values()].map((fan) => Object.freeze(fan));
    return Object.freeze([label, Object.freeze(lists)]);
  });
  return Object.freeze([Object.freeze(nodes), Object.freeze(labels)]);
}
