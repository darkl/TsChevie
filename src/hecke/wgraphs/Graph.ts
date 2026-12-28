// Graph conventions from MIT Chevie.jl Chars.jl, WGraphToRepresentation and DualWGraph.
// Copyright (c) 2025 Jean Michel and contributors. See LICENSES/Chevie.jl.txt.
import type { Coxeter } from '../../coxeter/Coxeter.js';
import { Rational } from '../../algebra/Rational.js';
import type { MultivariateScalar } from '../../algebra/MultivariateTypes.js';

/** The pinned table converter uses +r μ and the Hecke cell converter uses −r μ. */
export type WGraphConvention = 'table' | 'cell';

/** One unordered vertex pair. xy means target x, source y. Omit yx for a symmetric edge. */
export interface WGraphEdgeInput {
  readonly x: number;
  readonly y: number;
  readonly xy: MultivariateScalar;
  readonly yx?: MultivariateScalar;
}

/** Directional coefficients in the canonical endpoint order x < y. */
export interface WGraphEdge {
  readonly x: number;
  readonly y: number;
  readonly xy: Rational;
  readonly yx: Rational;
}

/** Ordered basis, zero-based descent sets in the ambient frame, and rational edge labels. */
export interface WGraph {
  readonly group: Coxeter;
  readonly descents: readonly (readonly number[])[];
  readonly edges: readonly WGraphEdge[];
  /** Default edge sign for matrix conversion. */
  readonly convention: WGraphConvention;
}

// Catalog and cell metadata wrap the immutable arrays returned by wGraph.
// Only reuse a checked pair when both identities and the parent still match.
let checked: WeakMap<readonly WGraphEdgeInput[], WGraph> | undefined;

function checkIndex(i: number, n: number): void {
  if (!Number.isSafeInteger(i) || i < 0 || i >= n) {
    throw new RangeError('W-graph index outside the generator or vertex set');
  }
}

/**
 * Copy and validate a graph on a nonempty ordered basis. Descents and
 * endpoint pairs are sorted, retaining both directions even if a generator
 * cannot see one of them. Matrix conversion checks the generic braid relations.
 */
export function wGraph(
  group: Coxeter,
  descents: readonly (readonly number[])[],
  edges: readonly WGraphEdgeInput[],
  convention: WGraphConvention = 'table',
): WGraph {
  if (descents.length === 0) {
    throw new RangeError('A W-graph needs at least one vertex');
  }
  if (convention !== 'table' && convention !== 'cell') {
    throw new RangeError('Unknown W-graph conversion convention');
  }
  const previous = checked?.get(edges);
  if (previous !== undefined && previous.group === group && previous.descents === descents) {
    if (previous.convention === convention) {
      return previous;
    }
    return Object.freeze({ ...previous, convention });
  }
  const nodes = descents.map((set) => {
    for (const s of set) {
      checkIndex(s, group.rank.length);
    }
    if (new Set(set).size !== set.length) {
      throw new RangeError('Repeated generator in a descent set');
    }
    return Object.freeze([...set].sort((a, b) => a - b));
  });
  const pairs = new Set<string>();
  const labels = edges.map((edge) => {
    let { x, y } = edge;
    checkIndex(x, nodes.length);
    checkIndex(y, nodes.length);
    let xy = Rational.of(edge.xy);
    let yx = Rational.of(edge.yx ?? xy);
    if (x > y) {
      [x, y] = [y, x];
      [xy, yx] = [yx, xy];
    }
    const key = x + ',' + y;
    if (x === y || pairs.has(key)) {
      throw new RangeError('W-graph edges require distinct endpoints and unique pairs');
    }
    pairs.add(key);
    return Object.freeze({ x, y, xy, yx });
  });
  labels.sort((a, b) => (a.x === b.x ? a.y - b.y : a.x - b.x));
  const graph = Object.freeze({
    group,
    descents: Object.freeze(nodes),
    edges: Object.freeze(labels),
    convention,
  });
  (checked ??= new WeakMap<readonly WGraphEdgeInput[], WGraph>()).set(graph.edges, graph);
  return graph;
}

/**
 * Curtis dual. Complement each descent set and take the negative transpose
 * of the edge weights, so the action is (a+b)I − M_s transposed.
 */
export function dualWGraph(graph: WGraph): WGraph {
  const { group, descents, edges, convention } = graph;
  // Compact fans share coefficients. Preserve that sharing under negation.
  const negatives = new Map<Rational, Rational>();
  function negative(weight: Rational): Rational {
    let result = negatives.get(weight);
    if (result === undefined) {
      result = weight.neg();
      negatives.set(weight, result);
    }
    return result;
  }
  return wGraph(
    group,
    descents.map((I) => group.rank.filter((s) => !I.includes(s))),
    edges.map(({ x, y, xy, yx }) => ({ x, y, xy: negative(yx), yx: negative(xy) })),
    convention,
  );
}
