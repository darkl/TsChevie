// Ordered catalog and dual rule from MIT Chevie.jl weylf4.jl:267–293.
// Copyright (c) 2025 Jean Michel and contributors. See LICENSES/Chevie.jl.txt.
import type { Coxeter } from '../../coxeter/Coxeter.js';
import type { HeckeF4CharacterParameter } from '../characters/HeckeCharacterTypes.js';
import { f4CharacterLabels, f4CharacterParameters } from '../characters/f4/F4CharacterData.js';
import { dualWGraph, type WGraph } from './Graph.js';
import { expand } from './Compact.js';
import { f4Graphs } from './F4Data.js';

/** Stored irreducible graph in the same zero-based row order as the Hecke table. */
export interface StoredWGraph extends WGraph {
  readonly family: 'F4';
  readonly index: number;
  readonly label: string;
  readonly parameter: HeckeF4CharacterParameter;
  /** Zero-based source row for a catalog graph obtained by Curtis duality. */
  readonly dualOf?: number;
  readonly convention: 'table';
}

/**
 * Select any of the 25 F4 graphs of Naruse, with descent sets transported
 * to the supplied generator frame. No cell or Weyl-group enumeration is used.
 * @throws RangeError for a missing family or an invalid zero-based row.
 */
export function irreducibleWGraph(group: Coxeter, index: number): StoredWGraph {
  const components = group.cartantype;
  if (components.length !== 1 || components[0][0] !== 'F') {
    throw new RangeError('The stored W-graph catalog requires irreducible F4');
  }
  if (!Number.isSafeInteger(index) || index < 0 || index >= f4Graphs.length) {
    throw new RangeError('W-graph row outside the F4 catalog');
  }
  const source = f4Graphs[index];
  let graph: WGraph;
  let dualOf: number | undefined;
  if (typeof source === 'number') {
    dualOf = source - 1;
    const literal = f4Graphs[dualOf];
    if (typeof literal === 'number' || literal === undefined) {
      throw new Error('Invalid W-graph reference in the F4 catalog');
    }
    graph = dualWGraph(expand(group, literal, components[0][1]));
  } else {
    graph = expand(group, source, components[0][1]);
  }
  return Object.freeze({
    ...graph,
    family: 'F4' as const,
    index,
    label: f4CharacterLabels[index],
    parameter: f4CharacterParameters[index],
    ...(dualOf !== undefined && { dualOf }),
    convention: 'table' as const,
  });
}
