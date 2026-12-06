// Actual/almost symbols and Fourier conventions follow MIT Chevie.jl tbl/weyl2d.jl.
// (C) Frank Luebeck 1994-2001.
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
import { Rational } from '../../algebra/Rational.js';
import {
  bipartitions,
  ClassicalSymbol,
  symbolFromBipartition,
  type SymbolRows,
} from '../classical/characters/ClassicalSymbols.js';
import { twistedDCharacterParameters } from './TwistedDCharacters.js';

/** One similarity family, retaining the established actual/almost Fourier order. */
export interface TwistedDCharacterFamily {
  readonly entries: readonly number[];
  readonly singles: readonly number[];
  readonly characterIndices: readonly number[];
  readonly fourier: readonly (readonly Rational[])[];
}

/** Sparse symbol data shared by standalone characters and the value-table provider. */
export interface TwistedDCharacterBasis {
  readonly symbols: readonly ClassicalSymbol[];
  /** Oriented almost-character beta sets, indexed in the actual-character order. */
  readonly almostSymbols: readonly SymbolRows[];
  readonly almostSeries: readonly (readonly number[])[];
  readonly families: readonly TwistedDCharacterFamily[];
}

interface TwistedDSymbolData extends TwistedDCharacterBasis {
  /** Literal CHEVIE decomposition in the common global index order; its two bases differ. */
  readonly fourier: readonly (readonly Rational[])[];
  /** Transpose used for actual-by-almost value reconstruction. */
  readonly inverseFourier: readonly (readonly Rational[])[];
}

const basisCache = new Map<number, TwistedDCharacterBasis>();
const denseCache = new Map<number, TwistedDSymbolData>();

/** Move the least unpaired entry between rows, then normalize the resulting actual symbol. */
function actualSymbol(rows: SymbolRows): ClassicalSymbol {
  const singles = rows.flat().filter((x) => !rows[0].includes(x) || !rows[1].includes(x));
  const entry = Math.min(...singles);

  return new ClassicalSymbol(
    rows.map((row) => {
      if (row.includes(entry)) {
        return row.filter((x) => x !== entry);
      }

      return [...row, entry].sort((a, b) => a - b);
    }) as [number[], number[]],
  );
}

/**
 * Construct actual symbols of defect 2 modulo 4 and their distinct almost basis.
 * The defect-zero almost series uses preferred extensions; subsequent defects
 * are multiples of four with alternating orientation. Pair each basis inside
 * a similarity family by the parity of the intersection of its sharp subsets.
 * CHEVIE fixes the last vector's sign in a sixteen-character family in both
 * bases; this family convention is independent of the ambient rank.
 */
export function twistedDCharacterBasis(rank: number): TwistedDCharacterBasis {
  const prior = basisCache.get(rank);

  if (prior !== undefined) {
    return prior;
  }

  const symbols: ClassicalSymbol[] = [];

  for (let defect = 2; BigInt(defect) ** 2n / 4n <= BigInt(rank); defect += 4) {
    for (const pair of bipartitions(rank - (defect * defect) / 4)) {
      symbols.push(ClassicalSymbol.fromBipartition(pair, defect));
    }
  }

  const indices = new Map(symbols.map((symbol, i) => [symbol.toString(), i]));
  const almostSymbols = Array<SymbolRows>(symbols.length);
  const almostSeries: number[][] = [];

  for (let defect = 0; BigInt(defect) ** 2n / 4n <= BigInt(rank); defect += 4) {
    let parameters = bipartitions(rank - (defect * defect) / 4);

    if (defect === 0) {
      parameters = twistedDCharacterParameters(rank);
    }

    const series: number[] = [];

    for (const pair of parameters) {
      let rows = symbolFromBipartition(pair, defect);

      if ((defect / 4) % 2 !== 0) {
        rows = [rows[1], rows[0]];
      }

      const index = indices.get(actualSymbol(rows).toString());

      if (index === undefined) {
        throw new Error('Missing twisted-D actual symbol');
      }

      almostSymbols[index] = Object.freeze(rows);
      series.push(index);
    }

    // CHEVIE identifies relative B1 with A1, whose character order is reversed.
    if (defect !== 0 && rank - (defect * defect) / 4 === 1) {
      series.reverse();
    }

    almostSeries.push(series);
  }

  const familyKeys = symbols.map((symbol) =>
    JSON.stringify(symbol.rows.flat().sort((a, b) => a - b)),
  );
  const families = new Map<string, number[]>();

  for (const [i, key] of familyKeys.entries()) {
    const members = families.get(key) ?? [];
    members.push(i);
    families.set(key, members);
  }

  // A common shift of both beta sets leaves these subsets and their parity pairing unchanged.
  const sharp = (rows: SymbolRows, singles: readonly number[]): Set<number> => {
    const lower = new Set(rows[1]);

    return new Set(singles.filter((x, i) => lower.has(x) !== (i % 2 === 0)));
  };
  const blocks: readonly TwistedDCharacterFamily[] = Object.freeze(
    [...families.values()].map((members) => {
      const representative = symbols[members[0]].rows;
      const entries = representative.flat().sort((a, b) => a - b);
      const singles = entries.filter(
        (x) => !representative[0].includes(x) || !representative[1].includes(x),
      );
      const denominator = 2n ** BigInt(Math.floor((singles.length - 1) / 2));
      const fourier = members.map((i) => {
        const actual = sharp(symbols[i].rows, singles);

        return Object.freeze(
          members.map((j) => {
            const almost = sharp(almostSymbols[j], singles);
            const intersection = [...actual].filter((x) => almost.has(x)).length;
            let sign = 1;

            if (intersection % 2 !== 0) {
              sign = -sign;
            }

            if (members.length === 16) {
              if (i === members.at(-1)) {
                sign = -sign;
              }

              if (j === members.at(-1)) {
                sign = -sign;
              }
            }

            return new Rational(sign, denominator);
          }),
        );
      });

      return Object.freeze({
        entries: Object.freeze(entries),
        singles: Object.freeze(singles),
        characterIndices: Object.freeze(members),
        fourier: Object.freeze(fourier),
      });
    }),
  );

  const result = Object.freeze({
    symbols: Object.freeze(symbols),
    almostSymbols: Object.freeze(almostSymbols),
    almostSeries: Object.freeze(almostSeries.map((row) => Object.freeze(row))),
    families: blocks,
  });
  basisCache.set(rank, result);

  return result;
}

/**
 * Expand the shared sparse Fourier families only when value reconstruction needs
 * a global matrix. Standalone character metadata uses twistedDCharacterBasis
 * directly; the stored matrix and its transpose keep the existing value convention.
 */
export function twistedDSymbols(rank: number): TwistedDSymbolData {
  const prior = denseCache.get(rank);

  if (prior !== undefined) {
    return prior;
  }

  const basis = twistedDCharacterBasis(rank);
  const fourier = basis.symbols.map(() =>
    Array<Rational>(basis.symbols.length).fill(new Rational(0)),
  );

  for (const family of basis.families) {
    for (const [i, globalRow] of family.characterIndices.entries()) {
      for (const [j, globalColumn] of family.characterIndices.entries()) {
        fourier[globalRow][globalColumn] = family.fourier[i][j];
      }
    }
  }

  const result = Object.freeze({
    ...basis,
    fourier: Object.freeze(fourier.map((row) => Object.freeze(row))),
    inverseFourier: Object.freeze(
      basis.symbols.map((_, actual) => Object.freeze(fourier.map((row) => row[actual]))),
    ),
  });
  denseCache.set(rank, result);

  return result;
}
