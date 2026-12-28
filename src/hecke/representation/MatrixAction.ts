// Equal-weight sign convention compared with MIT Chevie.jl KL.jl and Chars.jl.
// Copyright (c) 2025 Jean Michel and contributors. See LICENSES/Chevie.jl.txt.
import { MultivariateLaurentPolynomial as Polynomial } from '../../algebra/MultivariateLaurentPolynomial.js';
import type { Word } from '../../coxeter/Coxeter.js';
import { HeckeElement } from '../HeckeElement.js';
import type { HeckeCharacterTable } from '../characters/HeckeCharacterTable.js';
import type { HeckeAlgebra } from '../HeckeAlgebra.js';
import { defaultTable, representationCharacter } from './Character.js';
import type {
  HeckeRepresentation,
  IndexedHeckeRepresentation,
  HeckeRepresentationColumn,
  HeckeRepresentationCharacter,
  HeckeRepresentationMatrix as Matrix,
} from './Types.js';

type Input = Word | HeckeElement;
/** Sparse intermediate, indexed by target row. */
export type Column = ReadonlyMap<number, Polynomial>;
/** Shared word and element operations on providers supporting sparse columns. */
export type IndexedAction = Pick<IndexedHeckeRepresentation, 'column' | 'trace'>;

/** Validate a source index before visiting any sparse action. */
export function checkSource(source: number, dimension: number): void {
  if (!Number.isSafeInteger(source) || source < 0 || source >= dimension) {
    throw new RangeError('Source column outside the representation basis');
  }
}

/** Freeze sorted sparse entries in the common public column format. */
export function immutableColumn(image: Column): HeckeRepresentationColumn {
  return Object.freeze(
    [...image]
      .filter(([, coefficient]) => !coefficient.isZero)
      .sort(([i], [j]) => i - j)
      .map(([row, coefficient]) => Object.freeze({ row, coefficient })),
  );
}

function checkGenerator(s: number, rank: number): void {
  if (!Number.isSafeInteger(s) || s < 0 || s >= rank) {
    throw new RangeError('An action requires a valid simple-generator index');
  }
}

function checkParent(input: HeckeElement, algebra: HeckeAlgebra): void {
  if (input.algebra !== algebra) {
    throw new RangeError('A representation requires the same parent Hecke algebra');
  }
}

/**
 * Extend a representation on written words to arbitrary linear combinations.
 * The provider may accumulate diagonal coefficients in a cheaper ring before
 * lifting them to the parent. Neither operation asks for a dense matrix.
 */
export function indexedAction<G>(
  algebra: HeckeAlgebra,
  dimension: number,
  generators: readonly G[],
  wordColumn: (steps: readonly G[], source: number) => Column,
  wordTrace: (steps: readonly G[]) => Polynomial,
): IndexedAction {
  // Array.from visits holes too. Validate indices before reading a generator
  // in the ambient frame, whether it is a tableau step, graph or tensor factor.
  function steps(word: Word): readonly G[] {
    return Array.from(word, (s) => {
      checkGenerator(s, generators.length);
      return generators[s];
    });
  }
  function image(input: Input, source: number): Column {
    if (!(input instanceof HeckeElement)) {
      return wordColumn(steps(input), source);
    }
    checkParent(input, algebra);
    const entries = new Map<number, Polynomial>();
    for (const { word, coefficient } of input.terms) {
      for (const [row, c] of wordColumn(steps(word), source)) {
        const value = c.mul(coefficient).add(entries.get(row) ?? 0);
        entries.set(row, value);
      }
    }
    return entries;
  }
  function column(input: Input, source: number): HeckeRepresentationColumn {
    checkSource(source, dimension);
    return immutableColumn(image(input, source));
  }
  function trace(input: Input): Polynomial {
    if (!(input instanceof HeckeElement)) {
      return wordTrace(steps(input));
    }
    checkParent(input, algebra);
    let sum = Polynomial.of(0);
    for (const { word, coefficient } of input.terms) {
      sum = sum.add(wordTrace(steps(word)).mul(coefficient));
    }
    return sum;
  }
  return { column, trace };
}

const zero = Polynomial.of(0);
const one = Polynomial.of(1);

/** Mutable diagonal matrix for assembling an action before freezing its rows. */
export function diagonal(n: number, entry: Polynomial): Polynomial[][] {
  if (n > 0xffffffff) {
    throw new RangeError(
      'Dense matrix dimension exceeds the array length limit. Use column or trace',
    );
  }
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

/** Share frozen generator matrices, written products and class-lift traces
 * between the C-prime quotient and the independent W-graph construction. */
export function representation<T>(
  algebra: HeckeAlgebra,
  dimension: number,
  metadata: T,
  build: ((s: number) => Polynomial[][]) | IndexedAction,
  reference:
    | string
    | (() => HeckeRepresentationCharacter)
    | {
        resolve(table: HeckeCharacterTable): HeckeRepresentationCharacter;
      },
  tableFor: () => HeckeCharacterTable = () => defaultTable(algebra),
): T & HeckeRepresentation {
  const matrices = new Map<number, Matrix>();
  const characters = new WeakMap<HeckeCharacterTable, HeckeRepresentationCharacter>();
  let generators: readonly Matrix[] | undefined;
  let identity: Matrix | undefined;

  function generator(s: number): Matrix {
    checkGenerator(s, algebra.group.rank.length);
    const previous = matrices.get(s);
    if (previous !== undefined) {
      return previous;
    }

    let rows: Polynomial[][];
    if (typeof build === 'function') {
      rows = build(s);
    } else {
      rows = diagonal(dimension, zero);
      for (let source = 0; source < dimension; source++) {
        for (const { row, coefficient } of build.column([s], source)) {
          rows[row][source] = coefficient;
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

  function matrix(input: Input): Matrix {
    if (!(input instanceof HeckeElement)) {
      return product(input);
    }
    checkParent(input, algebra);
    const rows = diagonal(dimension, zero);
    for (const { word, coefficient } of input.terms) {
      for (const [i, row] of product(word).entries()) {
        addRow(rows[i], row, coefficient);
      }
    }
    return immutable(rows);
  }

  function trace(input: Input): Polynomial {
    if (typeof build !== 'function') {
      return build.trace(input);
    }
    return matrix(input).reduce((sum, row, i) => sum.add(row[i]), zero);
  }

  function character(table: HeckeCharacterTable = tableFor()): HeckeRepresentationCharacter {
    if (table.algebra !== algebra) {
      throw new RangeError('A character table requires the same parent Hecke algebra');
    }
    let result = characters.get(table);
    if (result === undefined) {
      if (typeof reference === 'object') {
        result = reference.resolve(table);
      } else {
        result = representationCharacter(table, reference, trace);
      }
      characters.set(table, result);
    }
    return result;
  }

  return Object.freeze({
    algebra,
    ...metadata,
    dimension,
    generator,
    matrix,
    trace,
    character,
    get generators(): readonly Matrix[] {
      return (generators ??= Object.freeze(algebra.group.rank.map(generator)));
    },
  });
}
