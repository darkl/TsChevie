// Equal-weight sign convention compared with MIT Chevie.jl KL.jl and Chars.jl.
// Copyright (c) 2025 Jean Michel and contributors. See LICENSES/Chevie.jl.txt.
import { MultivariateLaurentPolynomial as Polynomial } from '../../algebra/MultivariateLaurentPolynomial.js';
import type { Word } from '../../coxeter/Coxeter.js';
import { HeckeElement } from '../HeckeElement.js';
import type { HeckeCharacterTable } from '../characters/HeckeCharacterTable.js';
import { cellCharacter, cellTable } from './CellCharacter.js';
import type {
  HeckeRepresentationMatrix as Matrix,
  KazhdanLusztigCell,
  KazhdanLusztigCellCharacter,
  KazhdanLusztigCellConvention,
  KazhdanLusztigCellRepresentation,
} from './CellTypes.js';
import type { KazhdanLusztigCells } from './KazhdanLusztigCells.js';

const zero = Polynomial.of(0);
const one = Polynomial.of(1);

function diagonal(n: number, entry: Polynomial): Polynomial[][] {
  return Array.from({ length: n }, (_, i) => {
    const row = Array<Polynomial>(n).fill(zero);
    row[i] = entry;
    return row;
  });
}

function immutable(rows: Polynomial[][]): Matrix {
  for (const row of rows) {
    Object.freeze(row);
  }
  return Object.freeze(rows);
}

/** Add a scalar multiple of a row, skipping exact zeros in a sparse action. */
function addRow(target: Polynomial[], source: readonly Polynomial[], factor: Polynomial): void {
  for (const [j, x] of source.entries()) {
    if (!x.isZero) {
      target[j] = target[j].add(factor.mul(x));
    }
  }
}

/** Left multiply by a generator, retaining the column-vector convention. */
function multiply(generator: Matrix, right: Matrix): Matrix {
  const rows = diagonal(right.length, zero);
  for (const [i, row] of generator.entries()) {
    for (const [k, x] of row.entries()) {
      if (!x.isZero) {
        addRow(rows[i], right[k], x);
      }
    }
  }
  return immutable(rows);
}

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
  const matrices = new Map<number, Matrix>();
  const characters = new WeakMap<HeckeCharacterTable, KazhdanLusztigCellCharacter>();
  let generators: readonly Matrix[] | undefined;
  let identity: Matrix | undefined;

  function generator(s: number): Matrix {
    if (!Number.isSafeInteger(s) || s < 0 || s >= weights.length) {
      throw new RangeError('A cell matrix requires a valid simple-generator index');
    }
    const previous = matrices.get(s);
    if (previous !== undefined) {
      return previous;
    }

    // For roots (a,b) the generator is b I + scale C'_s. Its sign dual
    // is (a+b) I - M_s, so the same quotient action serves both conventions.
    const [a, b] = algebra.parameters[s];
    let shift = b;
    let scale = one;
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
    const result = immutable(rows);
    matrices.set(s, result);
    return result;
  }

  function product(word: Word): Matrix {
    if (word.length === 0) {
      return (identity ??= immutable(diagonal(dimension, one)));
    }
    let result = generator(word[word.length - 1]);
    for (let i = word.length - 2; i >= 0; i--) {
      result = multiply(generator(word[i]), result);
    }
    return result;
  }

  function matrix(input: Word | HeckeElement): Matrix {
    if (!(input instanceof HeckeElement)) {
      return product(input);
    }
    if (input.algebra !== algebra) {
      throw new RangeError('A cell representation requires the same parent Hecke algebra');
    }
    const rows = diagonal(dimension, zero);
    for (const { word, coefficient } of input.terms) {
      for (const [i, row] of product(word).entries()) {
        addRow(rows[i], row, coefficient);
      }
    }
    return immutable(rows);
  }

  function trace(input: Word | HeckeElement): Polynomial {
    return matrix(input).reduce((sum, row, i) => sum.add(row[i]), zero);
  }

  function character(table: HeckeCharacterTable = cellTable(algebra)): KazhdanLusztigCellCharacter {
    if (table.algebra !== algebra) {
      throw new RangeError('A cell character table requires the same parent Hecke algebra');
    }
    let result = characters.get(table);
    if (result === undefined) {
      result = cellCharacter(table, variable, trace);
      characters.set(table, result);
    }
    return result;
  }

  return Object.freeze({
    algebra,
    cell,
    dimension,
    convention,
    generator,
    matrix,
    trace,
    character,
    get generators(): readonly Matrix[] {
      return (generators ??= Object.freeze(algebra.group.rank.map(generator)));
    },
  });
}
