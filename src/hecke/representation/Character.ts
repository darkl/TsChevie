// Ordinary scalar product convention of MIT Chevie.jl KL.jl, character(c).
// Copyright (c) 2025 Jean Michel and contributors. See LICENSES/Chevie.jl.txt.
import { MultivariateLaurentPolynomial as Polynomial } from '../../algebra/MultivariateLaurentPolynomial.js';
import { safeNumber } from '../../algebra/Rational.js';
import type { Word } from '../../coxeter/Coxeter.js';
import type { HeckeAlgebra } from '../HeckeAlgebra.js';
import {
  heckeCharacterTable,
  type HeckeCharacterTable,
} from '../characters/HeckeCharacterTable.js';
import type { HeckeRepresentationCharacter } from './Types.js';

const tables = new WeakMap<HeckeAlgebra, HeckeCharacterTable>();

/** Share the ordered default table across representations of one parent. */
export function defaultTable(algebra: HeckeAlgebra): HeckeCharacterTable {
  let table = tables.get(algebra);
  if (table === undefined) {
    table = heckeCharacterTable(algebra);
    tables.set(algebra, table);
  }
  return table;
}

/** Apply one component of a Kronecker matrix, with the last component fastest. */
function transform(
  vector: readonly bigint[],
  matrix: readonly (readonly bigint[])[],
  stride: number,
): bigint[] {
  const out = Array<bigint>(vector.length);
  const block = stride * matrix.length;
  for (let start = 0; start < vector.length; start += block) {
    for (let offset = 0; offset < stride; offset++) {
      const base = start + offset;
      for (const [i, row] of matrix.entries()) {
        let sum = 0n;
        for (const [j, entry] of row.entries()) {
          sum += entry * vector[base + j * stride];
        }
        out[base + i * stride] = sum;
      }
    }
  }
  return out;
}

/**
 * At v=1 the ordered rows specialize to real Weyl characters. Take their
 * class-size weighted scalar products in that exact order, retaining any
 * row permutation induced by the selected splitting roots.
 *
 * For component k, fix every other row and column at position zero. The
 * resulting submatrix is the k-th table multiplied by the degrees of the other
 * first rows. Their product over k is d_0^(r-1), for r components and
 * d_0 the degree of the first product row. This avoids a dense product table
 * even when a component's first row has degree greater than one.
 */
function innerProducts(
  table: HeckeCharacterTable,
  values: readonly Polynomial[],
  variable: string,
): readonly number[] {
  const atOne = (p: Polynomial): bigint => p.evaluate({ [variable]: 1 }).toBigInt();
  let vector = values.map((value, j) => atOne(value) * table.column(j).classSize);
  let stride = vector.length;
  let divisor = table.order;
  for (const [k, size] of table.factorSizes.entries()) {
    stride /= size;
    const block = Array.from({ length: size }, (_, i) =>
      Array.from({ length: size }, (_, j) => atOne(table.value(i * stride, j * stride))),
    );
    vector = transform(vector, block, stride);
    if (k > 0) {
      divisor *= block[0][0];
    }
  }
  return Object.freeze(
    vector.map((x) => {
      if (x < 0n || x % divisor !== 0n) {
        throw new Error('Weyl specialization does not give nonnegative integral multiplicities');
      }
      return safeNumber(x / divisor);
    }),
  );
}

/** Check a known generic constituent against its matrix-derived class
 * traces. At singular roots the irreducible label is still the generic one. */
export function orderedCharacter(
  table: HeckeCharacterTable,
  row: number,
  values: readonly Polynomial[],
  matrixColumns?: readonly number[],
): HeckeRepresentationCharacter {
  if (row < 0 || BigInt(row) >= table.size || BigInt(values.length) !== table.size) {
    throw new RangeError('Unknown ordered Hecke character or incorrect number of class traces');
  }
  for (const [j, x] of values.entries()) {
    if (!x.equals(table.value(row, j))) {
      throw new Error('Hecke character expansion failed at class column ' + j);
    }
  }
  const multiplicities = Object.freeze(values.map((_, i) => Number(i === row)));
  return Object.freeze({
    table,
    values: Object.freeze(values),
    multiplicities,
    constituents: Object.freeze([row]),
    ...(matrixColumns !== undefined && { matrixColumns: Object.freeze(matrixColumns) }),
  });
}

/**
 * These E8 columns distinguish each irreducible from every other genuine
 * character, including reducible sums. See docs/hecke-wgraphs.md and
 * test/hecke-e8-character-separation.test.ts for the Weyl calculation.
 * A Laurent identity here specializes to that calculation at v=1.
 */
export const e8Columns: readonly number[] = Object.freeze([0, 65, 3, 7, 6, 13, 27, 64]);

/** Identify a single row from the action alone. At a singular parameter
 * reuse the generic index, since specialized traces may be identical. */
function e8Row(
  table: HeckeCharacterTable,
  model: string | HeckeRepresentationCharacter,
  sampled: ReadonlyMap<number, Polynomial>,
): HeckeRepresentationCharacter | undefined {
  function matches(i: number): boolean {
    for (const [j, value] of sampled) {
      if (!value.equals(table.value(i, j))) {
        return false;
      }
    }
    return true;
  }
  let row: number;
  if (typeof model === 'string') {
    row = table.rowLabels.findIndex((_, i) => matches(i));
    if (row < 0) {
      return undefined;
    }
  } else {
    row = model.constituents[0];
    if (!matches(row)) {
      throw new Error('E8 graph and table use incompatible splitting choices');
    }
  }
  const values = Object.freeze(
    table.classWords.map((_, j) => sampled.get(j) ?? table.value(row, j)),
  );
  return orderedCharacter(table, row, values, e8Columns);
}

/**
 * Try the E8 separating lifts first. Otherwise specialize to find candidate
 * multiplicities and verify every lift in the original Laurent ring.
 */
export function representationCharacter(
  table: HeckeCharacterTable,
  reference: string | (() => HeckeRepresentationCharacter),
  trace: (word: Word) => Polynomial,
): HeckeRepresentationCharacter {
  let model: string | HeckeRepresentationCharacter;
  if (typeof reference === 'string') {
    model = reference;
  } else {
    model = reference();
  }
  const sampled = new Map<number, Polynomial>();
  if (table.family === 'E8' && (typeof model === 'string' || model.matrixColumns !== undefined)) {
    for (const j of e8Columns) {
      sampled.set(j, trace(table.column(j).word));
    }
    const result = e8Row(table, model, sampled);
    if (result !== undefined) {
      return result;
    }
  }
  const values = Object.freeze(
    Array.from(
      { length: safeNumber(table.size) },
      (_, j) => sampled.get(j) ?? trace(table.column(j).word),
    ),
  );
  let multiplicities: readonly number[];
  if (typeof model === 'string') {
    multiplicities = innerProducts(table, values, model);
  } else {
    multiplicities = model.multiplicities;
  }
  const constituents = Object.freeze(multiplicities.flatMap((m, i) => Array<number>(m).fill(i)));
  for (const [j, value] of values.entries()) {
    const sum = constituents.reduce((acc, i) => acc.add(table.value(i, j)), Polynomial.of(0));
    if (!sum.equals(value)) {
      throw new Error('Hecke character expansion failed at class column ' + j);
    }
  }
  return Object.freeze({ table, values, multiplicities, constituents });
}
