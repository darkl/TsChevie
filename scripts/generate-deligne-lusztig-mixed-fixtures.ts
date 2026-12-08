import { writeFile } from 'node:fs/promises';

type Polynomial = readonly (readonly [number, readonly string[]])[];
interface ExpectedTerm {
  readonly point: readonly string[];
  readonly component: number;
  readonly green: Polynomial;
  readonly theta: readonly string[];
}
interface Input {
  readonly name: string;
  readonly family: 'pgl' | 'gl' | 'u';
  readonly dimension: number;
  readonly fieldSize: number;
  readonly coordinates: readonly string[];
  readonly torusWord: readonly number[];
  readonly rationalIndex: number;
  readonly mixedIndex: number;
  readonly representativeIndex?: number;
  readonly character: readonly number[];
  readonly cyclotomicOrder: number;
  readonly expected: readonly string[];
  readonly terms: readonly ExpectedTerm[];
}

const one: Polynomial = [[0, ['1']]];
const plus: Polynomial = [
  [0, ['1']],
  [2, ['1']],
];
const minus: Polynomial = [
  [0, ['1']],
  [2, ['-1']],
];
const minusSquare: Polynomial = [
  [0, ['1']],
  [4, ['-1']],
];
const point = ['0', '1/2', '0'];
const cases: Input[] = [];

// Deligne--Lusztig's character formula, not a production computation: each
// connected-centralizer coset contributes once. On (J,I), the two terms
// are q+1 and 1-q. Identity and (J,J) pin equal-term normalization.
for (const fieldSize of [3, 5]) {
  for (const negative of [false, true]) {
    let sign = 1;
    let character = [0, 0, 0];
    if (negative) {
      sign = -1;
      character = [0, 1, 0];
    }
    const values = [2 * (1 - fieldSize ** 2), 2, 2];
    const greens = [
      [minusSquare, minusSquare],
      [plus, minus],
      [one, one],
    ];
    for (const mixedIndex of [0, 1, 2]) {
      cases.push({
        name: `PGL4-${fieldSize}-split-mixed${mixedIndex}-theta${sign}`,
        family: 'pgl',
        dimension: 4,
        fieldSize,
        coordinates: point,
        torusWord: [0],
        rationalIndex: 0,
        mixedIndex,
        representativeIndex: [0, 2, 3][mixedIndex],
        character,
        cyclotomicOrder: 1,
        expected: [String(sign * values[mixedIndex])],
        terms: greens[mixedIndex].map((green, component) => ({
          point,
          component,
          green,
          theta: [String(sign)],
        })),
      });
    }
  }
}
for (const mixedIndex of [0, 1]) {
  cases.push({
    name: `PGL4-3-nonsplit-mixed${mixedIndex}`,
    family: 'pgl',
    dimension: 4,
    fieldSize: 3,
    coordinates: point,
    torusWord: [0],
    rationalIndex: 1,
    mixedIndex,
    character: [0, 1, 0],
    cyclotomicOrder: 1,
    expected: ['0'],
    terms: [],
  });
}
for (const character of [
  [0, 0],
  [1, 0],
]) {
  const theta = [1, 1 - 2 * character[0]];
  cases.push({
    name: `GL2-3-distinct-eigenvalues-theta${character[0]}`,
    family: 'gl',
    dimension: 2,
    fieldSize: 3,
    coordinates: ['0', '1/2'],
    torusWord: [],
    rationalIndex: 0,
    mixedIndex: 0,
    character,
    cyclotomicOrder: 1,
    expected: [String(theta[0] + theta[1])],
    terms: [
      ['0', '1/2'],
      ['1/2', '0'],
    ].map((point, i) => ({ point, component: 0, green: one, theta: [String(theta[i])] })),
  });
}
for (const mixedIndex of [0, 1]) {
  cases.push({
    name: `GL2-3-central-nonsplit-torus-mixed${mixedIndex}`,
    family: 'gl',
    dimension: 2,
    fieldSize: 3,
    coordinates: ['1/2', '1/2'],
    torusWord: [0],
    rationalIndex: 0,
    mixedIndex,
    character: [1, 0],
    cyclotomicOrder: 1,
    expected: [String([2, -1][mixedIndex])],
    terms: [
      { point: ['1/2', '1/2'], component: 0, green: [minus, one][mixedIndex], theta: ['-1'] },
    ],
  });
}
for (const family of ['gl', 'u'] as const) {
  for (const exponent of [1, -1]) {
    let value = ['0', '1'];
    if (exponent === -1) {
      value = ['-1', '-1'];
    }
    let fieldSize = 4;
    if (family === 'u') {
      fieldSize = 2;
    }
    cases.push({
      name: `${family}1-${fieldSize}-theta${exponent}`,
      family,
      dimension: 1,
      fieldSize,
      coordinates: ['1/3'],
      torusWord: [],
      rationalIndex: 0,
      mixedIndex: 0,
      character: [exponent],
      cyclotomicOrder: 3,
      expected: value,
      terms: [{ point: ['1/3'], component: 0, green: one, theta: value }],
    });
  }
}
for (const character of [
  [0, 0],
  [1, 0],
]) {
  let expected = ['6', '0'];
  let theta = [
    ['1', '0'],
    ['1', '0'],
  ];
  if (character[0] === 1) {
    expected = ['-3', '0'];
    theta = [
      ['0', '1'],
      ['-1', '-1'],
    ];
  }
  cases.push({
    name: `PGL3-4-root-free-C3-theta${character[0]}`,
    family: 'pgl',
    dimension: 3,
    fieldSize: 4,
    coordinates: ['1/3', '1/3'],
    torusWord: [],
    rationalIndex: 0,
    mixedIndex: 0,
    character,
    cyclotomicOrder: 3,
    expected,
    terms: [
      ['1/3', '1/3'],
      ['2/3', '2/3'],
    ].flatMap((point, i) =>
      [0, 1, 2].map((component) => ({ point, component, green: one, theta: theta[i] })),
    ),
  });
}
const fixture = {
  schema: 'deligne-lusztig-mixed-v1',
  source: {
    kind: 'independent-character-formula-and-rank-one-flags',
    license: 'MIT',
    generator: 'scripts/generate-deligne-lusztig-mixed-fixtures.ts',
    reference: 'https://londmathsoc.onlinelibrary.wiley.com/doi/full/10.1112/blms.12899',
    result: 'Equation (7.1), recalling Deligne--Lusztig (1976), Theorem 4.2',
  },
  conventions:
    'One record per rational mixed class. Integral theta is an ambient character row; theta(t)=exp(2*pi*i*<theta,t>), not its inverse. Exact Green terms use [sqrt(q) exponent, rational basis coordinates], ascending and omitting zeros. Numeric theta and values use the declared cyclotomic power basis. Each separate point/component transport has weight one: the C^0(s)^F denominator cancels a connected coset, with no averaging by A(s)^F or the torus normalizer.',
  cases,
};
await writeFile(
  new URL('../test/fixtures/oracles/value-deligne-lusztig-mixed.json', import.meta.url),
  JSON.stringify(fixture, null, 2) + '\n',
);
console.log('Wrote', cases.length, 'independent rational mixed Deligne--Lusztig cases');
