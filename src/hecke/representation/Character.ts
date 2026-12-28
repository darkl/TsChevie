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

/**
 * Specialization determines candidate multiplicities. Certify the expansion
 * on every ordered lift by equality in the original Laurent polynomial ring.
 */
export function representationCharacter(
  table: HeckeCharacterTable,
  reference: string | (() => HeckeRepresentationCharacter),
  trace: (word: Word) => Polynomial,
): HeckeRepresentationCharacter {
  const values = Object.freeze(
    Array.from({ length: safeNumber(table.size) }, (_, j) => trace(table.column(j).word)),
  );
  // Cell parameters specialize directly at v=1. Other ordered graph roots
  // can be singular or multivariate. Use their universal model in that case.
  let multiplicities: readonly number[];
  if (typeof reference === 'string') {
    multiplicities = innerProducts(table, values, reference);
  } else {
    multiplicities = reference().multiplicities;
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
