// Actual/almost symbols and Fourier conventions follow MIT Chevie.jl tbl/weyl2d.jl.
// (C) Frank Luebeck 1994-2001.
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
import { Rational } from '../algebra/Rational.js';
import {
  bipartitions,
  ClassicalSymbol,
  symbolFromBipartition,
  type SymbolRows,
} from './ClassicalSymbols.js';
import { twistedDCharacterParameters } from './TwistedDCharacters.js';

interface TwistedDSymbolData {
  readonly symbols: readonly ClassicalSymbol[];
  /** Oriented almost-character beta sets, indexed in the actual-character order. */
  readonly almostSymbols: readonly SymbolRows[];
  readonly almostSeries: readonly (readonly number[])[];
  /** Almost-character rows and actual-character columns, as in CHEVIE's decomposition. */
  readonly fourier: readonly (readonly Rational[])[];
  /** Actual-character rows and almost-character columns: transpose of the real orthogonal matrix. */
  readonly inverseFourier: readonly (readonly Rational[])[];
}

const cache = new Map<number, TwistedDSymbolData>();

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
export function twistedDSymbols(rank: number): TwistedDSymbolData {
  const prior = cache.get(rank);

  if (prior) {
    return prior;
  }

  const symbols: ClassicalSymbol[] = [];

  for (let defect = 2; (defect * defect) / 4 <= rank; defect += 4) {
    for (const pair of bipartitions(rank - (defect * defect) / 4)) {
      symbols.push(ClassicalSymbol.fromBipartition(pair, defect));
    }
  }

  const indices = new Map(symbols.map((symbol, i) => [symbol.toString(), i]));
  const almostSymbols = Array<SymbolRows>(symbols.length);
  const almostSeries: number[][] = [];

  for (let defect = 0; (defect * defect) / 4 <= rank; defect += 4) {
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
  const fourier = symbols.map(() => symbols.map(() => new Rational(0)));

  for (const members of families.values()) {
    const representative = symbols[members[0]].rows;
    const singles = representative
      .flat()
      .filter((x) => !representative[0].includes(x) || !representative[1].includes(x))
      .sort((a, b) => a - b);
    const denominator = 2n ** BigInt(Math.floor((singles.length - 1) / 2));

    for (const i of members) {
      const actual = sharp(symbols[i].rows, singles);

      for (const j of members) {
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

        fourier[i][j] = new Rational(sign, denominator);
      }
    }
  }

  const result = Object.freeze({
    symbols: Object.freeze(symbols),
    almostSymbols: Object.freeze(almostSymbols),
    almostSeries: Object.freeze(almostSeries.map((row) => Object.freeze(row))),
    fourier: Object.freeze(fourier.map((row) => Object.freeze(row))),
    inverseFourier: Object.freeze(
      symbols.map((_, actual) => Object.freeze(fourier.map((row) => row[actual]))),
    ),
  });
  cache.set(rank, result);

  return result;
}
