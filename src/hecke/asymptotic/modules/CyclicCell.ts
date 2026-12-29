// The signed distinguished vector generates J e_d under the specialized
// Lusztig map (Geck, 0711.2522v4, Remark 2.11). Keep its relations over Q.
import { Rational } from '../../../algebra/Rational.js';
import type { Word } from '../../../coxeter/Coxeter.js';
import type { IndexedHeckeRepresentation } from '../../representation/Types.js';
import type { KazhdanLusztigCellRepresentation } from '../../cells/CellTypes.js';

export type Vector = ReadonlyMap<number, Rational>;
type MutableVector = Map<number, Rational>;
export type GeneratorColumns = readonly (readonly Vector[])[];
interface Pivot {
  readonly index: number;
  readonly vector: Vector;
}
interface Reduction {
  /** Coordinates in the earlier pivots, in insertion order. */
  readonly coefficients: Vector;
  /** Nonzero exactly when this transition introduces a new pivot. */
  readonly leading: Rational;
}
interface Transition extends Reduction {
  readonly s: number;
  readonly from: number;
}
export interface CyclicCell {
  readonly words: readonly Word[];
  readonly pivots: readonly Pivot[];
  readonly transitions: readonly Transition[];
}

/** Sparse elimination step, preserving exact zeros. */
export function addMultiple(target: MutableVector, value: Vector, scalar: Rational): void {
  if (scalar.numerator === 0n) {
    return;
  }
  for (const [i, x] of value) {
    const next = x.mul(scalar).add(target.get(i) ?? 0);
    if (next.numerator === 0n) {
      target.delete(i);
    } else {
      target.set(i, next);
    }
  }
}
/** The indicated basis column in a cell or an ordinary model. */
function unit(index: number): MutableVector {
  return new Map([[index, Rational.of(1)]]);
}
/** Left action on a single sparse rational column. */
function apply(columns: readonly Vector[], vector: Vector): MutableVector {
  const result = new Map<number, Rational>();
  for (const [i, c] of vector) {
    addMultiple(result, columns[i], c);
  }
  return result;
}
/** Normalize a nonzero pivot or its image with the same leading scalar. */
function divide(vector: MutableVector, value: Rational): void {
  for (const [i, x] of vector) {
    vector.set(i, x.div(value));
  }
}

/** Reduce in insertion order, extending the basis by a normalized residual.
 * The same elimination records cyclic transitions and tests relations on
 * possible images of the distinguished vector. */
function extend(pivots: Pivot[], residual: MutableVector): Reduction {
  const coefficients = new Map<number, Rational>();
  for (const [i, pivot] of pivots.entries()) {
    const c = residual.get(pivot.index);
    if (c !== undefined) {
      coefficients.set(i, c);
      addMultiple(residual, pivot.vector, c.neg());
    }
  }
  const first = residual.entries().next();
  if (first.done) {
    return { coefficients, leading: Rational.of(0) };
  }
  const [index, leading] = first.value;
  divide(residual, leading);
  pivots.push({ index, vector: residual });
  return { coefficients, leading };
}

/** Evaluate either kind of indexed model in its own ordered basis at v=1. */
export function ordinaryGenerators(
  model: IndexedHeckeRepresentation,
  variable: string,
): GeneratorColumns {
  return model.algebra.group.rank.map((s) =>
    Array.from({ length: model.dimension }, (_, j) => {
      const values = new Map<number, Rational>();
      for (const { row, coefficient } of model.column([s], j)) {
        const c = coefficient.evaluate({ [variable]: 1 });
        if (c.numerator !== 0n) {
          values.set(row, c);
        }
      }
      return values;
    }),
  );
}

/** Check an ordered Weyl class lift directly on the specialized generators.
 * Act on columns from the rightmost letter, including the rank-zero identity. */
export function ordinaryTrace(
  generators: GeneratorColumns,
  dimension: number,
  word: Word,
): Rational {
  if (word.length === 0) {
    return Rational.of(dimension);
  }
  let result = Rational.of(0);
  for (let j = 0; j < dimension; j++) {
    let column = generators[word[word.length - 1]][j];
    for (let k = word.length - 2; k >= 0 && column.size !== 0; k--) {
      column = apply(generators[word[k]], column);
    }
    result = result.add(column.get(j) ?? 0);
  }
  return result;
}

/** Build a triangular cyclic basis starting at t_d. Every generator transition
 * is recorded, including dependent ones. The resulting presentation depends
 * only on the cell and can be reused for different ordinary rows. */
export function cyclicCell(
  model: KazhdanLusztigCellRepresentation,
  source: number,
  variable: string,
): CyclicCell {
  const { cell: words } = model;
  const generators = ordinaryGenerators(model, variable);
  const pivots: Pivot[] = [{ index: source, vector: unit(source) }];
  const transitions: Transition[] = [];
  for (let from = 0; from < pivots.length; from++) {
    for (const [s, action] of generators.entries()) {
      const residual = apply(action, pivots[from].vector);
      transitions.push({ s, from, ...extend(pivots, residual) });
    }
  }
  if (pivots.length !== words.length) {
    throw new Error('Distinguished column does not generate the specialized left cell');
  }
  return { words, pivots, transitions };
}

// Each candidate stores the images of the pivots reached so far. For a
// dependent transition its last entry is the defect, which must vanish.
type Candidate = MutableVector[];
/** Row-reduce the defects and carry the same operations on candidate images.
 * A dependent defect supplies an element of the kernel of this relation. */
function imposeRelation(candidates: readonly Candidate[]): Candidate[] {
  const pivots: Pivot[] = [];
  const constraints: Candidate[] = [];
  const kernel: Candidate[] = [];
  for (const images of candidates) {
    const defect = images.pop();
    if (defect === undefined) {
      throw new Error('Missing cyclic relation defect');
    }
    const { coefficients, leading } = extend(pivots, defect);
    for (const [i, c] of coefficients) {
      const scalar = c.neg();
      for (const [j, v] of constraints[i].entries()) {
        addMultiple(images[j], v, scalar);
      }
    }
    if (leading.numerator === 0n) {
      kernel.push(images);
    } else {
      for (const v of images) {
        divide(v, leading);
      }
      constraints.push(images);
    }
  }
  return kernel;
}

/** A basis of Hom_W(Q Gamma,E), expressed on the original t_x labels.
 * Only the image of t_d is free. New pivots force images and every dependent
 * transition cuts out the kernel of its defect on the surviving candidates. */
export function intertwiners(
  cell: CyclicCell,
  generators: GeneratorColumns,
  dimension: number,
): readonly (readonly Vector[])[] {
  let candidates = Array.from({ length: dimension }, (_, i) => [unit(i)]);
  for (const { s, from, coefficients, leading } of cell.transitions) {
    for (const images of candidates) {
      const next = apply(generators[s], images[from]);
      for (const [i, c] of coefficients) {
        addMultiple(next, images[i], c.neg());
      }
      if (leading.numerator !== 0n) {
        divide(next, leading);
      }
      images.push(next);
    }
    if (leading.numerator === 0n) {
      candidates = imposeRelation(candidates);
      if (candidates.length === 0) {
        return [];
      }
    }
  }
  return candidates.map((images) => {
    const columns = Array<Vector>(cell.words.length);
    for (let i = cell.pivots.length - 1; i >= 0; i--) {
      const { index, vector } = cell.pivots[i];
      for (const [j, c] of vector) {
        if (j !== index) {
          addMultiple(images[i], columns[j], c.neg());
        }
      }
      columns[index] = images[i];
    }
    return columns;
  });
}
