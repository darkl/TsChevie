// Ordered catalog and dual rule from MIT Chevie.jl weylf4.jl:267–293 and weyle6.jl:326–356.
// Copyright (c) 2025 Jean Michel and contributors. See LICENSES/Chevie.jl.txt.
import type { Coxeter } from '../../coxeter/Coxeter.js';
import type {
  HeckeF4CharacterParameter,
  HeckeE6CharacterParameter,
  HeckeE7CharacterParameter,
  HeckeE8CharacterParameter,
} from '../characters/HeckeCharacterTypes.js';
import { f4CharacterLabels, f4CharacterParameters } from '../characters/f4/F4CharacterData.js';
import { e6CharacterLabels, e6CharacterParameters } from '../characters/e6/E6CharacterData.js';
import { e6Graph } from './E6Data.js';
import { dualWGraph, type WGraph } from './Graph.js';
import { expand, type ChevieWGraph } from './Compact.js';
import { f4Graphs } from './F4Data.js';

type Parameter =
  | HeckeF4CharacterParameter
  | HeckeE6CharacterParameter
  | HeckeE7CharacterParameter
  | HeckeE8CharacterParameter;

interface StoredGraph<P extends Parameter> extends WGraph {
  readonly family: P['family'];
  readonly index: number;
  readonly label: string;
  readonly parameter: P;
  /** Zero-based source row for a catalog graph obtained by Curtis duality. */
  readonly dualOf?: number;
  readonly convention: 'table';
}

/** Stored irreducible graph in the same zero-based row order as its Hecke table. */
export type StoredWGraph =
  | StoredGraph<HeckeF4CharacterParameter>
  | StoredGraph<HeckeE6CharacterParameter>
  | StoredGraph<HeckeE7CharacterParameter>
  | StoredGraph<HeckeE8CharacterParameter>;

/** Resolve an ordered literal or Curtis dual in its ambient generator frame. */
export function select<P extends Parameter>(
  group: Coxeter,
  frame: readonly number[],
  index: number,
  labels: readonly string[],
  parameters: readonly P[],
  read: (index: number) => ChevieWGraph | number,
): StoredGraph<P> {
  if (!Number.isSafeInteger(index) || index < 0 || index >= parameters.length) {
    throw new RangeError('W-graph row outside the ' + parameters[0].family + ' catalog');
  }
  const source = read(index);
  let graph: WGraph;
  let dualOf: number | undefined;
  if (typeof source === 'number') {
    dualOf = source - 1;
    const literal = read(dualOf);
    if (typeof literal === 'number' || literal === undefined) {
      throw new Error('Invalid W-graph dual reference');
    }
    graph = dualWGraph(expand(group, literal, frame));
  } else {
    graph = expand(group, source, frame);
  }
  const parameter = parameters[index];
  if (graph.descents.length !== parameter.degree) {
    throw new Error('W-graph dimension differs from the ordered character degree');
  }
  return Object.freeze({
    ...graph,
    family: parameter.family,
    index,
    label: labels[index],
    parameter,
    ...(dualOf !== undefined && { dualOf }),
    convention: 'table' as const,
  });
}

/**
 * Select a Naruse graph for F4 or E6 in native row and vertex order.
 * Descent sets are transported to the supplied ambient generator frame.
 * Only the selected graph is expanded. No group enumeration is used.
 * @throws RangeError for a missing family or an invalid zero-based row.
 */
export function irreducibleWGraph(group: Coxeter, index: number): StoredWGraph {
  const components = group.cartantype;
  if (components.length === 1) {
    const [type, frame] = components[0];
    if (type === 'F') {
      return select(
        group,
        frame,
        index,
        f4CharacterLabels,
        f4CharacterParameters,
        (i) => f4Graphs[i],
      );
    }
    if (type === 'E' && frame.length === 6) {
      return select(group, frame, index, e6CharacterLabels, e6CharacterParameters, e6Graph);
    }
  }
  throw new RangeError(
    'The synchronous catalog requires F4 or E6. Use loadIrreducibleWGraph for E7 or E8',
  );
}
