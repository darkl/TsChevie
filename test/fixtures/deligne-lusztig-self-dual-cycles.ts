// Exact identity Green columns from the committed MIT Chevie.jl classical-sp.json.
// Revision a0a6890387c924be4e12cf6857c9ede87456be10; rows are signed torus partitions.
// Copyright (c) 2025 Jean Michel and contributors; Jean Michel & Goetz Pfeiffer (C) 1994-2012.
// See LICENSES/Chevie.jl.txt and docs/oracles.md.
import type { RepeatedCycleFixture } from './deligne-lusztig-repeated-cycles.ts';
import type { MixedCycle } from './deligne-lusztig-mixed-cycles.ts';

export interface SelfDualBlockFixture {
  readonly rank: number;
  readonly degree: 1 | 2;
  readonly negative?: boolean;
}

export interface SelfDualCycleFixture {
  readonly name: string;
  readonly blocks: readonly SelfDualBlockFixture[];
  readonly cycles: readonly MixedCycle[];
  readonly torus: RepeatedCycleFixture['torus'];
  /** Explicit block allocation for each coordinate; GL/U sources precede symplectic sources. */
  readonly allocations: readonly {
    readonly coefficient: readonly number[];
    readonly assignment: readonly number[];
  }[];
  readonly similitudeOnly?: boolean;
}

interface IdentityOracle {
  readonly rank: number;
  readonly positive: readonly number[];
  readonly negative: readonly number[];
  readonly coefficient: readonly number[];
}

export const symplecticIdentityOracles: readonly IdentityOracle[] = [
  { rank: 2, positive: [1, 1], negative: [], coefficient: [1, 2, 2, 2, 1] },
  { rank: 2, positive: [1], negative: [1], coefficient: [1, 0, 0, 0, -1] },
  { rank: 2, positive: [], negative: [1, 1], coefficient: [1, -2, 2, -2, 1] },
  { rank: 2, positive: [2], negative: [], coefficient: [1, 0, 0, 0, -1] },
  { rank: 2, positive: [], negative: [2], coefficient: [1, 0, -2, 0, 1] },
  { rank: 3, positive: [1, 1, 1], negative: [], coefficient: [1, 3, 5, 7, 8, 8, 7, 5, 3, 1] },
  { rank: 3, positive: [1, 1], negative: [1], coefficient: [1, 1, 1, 1, 0, 0, -1, -1, -1, -1] },
  { rank: 3, positive: [1], negative: [1, 1], coefficient: [1, -1, 1, -1, 0, 0, -1, 1, -1, 1] },
  { rank: 3, positive: [], negative: [1, 1, 1], coefficient: [1, -3, 5, -7, 8, -8, 7, -5, 3, -1] },
  { rank: 3, positive: [2, 1], negative: [], coefficient: [1, 1, 1, 1, 0, 0, -1, -1, -1, -1] },
  { rank: 3, positive: [1], negative: [2], coefficient: [1, 1, -1, -1, 0, 0, -1, -1, 1, 1] },
  { rank: 3, positive: [2], negative: [1], coefficient: [1, -1, 1, -1, 0, 0, -1, 1, -1, 1] },
  { rank: 3, positive: [], negative: [2, 1], coefficient: [1, -1, -1, 1, 0, 0, -1, 1, 1, -1] },
  { rank: 3, positive: [3], negative: [], coefficient: [1, 0, -1, 1, -1, -1, 1, -1, 0, 1] },
  { rank: 3, positive: [], negative: [3], coefficient: [1, 0, -1, -1, -1, 1, 1, 1, 0, -1] },
];

function scalarCase(oracle: IdentityOracle, degree: 1 | 2): SelfDualCycleFixture {
  const torus = [
    ...oracle.positive.map((length) => ({ length: length * degree, sign: 1 as const })),
    ...oracle.negative.map((length) => ({ length: length * degree, sign: -1 as const })),
  ];
  const coefficient = Array<number>((oracle.coefficient.length - 1) * degree + 1).fill(0);
  for (const [exponent, value] of oracle.coefficient.entries()) {
    coefficient[degree * exponent] = value;
  }
  return {
    name: `Sp${2 * oracle.rank} over q^${degree}, torus ${oracle.positive}|${oracle.negative}`,
    blocks: [{ rank: oracle.rank, degree }],
    cycles: [],
    torus,
    allocations: [{ coefficient, assignment: torus.map(() => 0) }],
    similitudeOnly: degree === 2,
  };
}

export const selfDualCycleFixtures: readonly SelfDualCycleFixture[] = [
  ...symplecticIdentityOracles.map((oracle) => scalarCase(oracle, 1)),
  ...symplecticIdentityOracles
    .filter((oracle) => oracle.rank === 2)
    .map((oracle) => scalarCase(oracle, 2)),
  ...([false, true] as const).flatMap((exchanged): readonly SelfDualCycleFixture[] => {
    let blocks: readonly SelfDualBlockFixture[] = [
      { rank: 1, degree: 1 },
      { rank: 1, degree: 1, negative: true },
    ];
    if (exchanged) {
      blocks = [{ rank: 1, degree: 2 }];
    }
    const fixtures: readonly SelfDualCycleFixture[] = [
      {
        name: `rank-two ${exchanged} split`,
        blocks,
        cycles: [],
        torus: [
          { length: 1, sign: 1 },
          { length: 1, sign: 1 },
        ],
        allocations: [],
        similitudeOnly: exchanged,
      },
      {
        name: `rank-two ${exchanged} mixed`,
        blocks,
        cycles: [],
        torus: [
          { length: 1, sign: -1 },
          { length: 1, sign: 1 },
        ],
        allocations: [],
        similitudeOnly: exchanged,
      },
      {
        name: `rank-two ${exchanged} negative pair`,
        blocks,
        cycles: [],
        torus: [
          { length: 1, sign: -1 },
          { length: 1, sign: -1 },
        ],
        allocations: [],
        similitudeOnly: exchanged,
      },
      {
        name: `rank-two ${exchanged} positive two-cycle`,
        blocks,
        cycles: [],
        torus: [{ length: 2, sign: 1 }],
        allocations: [],
        similitudeOnly: exchanged,
      },
      {
        name: `rank-two ${exchanged} negative two-cycle`,
        blocks,
        cycles: [],
        torus: [{ length: 2, sign: -1 }],
        allocations: [],
        similitudeOnly: exchanged,
      },
    ];
    return fixtures.map((fixture) => {
      if (exchanged && fixture.torus.length === 1) {
        let coefficient = [1, 0, 1];
        if (fixture.torus[0].sign === -1) {
          coefficient = [1, 0, -1];
        }
        return { ...fixture, allocations: [{ coefficient, assignment: [0] }] };
      }
      if (!exchanged && fixture.torus.length === 2) {
        let coefficient = [1, 0, -1];
        if (fixture.torus.every((cycle) => cycle.sign === 1)) {
          coefficient = [1, 2, 1];
        }
        if (fixture.torus.every((cycle) => cycle.sign === -1)) {
          coefficient = [1, -2, 1];
        }
        return {
          ...fixture,
          allocations: [
            { coefficient, assignment: [0, 1] },
            { coefficient, assignment: [1, 0] },
          ],
        };
      }
      return fixture;
    });
  }),
  ...([false, true] as const).map((swapped): SelfDualCycleFixture => {
    let blocks: readonly SelfDualBlockFixture[] = [
      { rank: 1, degree: 1 },
      { rank: 2, degree: 1, negative: true },
    ];
    let assignment = [1, 0];
    if (swapped) {
      blocks = [
        { rank: 2, degree: 1 },
        { rank: 1, degree: 1, negative: true },
      ];
      assignment = [0, 1];
    }
    return {
      name: `independent eigenspace labels ${swapped}`,
      blocks,
      cycles: [],
      torus: [
        { length: 2, sign: 1 },
        { length: 1, sign: 1 },
      ],
      allocations: [{ coefficient: [1, 1, 0, 0, -1, -1], assignment }],
    };
  }),
  {
    name: 'Sp2 and GL2 regular-unipotent block',
    blocks: [{ rank: 1, degree: 1 }],
    cycles: [{ length: 1, sign: 1, name: 'b', multiplicity: 2, unipotentPartition: [2] }],
    torus: [
      { length: 2, sign: 1 },
      { length: 1, sign: 1 },
    ],
    allocations: [{ coefficient: [1, 1], assignment: [0, 1] }],
  },
  {
    name: 'Sp2 and U2 identity block',
    blocks: [{ rank: 1, degree: 1 }],
    cycles: [{ length: 1, sign: -1, name: 'b', multiplicity: 2 }],
    torus: [
      { length: 1, sign: -1 },
      { length: 1, sign: -1 },
      { length: 1, sign: -1 },
    ],
    allocations: [0, 1, 2].map((position) => ({
      coefficient: [1, -2, 1],
      assignment: [0, 1, 2].map((index) => Number(index === position)),
    })),
  },
];
