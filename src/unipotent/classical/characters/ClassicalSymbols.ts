// Two-row symbols and Fourier families follow Chevie.jl src/Symbols.jl and
// src/Families.jl (MIT). Tuple enumeration follows Combinat.jl 0.1.6 (MIT).
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES.
import { Rational, safeNumber } from '../../../algebra/Rational.js';

/**
 * An ordered pair of partitions, each with nonincreasing positive integer parts.
 */
export type Bipartition = readonly [readonly number[], readonly number[]];
/**
 * Two beta sets, each a strictly increasing sequence of nonnegative integers.
 */
export type SymbolRows = readonly [readonly number[], readonly number[]];
type PartitionTuple = readonly (readonly number[])[];
const tupleCache = new Map<string, readonly PartitionTuple[]>();

function checkRank(rank: number): void {
  if (!Number.isSafeInteger(rank) || rank < 0) {
    throw new RangeError('Rank must be a nonnegative safe integer');
  }
}

/** Colored-cycle enumeration, in the classical character-table order. */
export function partitionTuples(rank: number, colors: number): readonly PartitionTuple[] {
  checkRank(rank);

  if (!Number.isSafeInteger(colors) || colors < 1) {
    throw new RangeError('The number of partition components must be positive');
  }

  const key = `${rank}:${colors}`,
    cached = tupleCache.get(key);

  if (cached) {
    return cached;
  }

  const empty = {
    tuple: Array.from({ length: colors }, () => [] as number[]),
    positions: Array<number>(Math.max(0, rank - 1)).fill(0),
  };
  type State = typeof empty;

  const clone = (state: State): State => ({
    tuple: state.tuple.map((p) => [...p]),
    positions: [...state.positions],
  });

  const partial: State[][] = Array.from({ length: Math.max(0, rank - 1) }, () => []);

  for (let part = 1; part <= Math.floor(rank / 2); part++) {
    for (let color = 0; color < colors; color++) {
      const state = clone(empty);
      state.tuple[color] = [part];
      state.positions[part - 1] = color;
      partial[part - 1].push(state);
    }

    for (let total = part + 1; total <= rank - part; total++) {
      for (const previous of partial[total - part - 1]) {
        for (let color = previous.positions[part - 1]; color < colors; color++) {
          const state = clone(previous);
          state.tuple[color].unshift(part);
          state.positions[part - 1] = color;
          partial[total - 1].push(state);
        }
      }
    }
  }

  const tuples: number[][][] = [];

  for (let part = 1; part < rank; part++) {
    for (const previous of partial[rank - part - 1]) {
      for (let color = previous.positions[part - 1]; color < colors; color++) {
        const state = clone(previous);
        state.tuple[color].unshift(part);
        tuples.push(state.tuple);
      }
    }
  }

  if (rank === 0) {
    tuples.push(empty.tuple);
  } else {
    for (let color = 0; color < colors; color++) {
      const tuple = clone(empty).tuple;
      tuple[color] = [rank];
      tuples.push(tuple);
    }
  }

  const result = Object.freeze(
    tuples.map((tuple) => Object.freeze(tuple.map((p) => Object.freeze(p)))),
  );
  tupleCache.set(key, result);

  return result;
}

export function bipartitions(rank: number): readonly Bipartition[] {
  return partitionTuples(rank, 2) as readonly Bipartition[];
}

function partition(row: readonly number[]): number[] {
  return row
    .map((x, i) => x - i)
    .reverse()
    .filter((x) => x !== 0);
}

export function comparePartitions(a: readonly number[], b: readonly number[]): number {
  for (let i = 0; i < Math.min(a.length, b.length); i++) {
    if (a[i] !== b[i]) {
      return a[i] - b[i];
    }
  }

  return a.length - b.length;
}

/** Oriented beta sets with a prescribed signed defect; also used by Springer symbols. */
export function symbolFromBipartition(pair: Bipartition, defect: number): SymbolRows {
  if (!Number.isSafeInteger(defect)) {
    throw new RangeError('Symbol defect must be a safe integer');
  }

  for (const p of pair) {
    for (let i = 0; i < p.length; i++) {
      if (!Number.isSafeInteger(p[i]) || p[i] < 1 || (i > 0 && p[i] > p[i - 1])) {
        throw new RangeError('A partition must have decreasing positive integer parts');
      }
    }
  }

  let shape: [number, number];

  if (defect < 0) {
    shape = [0, -defect];
  } else {
    shape = [defect, 0];
  }

  const shifts = shape.map((s, i) => s - pair[i].length),
    minimum = Math.min(...shifts);
  const rows = pair.map((p, index) => {
    const pad = shifts[index] - minimum;

    return Object.freeze([
      ...Array.from({ length: pad }, (_, i) => i),
      ...[...p].reverse().map((part, i) => safeNumber(BigInt(pad + i) + BigInt(part))),
    ]);
  });

  return Object.freeze([rows[0], rows[1]]);
}

/** Immutable normalized two-row symbol, modulo shifts and row interchange. */
export class ClassicalSymbol {
  /** Normalized beta sets, with the longer row first; equal lengths use partition order. */
  readonly rows: SymbolRows;
  /** Entry sum minus floor((total entries - 1)^2/4); the family's semisimple rank. */
  readonly rank: number;
  /** Nonnegative row-length difference after normalization. */
  readonly defect: number;
  /** The two constituents of a degenerate type D symbol, in upstream order. */
  readonly degeneracy?: 0 | 1;

  /**
   * Normalize two beta sets by simultaneous shifts and row interchange.
   * The longer row comes first; equal-length rows are ordered by their associated partitions.
   * The nonnegative defect is the row-length difference. Rank is the entry sum minus
   * floor((total number of entries - 1)^2/4).
   * An optional degeneracy 0 or 1 distinguishes the two type D constituents of equal rows.
   * @throws RangeError for invalid beta sets, an invalid degeneracy, or an unsafe rank.
   */
  constructor(input: SymbolRows, degeneracy?: 0 | 1) {
    if (!Array.isArray(input) || input.length !== 2) {
      throw new RangeError('A classical symbol requires two beta sets');
    }

    let rows = input.map((row) => [...row]);

    for (const row of rows) {
      for (let i = 0; i < row.length; i++) {
        if (!Number.isSafeInteger(row[i]) || row[i] < 0) {
          throw new RangeError('Beta sets require nonnegative safe integers');
        }

        if (i > 0 && row[i] <= row[i - 1]) {
          throw new RangeError('Beta sets must be strictly increasing');
        }
      }
    }

    while (rows[0][0] === 0 && rows[1][0] === 0) {
      rows = rows.map((row) => row.slice(1).map((x) => x - 1));
    }

    if (
      rows[0].length < rows[1].length ||
      (rows[0].length === rows[1].length &&
        comparePartitions(partition(rows[0]), partition(rows[1])) > 0)
    ) {
      rows.reverse();
    }

    if (degeneracy !== undefined) {
      if ((degeneracy !== 0 && degeneracy !== 1) || comparePartitions(rows[0], rows[1]) !== 0) {
        throw new RangeError('A degenerate symbol requires equal beta sets and index 0 or 1');
      }

      this.degeneracy = degeneracy;
    }

    this.rows = Object.freeze([Object.freeze(rows[0]), Object.freeze(rows[1])]);
    const count = BigInt(rows[0].length + rows[1].length);
    const total = rows.flat().reduce((s, x) => s + BigInt(x), 0n);
    this.rank = safeNumber(total - ((count - 1n) * (count - 1n)) / 4n);
    this.defect = rows[0].length - rows[1].length;
    Object.freeze(this);
  }

  /**
   * Convert two partitions to beta sets with a prescribed signed defect, then normalize the symbol.
   * The default defect is 1; negative defects are accepted before row normalization.
   * @throws RangeError for invalid partition parts, defect, or an unsafe resulting entry.
   */
  static fromBipartition(pair: Bipartition, defect: number = 1): ClassicalSymbol {
    return new ClassicalSymbol(symbolFromBipartition(pair, defect));
  }

  /**
   * Compare normalized rows and the optional type D constituent index.
   */
  equals(other: ClassicalSymbol): boolean {
    return this.toString() === other.toString();
  }

  /**
   * Return the stable label (upper|lower), appending #0 or #1 for a degenerate constituent.
   */
  toString(): string {
    let label = `(${this.rows[0].join(',')}|${this.rows[1].join(',')})`;

    if (this.degeneracy !== undefined) {
      label += '#' + this.degeneracy;
    }

    return label;
  }

  /**
   * Return copies of the two normalized beta sets.
   * This legacy row-only representation omits degeneracy; store the degeneracy property separately
   * when serializing the identity of a type D constituent.
   */
  toJSON(): number[][] {
    return this.rows.map((row) => [...row]);
  }
}

const symbolCache = new Map<number, readonly ClassicalSymbol[]>();

/** Unipotent symbols for split B/C: odd positive defects and all relative bipartitions. */
export function classicalSymbols(rank: number): readonly ClassicalSymbol[] {
  checkRank(rank);
  const cached = symbolCache.get(rank);

  if (cached) {
    return cached;
  }

  const result: ClassicalSymbol[] = [];

  for (let defect = 1; ; defect += 2) {
    const base = (BigInt(defect) ** 2n - 1n) / 4n;

    if (base > BigInt(rank)) {
      break;
    }

    for (const pair of bipartitions(rank - Number(base))) {
      result.push(ClassicalSymbol.fromBipartition(pair, defect));
    }
  }

  const frozen = Object.freeze(result);
  symbolCache.set(rank, frozen);

  return frozen;
}

function symmetricDifference(a: Set<number>, b: Set<number>): Set<number> {
  return new Set([...a].filter((x) => !b.has(x)).concat([...b].filter((x) => !a.has(x))));
}

/** Exact similarity-family data shared by Fourier blocks and character metadata. */
export interface SymbolFamilyData {
  readonly key: string;
  readonly entries: readonly number[];
  readonly singles: readonly number[];
  readonly selectedSingles: readonly number[];
  readonly denominator: bigint;
}

/**
 * Compute Lusztig's M-sharp subset from a normalized two-row symbol.
 * Similarity is determined by the entry multiset; periodic D constituents keep separate keys.
 */
export function symbolFamilyData(symbol: ClassicalSymbol): SymbolFamilyData {
  const entries = symbol.rows.flat().sort((a, b) => a - b);
  const singles = entries.filter((x) => entries.filter((y) => x === y).length === 1);
  const parity = singles.length % 2,
    lower = new Set(symbol.rows[1]);
  let subset = symmetricDifference(
    new Set(singles.filter((x) => !lower.has(x))),
    new Set(singles.filter((_, i) => i < singles.length - 1 && i % 2 === parity)),
  );

  if (parity === 1 && subset.size % 2 === 1) {
    subset = new Set(singles.filter((x) => !subset.has(x)));
  }

  let key = JSON.stringify(entries);

  if (symbol.degeneracy !== undefined) {
    key += '#' + symbol.degeneracy;
  }

  return Object.freeze({
    key,
    entries: Object.freeze(entries),
    singles: Object.freeze(singles),
    selectedSingles: Object.freeze([...subset].sort((a, b) => a - b)),
    denominator: 2n ** BigInt(Math.trunc((singles.length - 1) / 2)),
  });
}

/** Fourier pairing on the similarity families of classical symbols. */
export function classicalFourier(
  symbols: readonly ClassicalSymbol[],
): readonly (readonly Rational[])[] {
  const data = symbols.map(symbolFamilyData);

  return Object.freeze(
    data.map((a) =>
      Object.freeze(
        data.map((b) => {
          if (a.key !== b.key) {
            return new Rational(0);
          }

          const intersection = a.selectedSingles.filter((x) =>
            b.selectedSingles.includes(x),
          ).length;
          let sign = 1n;

          if (intersection % 2 !== 0) {
            sign = -1n;
          }

          return new Rational(sign, a.denominator);
        }),
      ),
    ),
  );
}

/** A type D character or signed cycle parameter; split constituents have an index. */
export interface EvenSignedParameter {
  readonly partitions: Bipartition;
  readonly degeneracy?: 0 | 1;
}
const evenCache = new Map<
  number,
  { characters: readonly EvenSignedParameter[]; classes: readonly EvenSignedParameter[] }
>();

/** Restrict signed permutations to an even number of negative cycles. */
export function evenSignedParameters(rank: number) {
  checkRank(rank);

  if (rank < 2) {
    throw new RangeError('Type D Weyl rank must be at least two');
  }

  const prior = evenCache.get(rank);

  if (prior) {
    return prior;
  }

  const characters: EvenSignedParameter[] = [],
    classes: EvenSignedParameter[] = [];

  for (const pair of bipartitions(rank)) {
    const cmp = comparePartitions(pair[0], pair[1]);

    if (cmp < 0) {
      characters.push(Object.freeze({ partitions: pair }));
    } else if (cmp === 0) {
      for (const degeneracy of [0, 1] as const) {
        characters.push(Object.freeze({ partitions: pair, degeneracy }));
      }
    }

    if (pair[1].length % 2 === 0) {
      if (pair[1].length === 0 && pair[0].every((x) => x % 2 === 0)) {
        for (const degeneracy of [0, 1] as const) {
          classes.push(Object.freeze({ partitions: pair, degeneracy }));
        }
      } else {
        classes.push(Object.freeze({ partitions: pair }));
      }
    }
  }

  const result = Object.freeze({
    characters: Object.freeze(characters),
    classes: Object.freeze(classes),
  });
  evenCache.set(rank, result);

  return result;
}

const typeDCache = new Map<number, readonly ClassicalSymbol[]>();

/** Split type D unipotent symbols: defects 0 modulo 4, retaining both periodic symbols. */
export function typeDSymbols(rank: number): readonly ClassicalSymbol[] {
  const prior = typeDCache.get(rank);

  if (prior) {
    return prior;
  }

  const result = evenSignedParameters(rank).characters.map(
    (p) => new ClassicalSymbol(symbolFromBipartition(p.partitions, 0), p.degeneracy),
  );

  for (let d = 4; BigInt(d) ** 2n / 4n <= BigInt(rank); d += 4) {
    for (const pair of bipartitions(rank - safeNumber(BigInt(d) ** 2n / 4n))) {
      result.push(ClassicalSymbol.fromBipartition(pair, d));
    }
  }

  const frozen = Object.freeze(result);
  typeDCache.set(rank, frozen);

  return frozen;
}
