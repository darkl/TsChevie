import assert from 'node:assert/strict';
import { writeFile } from 'node:fs/promises';

// Independent rank-one flag counts and the S3 ordinary Springer character
// transform. No library root datum, Green solver or polynomial code is used.
type Polynomial = readonly bigint[];
interface Factor {
  readonly dimension: number;
  readonly labels: readonly string[];
  readonly green: readonly (readonly Polynomial[])[];
  readonly unipotent: readonly (readonly Polynomial[])[];
  readonly sizes: readonly Polynomial[];
}

const a1: Factor = {
  dimension: 2,
  labels: ['11', '2'],
  green: [
    [[1n, 1n], [1n]],
    [[1n, -1n], [1n]],
  ],
  unipotent: [
    [[0n, 1n], []],
    [[1n], [1n]],
  ],
  sizes: [[1n], [-1n, 0n, 1n]],
};
const a2: Factor = {
  dimension: 3,
  labels: ['111', '21', '3'],
  green: [
    [[1n, 2n, 2n, 1n], [1n, 2n], [1n]],
    [[1n, 0n, 0n, -1n], [1n], [1n]],
    [[1n, -1n, -1n, 1n], [1n, -1n], [1n]],
  ],
  unipotent: [
    [[0n, 0n, 0n, 1n], [], []],
    [[0n, 1n, 1n], [0n, 1n], []],
    [[1n], [1n], [1n]],
  ],
  sizes: [[1n], [-1n, -1n, 0n, 1n, 1n], [0n, 1n, 0n, -1n, -1n, 0n, 1n]],
};

function tuples(lengths: readonly number[]): number[][] {
  return lengths.reduce<number[][]>(
    (rows, length) => rows.flatMap((row) => Array.from({ length }, (_, i) => [...row, i])),
    [[]],
  );
}

function product(factors: readonly Polynomial[]): bigint[] {
  return factors.reduce<bigint[]>(
    (left, right) => {
      if (left.length === 0 || right.length === 0) {
        return [];
      }
      const result = Array<bigint>(left.length + right.length - 1).fill(0n);
      for (const [i, x] of left.entries()) {
        for (const [j, y] of right.entries()) {
          result[i + j] += x * y;
        }
      }
      return result;
    },
    [1n],
  );
}

function canonical(coefficients: Polynomial): [number, string[]][] {
  return coefficients.flatMap((value, exponent) => {
    if (value === 0n) {
      return [];
    }
    return [[2 * exponent, [String(value)]] as [number, string[]]];
  });
}

function caseFor(name: string, factors: readonly Factor[], fieldSize: number) {
  const indices = tuples(factors.map((f) => f.labels.length));
  const matrix = (kind: 'green' | 'unipotent') =>
    indices.map((r) =>
      indices.map((c) => canonical(product(factors.map((f, i) => f[kind][r[i]][c[i]])))),
    );
  const green = matrix('green');
  const unipotent = matrix('unipotent');
  return {
    name,
    blockDimensions: factors.map((f) => f.dimension),
    fieldSize,
    rowNames: indices.map((r) => r.map((v, i) => factors[i].labels[v]).join('\\otimes ')),
    columnNames: indices.map((r) => r.map((v, i) => factors[i].labels[v]).join(',')),
    factorRows: indices,
    rationalClasses: indices.map((_, i) => [i, 0]),
    localSystems: indices.map((_, i) => [i, 0]),
    green,
    localGreen: green,
    unipotent,
    localUnipotent: unipotent,
    classSizes: indices.map((r) => canonical(product(factors.map((f, i) => f.sizes[r[i]])))),
  };
}

const cases = [
  caseFor('PGL4 involution centralizer', [a1, a1], 3),
  caseFor('PGL5 two-eigenspace centralizer', [a1, a2], 3),
  caseFor('PGL6 three-eigenspace centralizer', [a1, a1, a1], 7),
];
assert.deepEqual(cases[0].green[2][2], [
  [0, ['1']],
  [2, ['1']],
]);
assert.deepEqual(cases[0].green[1][2], [
  [0, ['1']],
  [2, ['-1']],
]);
const fixture = {
  schema: 'coupled-central-torus-green-v1',
  source: {
    kind: 'independent-type-a-flags-and-symmetric-group-characters',
    license: 'MIT',
    generator: 'scripts/generate-coupled-green-fixtures.ts',
    reference: 'https://jmichel7.github.io/Chevie.jl/stable/ucl/',
  },
  conventions:
    'Split centralizers of projective block-scalar matrices, retaining the full PGL character lattice. Factor and partition order is written order, last factor varying fastest. Green rows use minimal permutation-cycle classes; actual rows are partitions in the same order. Terms are [sqrt(q) exponent, rational coefficient in basis (1)]. Both column modes coincide because every unipotent component is trivial. Class sizes are unchanged by the connected central-torus quotient.',
  derivation:
    'A1 Green rows at identity and regular unipotence are [q+1,1] and [1-q,1]; Steinberg and trivial rows are [q,0] and [1,1]. A2 uses the S3 character transform of the ordinary Springer restrictions and the elementary GL3 unipotent centralizer orders. Tensor these independent formulas; no production solver is used.',
  cases,
  mixedInvolution: {
    coordinates: ['0', '1/2', '0'],
    torusWord: [0],
    selected: 0,
    geometricClass: 2,
    rootedPartitions: [[2], [1, 1]],
    transports: [
      {
        component: 0,
        relativeWord: [0],
        factorRow: [1, 0],
        value: [
          [0, ['1']],
          [2, ['1']],
        ],
      },
      {
        component: 1,
        relativeWord: [1],
        factorRow: [0, 1],
        value: [
          [0, ['1']],
          [2, ['-1']],
        ],
      },
    ],
  },
};
await writeFile(
  new URL('../test/fixtures/oracles/value-central-torus-green.json', import.meta.url),
  JSON.stringify(fixture, null, 2) + '\n',
);
console.log('Wrote three independent full coupled-central-torus Green/value fixtures');
