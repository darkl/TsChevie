// Explicit independent Jordan/block-normalizer oracles; no TsChevie runtime imports.
import assert from 'node:assert/strict';
import { writeFile } from 'node:fs/promises';
import { primitiveField } from '../test/fixtures/finite-field/FiniteField.ts';
import { identity } from '../test/fixtures/finite-field/MatrixClasses.ts';
import {
  linearMatrices,
  matrixOrbits,
  projectiveBlockControl,
  unipotentMatrices,
  unipotentPartition,
} from '../test/fixtures/finite-field/MixedMatrixOracles.ts';

interface FusionOrbit {
  readonly members: string[];
  readonly stabilizerOrder: string;
}
interface MixedCase {
  readonly name: string;
  readonly constructor: string;
  readonly dimension: number;
  readonly fieldSize: number;
  readonly coordinates: string[];
  readonly semisimpleClassIndex: number;
  readonly rootBlocks: number[][];
  readonly fullSemisimpleCentralizerOrder: string;
  readonly rationalComponentOrder: string;
  readonly connectedClasses: string[];
  readonly mixedClasses: FusionOrbit[];
  readonly method: string;
}

function partitions(n: number, maximum: number = n): number[][] {
  if (n === 0) {
    return [[]];
  }
  const result: number[][] = [];
  for (let first = 1; first <= Math.min(n, maximum); first++) {
    for (const rest of partitions(n - first, first)) {
      result.push([first, ...rest]);
    }
  }
  return result;
}

function glOrder(q: bigint, n: number): bigint {
  let result = 1n;
  for (let i = 0; i < n; i++) {
    result *= q ** BigInt(n) - q ** BigInt(i);
  }
  return result;
}

function tuples<T>(values: readonly T[], length: number): T[][] {
  if (length === 0) {
    return [[]];
  }
  return tuples(values, length - 1).flatMap((prefix) => values.map((value) => [...prefix, value]));
}

function rotation<T>(tuple: readonly T[], step: number): T[] {
  return tuple.map((_, i) => tuple[(i + step) % tuple.length]);
}

function classKey(parts: readonly (readonly number[])[], component: number = 0): string {
  return JSON.stringify([parts, component]);
}

/** Jordan forms on equal eigenvalue blocks, with only the actual cyclic component rotations. */
function repeatedBlocks(
  name: string,
  size: number,
  blockCount: number,
  q: number,
  component: number,
): MixedCase {
  const choices = partitions(size);
  const all = tuples(choices, blockCount);
  const stable = all.filter(
    (tuple) => JSON.stringify(rotation(tuple, component)) === JSON.stringify(tuple),
  );
  const seen = new Set<string>();
  const mixedClasses: FusionOrbit[] = [];
  const parameter = (tuple: readonly (readonly number[])[]): string => {
    if (size === 1) {
      return classKey([]);
    }
    return classKey(tuple);
  };
  for (const tuple of stable) {
    const key = parameter(tuple);
    if (seen.has(key)) {
      continue;
    }
    const members = [
      ...new Set(Array.from({ length: blockCount }, (_, step) => parameter(rotation(tuple, step)))),
    ].sort();
    members.forEach((member) => seen.add(member));
    assert.equal(blockCount % members.length, 0);
    mixedClasses.push({ members, stabilizerOrder: String(blockCount / members.length) });
  }
  let cycles = 0;
  const visited = new Set<number>();
  for (let i = 0; i < blockCount; i++) {
    if (visited.has(i)) {
      continue;
    }
    cycles++;
    let j = i;
    while (!visited.has(j)) {
      visited.add(j);
      j = (j + component) % blockCount;
    }
  }
  const degree = blockCount / cycles;
  const fullOrder =
    (glOrder(BigInt(q) ** BigInt(degree), size) ** BigInt(cycles) / BigInt(q - 1)) *
    BigInt(blockCount);
  const dimension = size * blockCount;
  const coordinates = Array<string>(dimension - 1).fill('0');
  for (let i = 1; i < blockCount; i++) {
    coordinates[i * size - 1] = `${blockCount - 1}/${blockCount}`;
  }
  let rootBlocks: number[][] = [];
  if (size > 1) {
    rootBlocks = Array.from({ length: blockCount }, (_, i) =>
      Array.from({ length: size - 1 }, (_, j) => i * size + j),
    );
  }
  return {
    name,
    constructor: 'pgl',
    dimension,
    fieldSize: q,
    coordinates,
    semisimpleClassIndex: component,
    rootBlocks,
    fullSemisimpleCentralizerOrder: String(fullOrder),
    rationalComponentOrder: String(blockCount),
    connectedClasses: [...new Set(stable.map(parameter))].sort(),
    mixedClasses,
    method: 'Jordan-block cyclic normalizer',
  };
}

function smallMatrixCase(
  name: string,
  constructor: 'gl' | 'sl' | 'u',
  q: number,
  minus: boolean,
): MixedCase {
  let field = primitiveField(3, 1);
  let group = linearMatrices(field, constructor === 'sl');
  if (constructor === 'u') {
    field = primitiveField(2, 2);
    group = linearMatrices(field, false, q);
  }
  const classes = matrixOrbits(group, unipotentMatrices(group, field), field);
  const keys = classes
    .map((cl) => {
      const partition = unipotentPartition(cl.members[0]);
      let component = 0;
      if (constructor === 'sl' && partition[0] === 2) {
        const standard = [
          [1, 1],
          [0, 1],
        ];
        if (!cl.members.some((A) => JSON.stringify(A) === JSON.stringify(standard))) {
          component = 1;
        }
      }
      return classKey([partition], component);
    })
    .sort();
  let rank = 2;
  if (constructor === 'sl') {
    rank = 1;
  }
  let phase = '0';
  if (minus) {
    phase = '1/2';
  }
  assert(classes.some((cl) => JSON.stringify(cl.members[0]) === JSON.stringify(identity(2))));
  return {
    name,
    constructor,
    dimension: 2,
    fieldSize: q,
    coordinates: Array<string>(rank).fill(phase),
    semisimpleClassIndex: 0,
    rootBlocks: [[0]],
    fullSemisimpleCentralizerOrder: String(group.length),
    rationalComponentOrder: '1',
    connectedClasses: keys,
    mixedClasses: keys.map((key) => ({ members: [key], stabilizerOrder: '1' })),
    method: 'actual finite-matrix unipotent conjugacy',
  };
}

const cases: MixedCase[] = [
  smallMatrixCase('GL2 identity F3', 'gl', 3, false),
  smallMatrixCase('GL2 central minus F3', 'gl', 3, true),
  smallMatrixCase('SL2 identity F3', 'sl', 3, false),
  smallMatrixCase('SL2 central minus F3', 'sl', 3, true),
  smallMatrixCase('U2 identity F2', 'u', 2, false),
];
const two = [classKey([[1, 1]]), classKey([[2]])].sort();
cases.push({
  name: 'GL3 double eigenspace F3',
  constructor: 'gl',
  dimension: 3,
  fieldSize: 3,
  coordinates: ['0', '0', '1/2'],
  semisimpleClassIndex: 0,
  rootBlocks: [[0]],
  fullSemisimpleCentralizerOrder: '96',
  rationalComponentOrder: '1',
  connectedClasses: two,
  mixedClasses: two.map((key) => ({ members: [key], stabilizerOrder: '1' })),
  method: 'GL2 x GL1 Jordan forms',
});
const stablePair = [
  classKey([
    [1, 1],
    [1, 1],
  ]),
  classKey([[2], [2]]),
].sort();
cases.push({
  name: 'GL4 quadratic eigenspaces F3',
  constructor: 'gl',
  dimension: 4,
  fieldSize: 3,
  coordinates: ['1/4', '1/4', '3/4', '3/4'],
  semisimpleClassIndex: 0,
  rootBlocks: [[0], [2]],
  fullSemisimpleCentralizerOrder: String(glOrder(9n, 2)),
  rationalComponentOrder: '1',
  connectedClasses: stablePair,
  mixedClasses: stablePair.map((key) => ({ members: [key], stabilizerOrder: '1' })),
  method: 'GL2(F9) Jordan forms',
});
cases.push(repeatedBlocks('PGL2 split involution F3', 1, 2, 3, 0));
cases.push(repeatedBlocks('PGL2 nonsplit involution F3', 1, 2, 3, 1));
for (let component = 0; component < 3; component++) {
  cases.push(repeatedBlocks(`PGL3 C3 torus F4 component ${component}`, 1, 3, 4, component));
}
cases.push(repeatedBlocks('PGL4 split two-block F3', 2, 2, 3, 0));
cases.push(repeatedBlocks('PGL4 exchanged two-block F3', 2, 2, 3, 1));
cases.push(repeatedBlocks('PGL8 split two-block F3', 4, 2, 3, 0));
cases.push(repeatedBlocks('PGL6 split two-block F5', 3, 2, 5, 0));
for (let component = 0; component < 3; component++) {
  cases.push(repeatedBlocks(`PGL9 C3 three-block F4 component ${component}`, 3, 3, 4, component));
}
cases.push(repeatedBlocks('PGL8 C4 four-block F5', 2, 4, 5, 0));
const matrixControl = projectiveBlockControl(primitiveField(3, 1));
const pgl4 = cases.find((c) => c.name === 'PGL4 split two-block F3');
assert(pgl4 !== undefined);
assert.equal(String(matrixControl.centralizerOrder), pgl4.fullSemisimpleCentralizerOrder);
assert.deepEqual(
  matrixControl.orbits.map((orbit) => JSON.stringify(orbit)).sort(),
  pgl4.mixedClasses.map((orbit) => JSON.stringify(orbit)).sort(),
);
assert.equal(cases.length, 20);
assert.equal(
  cases.reduce((sum, c) => sum + c.connectedClasses.length, 0),
  110,
);
assert.equal(
  cases.reduce((sum, c) => sum + c.mixedClasses.length, 0),
  70,
);
const fixture = {
  schema: 'mixed-classes-v1',
  source: {
    kind: 'independent-finite-jordan-classes',
    license: 'MIT',
    generator: 'scripts/generate-mixed-class-fixtures.ts',
  },
  classConvention:
    'Each member is exact JSON [ordered eigenvalue-block partitions, rational unipotent component index]. Blocks refer to the recorded standard ambient simple-root sets. Root-free centralizers have an empty partition tuple.',
  calculation:
    'Small connected cases use actual finite-matrix conjugacy. PGL4(3) is checked by the full (GL2(3) x GL2(3)) semidirect block exchange before quotienting common scalars: 81 unipotents have full orbits of sizes 1,16,64. Higher cases use the same cyclic block normalizer and Jordan classification in GL_m(q^d), with exact bigint orders.',
  frobeniusConvention:
    'Component zero fixes all eigenvalue blocks; a nonzero C2 or C3 component cycles them. Only block tuples fixed by that connected-centralizer Frobenius enter the rational unipotent list. Every fixed semisimple component acts by its actual cyclic block rotation, not arbitrary factor permutation.',
  cases,
};
await writeFile(
  new URL('../test/fixtures/oracles/mixed-classes.json', import.meta.url),
  JSON.stringify(fixture, null, 2) + '\n',
);
console.log('Wrote 20 independent cases, 110 connected rational labels and 70 mixed classes');
