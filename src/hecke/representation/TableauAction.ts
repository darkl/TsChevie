import { MultivariateLaurentPolynomial as P } from '../../algebra/MultivariateLaurentPolynomial.js';
import type { Word } from '../../coxeter/Coxeter.js';
import type { HeckeAlgebra } from '../HeckeAlgebra.js';
import type { HeckeCharacterTable } from '../characters/HeckeCharacterTable.js';
import { arrayLength } from '../characters/products/TableIndex.js';
import { defaultTable, orderedCharacter } from './Character.js';
import { indexedAction, representation, type Column, type IndexedAction } from './MatrixAction.js';
import type { HeckeRepresentationCharacter, IndexedHeckeRepresentation } from './Types.js';

export type { Column } from './MatrixAction.js';
export type GeneratorColumn = (s: number, index: number) => Column;

/** Cache only reached columns. Internal generators use indices in the identified frame. */
export function cachedGenerator(rank: number, compute: GeneratorColumn): GeneratorColumn {
  const columns = Array.from({ length: rank }, () => new Map<number, Column>());
  return (s: number, index: number): Column => {
    const cache = columns[s];
    let image = cache.get(index);
    if (image === undefined) {
      image = compute(s, index);
      cache.set(index, image);
    }
    return image;
  };
}

/** Apply a generator plus an optional scalar times the identity to a sparse column. */
export function applyGenerator(
  generator: GeneratorColumn,
  s: number,
  vector: Column,
  correction?: P,
): Column {
  const next = new Map<number, P>();
  for (const [source, factor] of vector) {
    if (correction !== undefined) {
      add(source, correction);
    }
    for (const [row, x] of generator(s, source)) {
      add(row, x);
    }
    function add(row: number, x: P): void {
      const coefficient = x.mul(factor).add(next.get(row) ?? 0);
      if (coefficient.isZero) {
        next.delete(row);
      } else {
        next.set(row, coefficient);
      }
    }
  }
  return next;
}

/** Multiply on the left in the supplied ambient frame. Every diagonal entry
 * used for a trace comes from the sparse action itself. */
export function generatorAction(
  algebra: HeckeAlgebra,
  frame: Word,
  dimension: number,
  generator: GeneratorColumn,
): IndexedAction {
  const one = P.of(1);
  const local = Array<number>(frame.length);
  for (const [i, s] of frame.entries()) {
    local[s] = i;
  }

  function product(steps: Word, index: number): Column {
    if (steps.length === 0) {
      return new Map([[index, one]]);
    }
    let vector = generator(steps[steps.length - 1], index);
    for (let j = steps.length - 2; j >= 0; j--) {
      vector = applyGenerator(generator, steps[j], vector);
    }
    return vector;
  }
  function trace(steps: Word): P {
    if (steps.length === 0) {
      return P.of(dimension);
    }
    let total = P.of(0);
    for (let i = 0; i < dimension; i++) {
      const value = product(steps, i).get(i);
      if (value !== undefined) {
        total = total.add(value);
      }
    }
    return total;
  }
  return indexedAction(algebra, dimension, local, product, trace);
}

/** A generic label with a certified full sweep of the ordered class lifts. */
export function generatorModel<T extends { readonly label: string }>(
  algebra: HeckeAlgebra,
  frame: Word,
  dimension: number,
  generator: GeneratorColumn,
  metadata: T,
  axisSize: () => bigint,
  selectTable: () => HeckeCharacterTable = () => defaultTable(algebra),
): T & IndexedHeckeRepresentation {
  const action = generatorAction(algebra, frame, dimension, generator);
  let ordered: HeckeCharacterTable | undefined;
  function tableFor(): HeckeCharacterTable {
    if (ordered === undefined) {
      // Refuse impossible dense axes before enumerating any partitions.
      arrayLength(axisSize());
      ordered = selectTable();
    }
    return ordered;
  }
  return representation(
    algebra,
    dimension,
    { ...metadata, column: action.column },
    action,
    {
      resolve(table: HeckeCharacterTable): HeckeRepresentationCharacter {
        const row = table.rowLabels.indexOf(metadata.label);
        return orderedCharacter(
          table,
          row,
          table.classWords.map((word) => action.trace(word)),
        );
      },
    },
    tableFor,
  );
}
