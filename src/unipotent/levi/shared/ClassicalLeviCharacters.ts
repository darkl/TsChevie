// Relative B/C symbol conventions follow MIT Chevie.jl Symbols.jl and tbl/weylbc.jl.
// Jean Michel & Goetz Pfeiffer (C) 1994-2012.
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
import type { Bipartition, ClassicalSymbol } from '../../classical/characters/ClassicalSymbols.js';
import type { UnipotentCharacterParameter } from '../../UnipotentCharacterTypes.js';

/** Relative signed-Weyl parameter and positive odd defect of a B/C character. */
export interface ClassicalRelativeCharacter {
  readonly defect: number;
  readonly pair: Bipartition;
}

/** Remove the beta-set staircase, retaining the longer-row-first symbol convention. */
export function symbolBipartition(symbol: Pick<ClassicalSymbol, 'rows'>): Bipartition {
  const partition = (row: readonly number[]): readonly number[] =>
    row
      .map((x, i) => x - i)
      .reverse()
      .filter((x) => x > 0);

  return [partition(symbol.rows[0]), partition(symbol.rows[1])];
}

/** Read a classical relative character, including the partition labels of a rank-one A1 factor. */
export function classicalRelativeCharacter(
  parameter: UnipotentCharacterParameter,
): ClassicalRelativeCharacter {
  if (parameter.kind === 'symbol') {
    return { defect: parameter.symbol.defect, pair: symbolBipartition(parameter.symbol) };
  }

  if (parameter.kind === 'partition' && parameter.parts.length === 1 && parameter.parts[0] === 2) {
    return { defect: 1, pair: [[1], []] };
  }

  if (parameter.kind === 'partition' && parameter.parts.join(',') === '1,1') {
    return { defect: 1, pair: [[], [1]] };
  }

  throw new Error('A classical Levi factor requires a symbol or an A1 partition');
}
