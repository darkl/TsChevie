// Exact Green coefficients selected from the committed MIT Chevie.jl oracles.
// GL: type-a.json, revision 00aacd4d90da277a3ea1567802c254d94c052cc9.
// U: unitary-values.json, revision a0a6890387c924be4e12cf6857c9ede87456be10.
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
// Frank Luebeck & Jean Michel (C) 1992--2001. See docs/oracles.md for indexing.
// Rows use physical centralizer torus partitions; columns use Jordan partitions.
// The regular U2 value is one in both native and physical torus conventions.
import type { RepeatedCycle, RepeatedCycleFixture } from './deligne-lusztig-repeated-cycles.ts';

export interface MixedCycle extends RepeatedCycle {
  readonly unipotentPartition?: readonly number[];
}

export interface MixedCycleFixture extends RepeatedCycleFixture {
  readonly cycles: readonly MixedCycle[];
  readonly alternatives?: readonly {
    readonly coefficient: readonly number[];
    readonly assignment: readonly number[];
  }[];
}

interface MixedGreenOracle {
  readonly sign: 1 | -1;
  readonly length: number;
  readonly partition: readonly number[];
  readonly torus: readonly number[];
  readonly coefficient: readonly number[];
}

export const mixedGreenOracles: readonly MixedGreenOracle[] = [
  { sign: 1, length: 1, partition: [2], torus: [1, 1], coefficient: [1] },
  { sign: 1, length: 1, partition: [2], torus: [2], coefficient: [1] },
  { sign: 1, length: 1, partition: [2, 1], torus: [1, 1, 1], coefficient: [1, 2] },
  { sign: 1, length: 1, partition: [2, 1], torus: [2, 1], coefficient: [1] },
  { sign: 1, length: 1, partition: [2, 1], torus: [3], coefficient: [1, -1] },
  { sign: 1, length: 1, partition: [3], torus: [1, 1, 1], coefficient: [1] },
  { sign: 1, length: 1, partition: [3], torus: [2, 1], coefficient: [1] },
  { sign: 1, length: 1, partition: [3], torus: [3], coefficient: [1] },
  { sign: 1, length: 1, partition: [2, 2], torus: [1, 1, 1, 1], coefficient: [1, 3, 2] },
  { sign: 1, length: 1, partition: [2, 2], torus: [2, 1, 1], coefficient: [1, 1] },
  { sign: 1, length: 1, partition: [2, 2], torus: [2, 2], coefficient: [1, -1, 2] },
  { sign: 1, length: 1, partition: [2, 2], torus: [3, 1], coefficient: [1, 0, -1] },
  { sign: 1, length: 1, partition: [2, 2], torus: [4], coefficient: [1, -1] },
  { sign: 1, length: 2, partition: [2, 1], torus: [1, 1, 1], coefficient: [1, 0, 2] },
  { sign: 1, length: 2, partition: [2, 1], torus: [2, 1], coefficient: [1] },
  { sign: 1, length: 2, partition: [2, 1], torus: [3], coefficient: [1, 0, -1] },
  { sign: -1, length: 1, partition: [2], torus: [1, 1], coefficient: [1] },
  { sign: -1, length: 1, partition: [2], torus: [2], coefficient: [1] },
  { sign: -1, length: 1, partition: [2, 1], torus: [1, 1, 1], coefficient: [1, -2] },
  { sign: -1, length: 1, partition: [2, 1], torus: [2, 1], coefficient: [1] },
  { sign: -1, length: 1, partition: [2, 1], torus: [3], coefficient: [1, 1] },
  { sign: -1, length: 1, partition: [3], torus: [1, 1, 1], coefficient: [1] },
  { sign: -1, length: 1, partition: [3], torus: [2, 1], coefficient: [1] },
  { sign: -1, length: 1, partition: [3], torus: [3], coefficient: [1] },
  { sign: -1, length: 1, partition: [2, 2], torus: [1, 1, 1, 1], coefficient: [1, -3, 2] },
  { sign: -1, length: 1, partition: [2, 2], torus: [2, 1, 1], coefficient: [1, -1] },
  { sign: -1, length: 1, partition: [2, 2], torus: [2, 2], coefficient: [1, 1, 2] },
  { sign: -1, length: 1, partition: [2, 2], torus: [3, 1], coefficient: [1, 0, -1] },
  { sign: -1, length: 1, partition: [2, 2], torus: [4], coefficient: [1, 1] },
  { sign: -1, length: 2, partition: [2, 1], torus: [1, 1, 1], coefficient: [1, 0, -2] },
  { sign: -1, length: 2, partition: [2, 1], torus: [2, 1], coefficient: [1] },
  { sign: -1, length: 2, partition: [2, 1], torus: [3], coefficient: [1, 0, 1] },
];

/** Expand physical GL/U torus cycles into the ambient signed-cycle convention. */
function oracleCase(oracle: MixedGreenOracle): MixedCycleFixture {
  const { sign, length, partition, coefficient } = oracle;
  const multiplicity = partition.reduce((sum, part) => sum + part, 0);
  let family = 'GL';
  if (sign === -1) {
    family = 'U';
  }
  return {
    name: `${family}${multiplicity} over q^${length}, u=${partition}, torus=${oracle.torus}`,
    cycles: [{ length, sign, name: 'a', multiplicity, unipotentPartition: partition }],
    torus: oracle.torus.map((part) => {
      let targetSign: 1 | -1 = 1;
      if (sign === -1 && part % 2 !== 0) {
        targetSign = -1;
      }
      return { length: length * part, sign: targetSign };
    }),
    coefficient,
    assignment: oracle.torus.map(() => 0),
  };
}

export const mixedCycleFixtures: readonly MixedCycleFixture[] = [
  ...mixedGreenOracles.map(oracleCase),
  {
    name: 'independent GL3 and U3 subregular blocks',
    cycles: [
      { length: 1, sign: 1, name: 'a', multiplicity: 3, unipotentPartition: [2, 1] },
      { length: 1, sign: -1, name: 'b', multiplicity: 3, unipotentPartition: [2, 1] },
    ],
    torus: [
      { length: 1, sign: 1 },
      { length: 1, sign: 1 },
      { length: 1, sign: 1 },
      { length: 1, sign: -1 },
      { length: 1, sign: -1 },
      { length: 1, sign: -1 },
    ],
    coefficient: [1, 0, -4],
    assignment: [0, 0, 0, 1, 1, 1],
  },
  ...([1, -1] as const).map((sign): MixedCycleFixture => {
    let coefficient = [1, 1];
    let other = [1, -1];
    if (sign === -1) {
      [coefficient, other] = [other, coefficient];
    }
    return {
      name: `different unipotent partitions in two sign-${sign} blocks`,
      cycles: [
        { length: 1, sign, name: 'a', multiplicity: 2, unipotentPartition: [2] },
        { length: 1, sign, name: 'b', multiplicity: 2 },
      ],
      torus: [
        { length: 2, sign: 1 },
        { length: 1, sign },
        { length: 1, sign },
      ],
      coefficient,
      assignment: [0, 1, 1],
      alternatives: [{ coefficient: other, assignment: [1, 0, 0] }],
    };
  }),
];
