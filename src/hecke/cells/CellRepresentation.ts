// Equal-weight sign convention compared with MIT Chevie.jl KL.jl and Chars.jl.
// Copyright (c) 2025 Jean Michel and contributors. See LICENSES/Chevie.jl.txt.
import { MultivariateLaurentPolynomial as Polynomial } from '../../algebra/MultivariateLaurentPolynomial.js';
import { diagonal, representation } from '../representation/MatrixAction.js';
import type {
  KazhdanLusztigCell,
  KazhdanLusztigCellConvention,
  KazhdanLusztigCellRepresentation,
} from './CellTypes.js';
import type { KazhdanLusztigCells } from './KazhdanLusztigCells.js';

/**
 * The spans below or equal to a cell and strictly below it are left ideals.
 * The graph defining the preorder ensures every target outside this cell
 * lies in the smaller ideal. Retaining within-cell coordinates therefore
 * gives the quotient maps, with no choice of a stable complement.
 */
export function leftCellRepresentation(
  cells: KazhdanLusztigCells,
  cell: KazhdanLusztigCell,
  convention: KazhdanLusztigCellConvention,
): KazhdanLusztigCellRepresentation {
  const { algebra, variable, weights, normalization } = cells.basis;
  const dimension = cell.length;
  const positions = new Map(cell.map((word, i) => [word.join(','), i]));
  const v = Polynomial.variable(variable);
  function build(s: number): Polynomial[][] {
    // For roots (a,b) the generator is b I + scale C'_s. Its sign dual
    // is (a+b) I - M_s, so the same quotient action serves both conventions.
    const [a, b] = algebra.parameters[s];
    let shift = b;
    let scale = Polynomial.of(1);
    if (normalization === 'standard') {
      scale = v.pow(weights[s]);
    }
    if (convention === 'sign-dual') {
      shift = a;
      scale = scale.neg();
    }
    const rows = diagonal(dimension, shift);
    for (const [j, source] of cell.entries()) {
      for (const term of cells.action('left', s, source)) {
        const i = positions.get(term.word.join(','));
        if (i !== undefined) {
          rows[i][j] = rows[i][j].add(scale.mul(term.coefficient));
        }
      }
    }
    return rows;
  }
  return representation(algebra, dimension, { cell, convention }, build, variable);
}
