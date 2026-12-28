// E7 W-graphs of Bob Howlett from MIT Chevie.jl weyle7.jl:734–2869.
// Copyright (c) 2025 Jean Michel and contributors. See LICENSES/Chevie.jl.txt.
import type { Coxeter } from '../../coxeter/Coxeter.js';
import { e7CharacterLabels, e7CharacterParameters } from '../characters/e7/E7CharacterData.js';
import { irreducibleWGraph, select, type StoredWGraph } from './Catalog.js';
import type { ChevieWGraph } from './Compact.js';

async function block(i: number): Promise<{ read: (row: number) => ChevieWGraph | number }> {
  if (i < 34) {
    return import('./e7/Block0.js');
  }
  if (i < 44) {
    return import('./e7/Block1.js');
  }
  if (i < 50) {
    return import('./e7/Block2.js');
  }
  if (i < 54) {
    return import('./e7/Block3.js');
  }
  if (i < 58) {
    return import('./e7/Block4.js');
  }
  return import('./e7/Block5.js');
}

/**
 * Load an ordered F4, E6 or E7 graph. E7 requests import one data block
 * containing the literal and its Curtis dual. No matrix data are loaded.
 * The returned graph has the same synchronous representation interface.
 */
export async function loadIrreducibleWGraph(group: Coxeter, index: number): Promise<StoredWGraph> {
  const components = group.cartantype;
  if (components.length === 1 && components[0][0] === 'E' && components[0][1].length === 7) {
    if (!Number.isSafeInteger(index) || index < 0 || index >= e7CharacterParameters.length) {
      throw new RangeError('W-graph row outside the E7 catalog');
    }
    const { read } = await block(index);
    return select(group, components[0][1], index, e7CharacterLabels, e7CharacterParameters, read);
  }
  return irreducibleWGraph(group, index);
}
