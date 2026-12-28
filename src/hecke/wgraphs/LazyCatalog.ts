// E8 source list and previous-row duals from MIT Chevie.jl weyle8.jl:2857–2974.
// E7 W-graphs of Bob Howlett from MIT Chevie.jl weyle7.jl:734–2869.
// Copyright (c) 2025 Jean Michel and contributors. See LICENSES/Chevie.jl.txt.
import type { Coxeter } from '../../coxeter/Coxeter.js';
import { e7CharacterLabels, e7CharacterParameters } from '../characters/e7/E7CharacterData.js';
import { e8CharacterLabels, e8CharacterParameters } from '../characters/e8/E8CharacterData.js';
import { e8Source } from './e8/Rows.js';
import { decodeE8Graph } from './e8/Decode.js';
import { irreducibleWGraph, select, type StoredWGraph } from './Catalog.js';
import type { ChevieWGraph } from './Compact.js';

async function e7Block(i: number): Promise<{ read: (row: number) => ChevieWGraph | number }> {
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
 * Load an ordered F4, E6, E7 or E8 graph. Each E7 or E8 request imports
 * one data block containing the literal for that row or its Curtis dual.
 * The returned graph uses the synchronous sparse representation interface.
 */
export async function loadIrreducibleWGraph(group: Coxeter, index: number): Promise<StoredWGraph> {
  const components = group.cartantype;
  if (components.length === 1 && components[0][0] === 'E' && components[0][1].length === 7) {
    if (!Number.isSafeInteger(index) || index < 0 || index >= e7CharacterParameters.length) {
      throw new RangeError('W-graph row outside the E7 catalog');
    }
    const { read } = await e7Block(index);
    return select(group, components[0][1], index, e7CharacterLabels, e7CharacterParameters, read);
  }
  if (components.length === 1 && components[0][0] === 'E' && components[0][1].length === 8) {
    const [source, encoded] = await e8Source(index);
    return select(group, components[0][1], index, e8CharacterLabels, e8CharacterParameters, (i) =>
      i === source ? decodeE8Graph(encoded) : source + 1,
    );
  }
  return irreducibleWGraph(group, index);
}
