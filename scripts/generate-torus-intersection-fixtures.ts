// Explicit original finite-field diagonal and symmetric-group calculation.
import assert from 'node:assert/strict';
import { writeFile } from 'node:fs/promises';
import {
  naturalTorusIntersection,
  type NaturalForm,
  type TorusIntersectionInput,
} from '../test/fixtures/finite-field/TorusClassOracle.ts';

const inputs: TorusIntersectionInput[] = [];
function add(
  name: string,
  constructor: NaturalForm,
  dimension: number,
  fieldSize: number,
  eigenvalues: readonly string[],
  torusWord: readonly number[],
  semisimpleTransporter: readonly number[] = [],
  classWord: readonly number[] = [],
  classIndex: number = 0,
): void {
  inputs.push({
    name,
    constructor,
    dimension,
    fieldSize,
    eigenvalues,
    torusWord,
    semisimpleTransporter,
    classWord,
    classIndex,
  });
}

for (const [type, word] of [
  ['1111', []],
  ['211', [0]],
  ['22', [0, 2]],
  ['31', [0, 1]],
  ['4', [0, 1, 2]],
] as const) {
  add(`PGL4-F3-split-${type}`, 'pgl', 4, 3, ['0', '0', '1/2', '1/2'], word);
  add(`PGL4-F3-nonsplit-${type}`, 'pgl', 4, 3, ['0', '0', '1/2', '1/2'], word, [], [1, 0, 2, 1], 1);
}
for (const [type, word] of [
  ['111', []],
  ['3', [0, 1]],
] as const) {
  for (const [index, component] of [[], [0, 1], [1, 0]].entries()) {
    add(
      `PGL3-F4-component-${index}-${type}`,
      'pgl',
      3,
      4,
      ['0', '1/3', '2/3'],
      word,
      [],
      component,
      index,
    );
  }
}
add('PGL3-F2-component-descent-21', 'pgl', 3, 2, ['0', '1/3', '2/3'], [0], [0]);
for (const [type, word] of [
  ['111', []],
  ['21', [0]],
  ['3', [0, 1]],
] as const) {
  add(`GL3-F3-double-eigenspace-${type}`, 'gl', 3, 3, ['0', '0', '1/2'], word);
}
for (const [type, word] of [
  ['211', [0]],
  ['22', [0, 2]],
  ['4', [0, 1, 2]],
] as const) {
  add(`GL4-F3-quadratic-${type}`, 'gl', 4, 3, ['1/4', '1/4', '3/4', '3/4'], word, [1, 0, 2, 1]);
}
add('U2-F2-parent-torus', 'u', 2, 2, ['0', '1/3'], [], [0]);
add('U2-F2-split-absolute-torus', 'u', 2, 2, ['0', '1/3'], [0], [0]);
add('SL2-F3-central-split', 'sl', 2, 3, ['1/2', '1/2'], []);
add('SL2-F3-central-nonsplit', 'sl', 2, 3, ['1/2', '1/2'], [0]);
add('GL1-F3-central', 'gl', 1, 3, ['1/2'], []);
add('U1-F2-central', 'u', 1, 2, ['1/3'], []);
add('GL5-F3-two-eigenspaces-32', 'gl', 5, 3, ['0', '0', '0', '1/2', '1/2'], [0, 1, 3]);

const cases = inputs.map(naturalTorusIntersection);
assert.equal(cases.length, 30);
const split = cases.find((c) => c.name === 'PGL4-F3-split-211');
assert(split !== undefined);
assert.equal(split.torusOrder, '16');
assert.deepEqual(split.points, [
  {
    coordinates: ['0', '1/2', '0'],
    linearLift: ['0', '0', '1/2', '1/2'],
    transports: [
      { shift: '0', sign: 1, permutation: [1, 0, 2, 3] },
      { shift: '1/2', sign: 1, permutation: [0, 1, 3, 2] },
    ],
  },
]);
assert.deepEqual(cases.find((c) => c.name === 'PGL4-F3-nonsplit-211')?.points, []);
const fixture = {
  schema: 'torus-semisimple-intersection-v1',
  source: {
    kind: 'independent-finite-torus-permutations',
    license: 'MIT',
    generator: 'scripts/generate-torus-intersection-fixtures.ts',
  },
  pointConvention:
    'Exact rational phases in the GL natural, SL fundamental-weight or PGL simple-root character basis. linearLift is a canonical rational GL/U torus lift before the connected central quotient.',
  transportConvention:
    'Enumerate every natural permutation transporting the torus point to the semisimple point, retain those whose transported Frobenius differs from the selected one by the connected eigenvalue stabilizer, and quotient by that stabilizer. Scalar shifts label distinct component transports. The signed Frobenius permutation is canonical under conjugation by the connected eigenvalue stabilizer.',
  torusConvention:
    'For alpha=epsilon*q, enumerate each Frobenius cycle using exact phases of order |alpha^d-1|. Impose determinant one for SL/SU, or quotient by rational central scalars for PGL/PSU. No Smith, root-datum, Weyl or matching implementation is imported.',
  cases,
};
await writeFile(
  new URL('../test/fixtures/oracles/torus-semisimple-intersection.json', import.meta.url),
  JSON.stringify(fixture, null, 2) + '\n',
);
console.log(
  'Wrote',
  cases.length,
  'independent torus intersections,',
  cases.reduce((sum, c) => sum + c.points.length, 0),
  'points and',
  cases.reduce((sum, c) => sum + c.points.reduce((n, p) => n + p.transports.length, 0), 0),
  'component transports',
);
