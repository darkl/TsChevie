// Equal-weight μ convention from MIT Chevie.jl KL.jl, lines 707–726 and 994–1021.
// Copyright (c) 2025 Jean Michel and contributors. See LICENSES/Chevie.jl.txt.
import type { Word } from '../../coxeter/Coxeter.js';
import type { KazhdanLusztigCells } from '../cells/KazhdanLusztigCells.js';
import type { KazhdanLusztigCell } from '../cells/CellTypes.js';
import { wGraph, type WGraph, type WGraphEdgeInput } from './Graph.js';

/** The graph of a computed left cell, with the corresponding ordered group words. */
export interface LeftCellWGraph extends WGraph {
  readonly cell: KazhdanLusztigCell;
  readonly convention: 'cell';
}

/**
 * Recover the symmetric μ-matrix in the quotient's original basis order.
 * For equal weight d and x shorter than y, μ(x,y) is the v^(-d) coefficient
 * of t_x in C'_y. Working before projection also recovers coefficients
 * hidden by equal descent sets. Unequal weights require the Laurent action
 * of cells.leftCellRepresentation instead.
 */
export function leftCellWGraph(cells: KazhdanLusztigCells, word: Word): LeftCellWGraph {
  const {
    weights,
    algebra: { group },
    normalization,
    variable,
  } = cells.basis;
  const d = weights[0] ?? 1;
  if (weights.some((weight) => weight !== d)) {
    throw new RangeError(
      'W-graphs require equal weights. Use leftCellRepresentation for unequal weights',
    );
  }
  const cell = cells.cell('left', word);
  const descents = cell.map((w) => {
    const images = group.wordtocoxelm(w);
    return group.rank.filter((s) => images[s] >= group.N);
  });
  const positions = new Map(cell.map((w, i) => [w.join(','), i]));
  const edges: WGraphEdgeInput[] = [];
  for (const [y, w] of cell.entries()) {
    for (const term of cells.basis.basis(w).terms) {
      const x = positions.get(term.word.join(','));
      if (x === undefined || x === y) {
        continue;
      }
      let power = -d;
      if (normalization === 'standard') {
        power -= cells.basis.weight(term.word);
      }
      const mu = term.coefficient.coefficient([[variable, power]]);
      if (!mu.equals(0)) {
        edges.push({ x, y, xy: mu });
      }
    }
  }
  return Object.freeze({
    ...wGraph(group, descents, edges, 'cell'),
    cell,
    convention: 'cell' as const,
  });
}
