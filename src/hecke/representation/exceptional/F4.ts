// Geck two-parameter matrices from MIT Chevie.jl tbl/weylf4.jl.
// (C) 1994–2012 The Chevie Team; Copyright (c) 2025 Jean Michel and contributors.
// See LICENSES/Chevie.jl.txt and docs/hecke-explicit.md.
import { MultivariateLaurentPolynomial as P } from '../../../algebra/MultivariateLaurentPolynomial.js';
import type { HeckeAlgebra } from '../../HeckeAlgebra.js';
import { heckeCharacterTable } from '../../characters/HeckeCharacterTable.js';
import { f4Monomials, f4Parameters, f4Powers } from '../../characters/f4/F4Parameters.js';
import type { ExplicitHeckeRepresentation } from '../Explicit.js';
import { generatorModel, type Column, type GeneratorColumn } from '../TableauAction.js';
import { f4MatrixModels } from './F4Data.js';

/** A monomial to substitute for one normalized argument. */
type F4Argument = readonly [coefficient: 1 | -1, u: number, v: number];
/** Parameter substitution, optional diagram reversal and post-reversal sign twists. */
interface F4MatrixRow {
  readonly model: number;
  readonly arguments: readonly [F4Argument, F4Argument];
  readonly reverse: boolean;
  readonly twist: readonly [boolean, boolean];
}
const u: F4Argument = [1, 1, 0],
  v: F4Argument = [1, 0, 1],
  iu: F4Argument = [1, -1, 0],
  iv: F4Argument = [1, 0, -1],
  minus: F4Argument = [-1, 0, 0];

/** The character order of weylf4.jl, with the same native prime indices. */
const f4MatrixRows: readonly F4MatrixRow[] = [
  { model: 0, arguments: [u, v], reverse: false, twist: [false, false] },
  { model: 0, arguments: [u, minus], reverse: false, twist: [false, false] },
  { model: 0, arguments: [minus, v], reverse: false, twist: [false, false] },
  { model: 0, arguments: [minus, minus], reverse: false, twist: [false, false] },
  { model: 1, arguments: [u, v], reverse: false, twist: [false, false] },
  { model: 1, arguments: [minus, v], reverse: false, twist: [false, false] },
  { model: 1, arguments: [v, u], reverse: true, twist: [false, false] },
  { model: 1, arguments: [minus, u], reverse: true, twist: [false, false] },
  { model: 2, arguments: [u, v], reverse: false, twist: [false, false] },
  { model: 3, arguments: [u, v], reverse: false, twist: [false, false] },
  { model: 3, arguments: [u, iv], reverse: false, twist: [false, true] },
  { model: 3, arguments: [iu, v], reverse: false, twist: [true, false] },
  { model: 3, arguments: [iu, iv], reverse: false, twist: [true, true] },
  { model: 4, arguments: [u, v], reverse: false, twist: [false, false] },
  { model: 4, arguments: [iu, v], reverse: false, twist: [true, false] },
  { model: 5, arguments: [u, v], reverse: false, twist: [false, false] },
  { model: 6, arguments: [iu, iv], reverse: false, twist: [true, true] },
  { model: 6, arguments: [iu, v], reverse: false, twist: [true, false] },
  { model: 6, arguments: [u, iv], reverse: false, twist: [false, true] },
  { model: 6, arguments: [u, v], reverse: false, twist: [false, false] },
  { model: 7, arguments: [u, v], reverse: false, twist: [false, false] },
  { model: 7, arguments: [iu, iv], reverse: false, twist: [true, true] },
  { model: 7, arguments: [v, u], reverse: true, twist: [false, false] },
  { model: 7, arguments: [iv, iu], reverse: true, twist: [true, true] },
  { model: 8, arguments: [u, v], reverse: false, twist: [false, false] },
];

type F4Term = readonly [coefficient: bigint, u: number, v: number];
interface F4Entry {
  readonly generator: number;
  readonly row: number;
  readonly column: number;
  readonly terms: readonly (readonly [coefficient: bigint, powers: readonly number[]])[];
}

/** Apply the native substitutions before evaluating any parameters.
 * Combine equal monomials, including cancellations from arguments equal to −1. */
function f4Entries(index: number): {
  readonly dimension: number;
  readonly entries: readonly F4Entry[];
} {
  const descriptor = f4MatrixRows[index];
  const model = f4MatrixModels[descriptor.model];
  const entries: F4Entry[] = [];
  for (const [terms, positions] of model.blocks) {
    const transformed = new Map<string, F4Term>();
    for (const [c, i, j] of terms) {
      const [a, b] = descriptor.arguments;
      let coefficient = BigInt(c);
      if (a[0] === -1 && i % 2 !== 0) {
        coefficient = -coefficient;
      }
      if (b[0] === -1 && j % 2 !== 0) {
        coefficient = -coefficient;
      }
      const u = i * a[1] + j * b[1],
        v = i * a[2] + j * b[2];
      const key = [u, v].join(',');
      coefficient += transformed.get(key)?.[0] ?? 0n;
      transformed.set(key, [coefficient, u, v]);
    }
    const nonzero = [...transformed.values()].filter(([c]) => c !== 0n);
    for (const position of positions) {
      let s = position % 4;
      if (descriptor.reverse) {
        s = 3 - s;
      }
      let u = 0,
        v = 0,
        sign = 1n;
      if (descriptor.twist[Math.floor(s / 2)]) {
        sign = -1n;
        if (s < 2) {
          u = 1;
        } else {
          v = 1;
        }
      }
      entries.push({
        generator: s,
        row: Math.floor(position / 4) % model.dimension,
        column: Math.floor(position / (4 * model.dimension)),
        terms: nonzero.map(([c, i, j]) => [
          sign * c,
          f4Powers(Number(s < 2), Number(s >= 2), i + u, j + v),
        ]),
      });
    }
  }
  return { dimension: model.dimension, entries };
}

/** A diagonal monomial change clears a given root's negative powers if
 * h_target ≤ h_source + exponent for every term. Bellman–Ford finds such
 * integer potentials. A negative cycle proves this diagonal ansatz fails. */
function potential(
  entries: readonly F4Entry[],
  dimension: number,
  root: number,
): readonly number[] {
  const heights = Array<number>(dimension).fill(0);
  for (let k = 0; k < dimension; k++) {
    let changed = false;
    for (const e of entries) {
      for (const [, powers] of e.terms) {
        const bound = heights[e.column] + powers[root];
        if (heights[e.row] > bound) {
          heights[e.row] = bound;
          changed = true;
        }
      }
    }
    if (!changed) {
      return heights;
    }
  }
  throw new Error('Negative cycle in the F4 polynomial basis data');
}

/** All 25 native rows over arbitrary ordered root pairs in the coefficient ring. */
export function f4Representation(
  algebra: HeckeAlgebra,
  index: number,
): ExplicitHeckeRepresentation {
  const frame = algebra.group.cartantype[0][1];
  const monomial = f4Monomials(f4Parameters(algebra));
  const { dimension, entries } = f4Entries(index);
  // The source degree-12 and degree-8 bases are sheared during extraction.
  // Scale each coordinate before evaluating even a single root.
  const heights = Array.from({ length: 4 }, (_, r) => potential(entries, dimension, r));
  const columns = Array.from({ length: 4 }, () => new Map<number, Map<number, P>>());
  for (const e of entries) {
    let value = P.of(0);
    for (const [coefficient, powers] of e.terms) {
      const scaled = powers.map((p, r) => p + heights[r][e.column] - heights[r][e.row]);
      value = value.add(monomial(coefficient, scaled));
    }
    if (value.isZero) {
      continue;
    }
    let column = columns[e.generator].get(e.column);
    if (column === undefined) {
      column = new Map<number, P>();
      columns[e.generator].set(e.column, column);
    }
    column.set(e.row, value);
  }
  const empty: Column = new Map<number, P>();
  const generator: GeneratorColumn = (s, j) => columns[s].get(j) ?? empty;
  const table = heckeCharacterTable(algebra);
  const { label, parameter } = table.row(index);
  if (parameter.family !== 'F4' || parameter.kind !== 'character') {
    throw new RangeError('Expected a native F4 character row');
  }
  return generatorModel(
    algebra,
    frame,
    dimension,
    generator,
    { label, parameter, rootProduct: undefined },
    () => 25n,
    () => table,
  );
}
