// MIT Chevie.jl tbl/weyl2a.jl and Symbols.jl conventions.
// Frank Luebeck & Jean Michel (C) 1992--2001.
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
import { partitionName } from '../classical/characters/PartitionNames.js';
import { freezeMatrix } from '../../algebra/Matrix.js';
import type { Bipartition } from '../classical/characters/ClassicalSymbols.js';

/** A triangular 2-core and its normalized relative Weyl-group bipartition. */
export interface UnitaryPartitionData {
  readonly core: number;
  readonly relativeRank: number;
  readonly quotient: Bipartition;
}

/**
 * Compute the 2-core length and 2-quotient by the even and odd beta-set runners.
 * Removing each runner's staircase gives the quotient; the charge gives the triangular core.
 */
export function twoRunnerData(partition: readonly number[]): UnitaryPartitionData {
  const n = partition.reduce((a, b) => a + b, 0);

  let length = partition.length;

  if (length % 2 !== 0) {
    length++;
  }

  const runners: number[][] = [[], []];

  for (let i = 0; i < length; i++) {
    const value = (partition[i] ?? 0) + length - i - 1;

    runners[value % 2].push(Math.floor(value / 2));
  }

  const charge = runners[0].length - runners[1].length;
  let core = -charge;

  if (charge > 0) {
    core = charge - 1;
  }

  const quotient = runners.map((r) => r.map((x, i) => x - r.length + i + 1).filter((x) => x !== 0));

  if (core % 2 === 0) {
    quotient.reverse();
  }

  const size = (core * (core + 1)) / 2,
    rank = (n - size) / 2;

  return Object.freeze({
    core,
    relativeRank: rank,
    quotient: freezeMatrix(quotient) as Bipartition,
  });
}

/** Relative Weyl labels in CHEVIE's unitary diagram convention. */
export function unitaryPartitionData(partition: readonly number[]): UnitaryPartitionData {
  const data = twoRunnerData(partition);
  const { core, relativeRank: rank } = data;
  if (core !== 0 || rank !== 2) {
    return data;
  }
  const quotient = [...data.quotient];
  // CHEVIE normalizes the C2 relative root orientation to B2. Its root
  // interchange swaps the two corresponding linear character labels.
  if (quotient[0].length === 2) {
    quotient[0] = [];
    quotient[1] = [2];
  } else if (quotient[0].length === 0 && quotient[1][0] === 2) {
    quotient[0] = [1, 1];
    quotient[1] = [];
  }

  return Object.freeze({
    core,
    relativeRank: rank,
    quotient: freezeMatrix(quotient) as Bipartition,
  });
}

/** CHEVIE unitary character name, including relative A1/C2 numbering and cuspidal labels. */
export function unitaryCharacterName(partition: readonly number[]): string {
  const n = partition.reduce((sum, part) => sum + part, 0);

  if (n <= 2) {
    return partitionName(partition);
  }

  const { core, relativeRank: rank, quotient } = unitaryPartitionData(partition);
  const size = (core * (core + 1)) / 2;
  let relative = quotient.map(partitionName).join('.');

  if (rank === 1) {
    if (quotient[0].length === 0) {
      relative = '11';
    } else {
      relative = '2';
    }
  }

  if (size <= 1) {
    return relative;
  }

  const cuspidal = `^2A${size - 1}`;

  if (rank === 0) {
    return cuspidal;
  }

  return `${cuspidal}:${relative}`;
}
