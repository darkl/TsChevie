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
interface Transition {
  readonly s: number;
  readonly from: number;
  /** Entries in the earlier cyclic basis. */
  readonly coefficients: Vector;
  /** Nonzero exactly when this transition introduces a new pivot. */
  readonly leading: Rational;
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
function unit(index: number): MutableVector {
  return new Map([[index, Rational.of(1)]]);
}
function apply(columns: readonly Vector[], vector: Vector): MutableVector {
  const result = new Map<number, Rational>();
  for (const [i, c] of vector) {
    addMultiple(result, columns[i], c);
  }
  return result;
}
function divide(vector: MutableVector, value: Rational): void {
  for (const [i, x] of vector) {
    vector.set(i, x.div(value));
  }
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
      const coefficients = new Map<number, Rational>();
      for (const [i, pivot] of pivots.entries()) {
        const c = residual.get(pivot.index);
        if (c !== undefined) {
          coefficients.set(i, c);
          addMultiple(residual, pivot.vector, c.neg());
        }
      }
      let leading = Rational.of(0);
      const first = residual.entries().next();
      if (!first.done) {
        const [index, c] = first.value;
        leading = c;
        divide(residual, c);
        pivots.push({ index, vector: residual });
      }
      transitions.push({ s, from, coefficients, leading });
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
function imposeRelation(candidates: readonly Candidate[]): Candidate[] {
  const constraints = new Map<number, Candidate>();
  const kernel: Candidate[] = [];
  for (const images of candidates) {
    const defect = images[images.length - 1];
    for (const [i, previous] of constraints) {
      const c = defect.get(i);
      if (c !== undefined) {
        const scalar = c.neg();
        for (const [j, v] of previous.entries()) {
          addMultiple(images[j], v, scalar);
        }
      }
    }
    const first = defect.entries().next();
    if (first.done) {
      images.pop();
      kernel.push(images);
    } else {
      const [index, c] = first.value;
      for (const v of images) {
        divide(v, c);
      }
      constraints.set(index, images);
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
