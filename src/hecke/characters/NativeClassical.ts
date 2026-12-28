// Native classical metadata and words from MIT Chevie.jl weyla/bc/d.jl.
// Copyright (c) 2025 Jean Michel and contributors. See LICENSES/Chevie.jl.txt.
import type {
  Bipartition,
  EvenSignedParameter,
} from '../../unipotent/classical/characters/ClassicalSymbols.js';
import { partitionName } from '../../unipotent/classical/characters/PartitionNames.js';
import type { HeckeEvenSignedParameter } from './HeckeCharacterTypes.js';

/** CHEVIE's minimal representative: even, then odd zero-based offsets inside cycle blocks. */
export function typeAClassWord(
  partition: readonly number[],
  frame: readonly number[],
): readonly number[] {
  const result: number[] = [];
  let offset = 0;
  for (const part of partition) {
    for (let parity = 0; parity < 2; parity++) {
      for (let j = parity; j < part - 1; j += 2) {
        result.push(frame[offset + j]);
      }
    }
    offset += part;
  }
  return Object.freeze(result);
}

/** Native B lifts: negative cycles in ascending size, then positive cycles. */
export function typeBClassWord(cycles: Bipartition, frame: readonly number[]): readonly number[] {
  const word: number[] = [];
  let offset = 0;

  for (const size of [...cycles[1]].reverse()) {
    for (let j = offset; j >= 1; j--) {
      word.push(frame[j]);
    }

    for (let j = 0; j < offset + size; j++) {
      word.push(frame[j]);
    }
    offset += size;
  }

  for (const size of cycles[0]) {
    for (let parity = 1; parity <= 2; parity++) {
      for (let j = offset + parity; j < offset + size; j += 2) {
        word.push(frame[j]);
      }
    }
    offset += size;
  }

  return Object.freeze(word);
}

/** Native D metadata for a row or column in the identified fork order. */
export function evenSignedParameter(p: EvenSignedParameter): HeckeEvenSignedParameter {
  if (p.degeneracy === undefined) {
    return Object.freeze({ family: 'D', bipartition: p.partitions });
  }

  return Object.freeze({ family: 'D', bipartition: p.partitions, degeneracy: p.degeneracy });
}

/** Native D name for the shared character and representation axis. */
export function evenSignedLabel(p: EvenSignedParameter): string {
  if (p.degeneracy !== undefined) {
    let suffix = '+';
    if (p.degeneracy === 1) {
      suffix = '-';
    }

    return partitionName(p.partitions[0]) + suffix;
  }

  return p.partitions.map(partitionName).join('.');
}
