// GenericCharacterTables.jl 7b4e6e01d00786141c33dd44b4b195c7f937d322, 3D4.0/.11/.13.
// Extract charinfo [1,j] and classinfo [c,0] independently. The three regimes agree.
// order is |G|/classlength, independently identifying each regular centralizer.
// pointAt5 is one root-regular solution of (5F-I)t=0 in the default adjoint basis.
// The constant ordinary values below are the symbolic oracle, independently of that point.
export const trialityRegularUnipotentNames = [
  'phi1,0',
  "phi1,3'",
  'phi2,2',
  'phi2,1',
  '^3D4[-1]',
  '^3D4[1]',
  "phi1,3''",
  'phi1,6',
] as const;

/** Generic regular-class families in published order, with exact constant row coefficients. */
export const trialityRegularUnipotentColumns: readonly {
  readonly family: 6 | 8 | 11 | 12 | 13 | 14 | 15;
  readonly word: readonly number[];
  readonly order: readonly bigint[];
  readonly values: readonly bigint[];
  readonly pointAt5: readonly (readonly [number, number])[];
}[] = [
  {
    family: 6,
    word: [],
    order: [1n, -1n, 0n, -1n, 1n],
    values: [1n, 1n, 2n, 2n, 0n, 0n, 1n, 1n],
    pointAt5: [
      [1, 124],
      [25, 124],
      [1, 4],
      [5, 124],
    ],
  },
  {
    family: 8,
    word: [2],
    order: [-1n, -1n, 0n, 1n, 1n],
    values: [1n, -1n, 0n, 0n, 0n, 0n, 1n, -1n],
    pointAt5: [
      [5, 24],
      [5, 24],
      [-1, 6],
      [5, 24],
    ],
  },
  {
    family: 11,
    word: [0],
    order: [-1n, 1n, 0n, -1n, 1n],
    values: [1n, 1n, 0n, 0n, 0n, 0n, -1n, -1n],
    pointAt5: [
      [-1, 126],
      [-25, 126],
      [125, 504],
      [-5, 126],
    ],
  },
  {
    family: 12,
    word: [0, 1, 2, 0, 1, 3, 2, 1],
    order: [1n, 2n, 3n, 2n, 1n],
    values: [1n, -2n, -1n, 2n, 0n, 3n, -2n, 1n],
    pointAt5: [
      [-1, 31],
      [4, 31],
      [-5, 31],
      [-5, 31],
    ],
  },
  {
    family: 13,
    word: [0, 1, 2, 1],
    order: [1n, -2n, 3n, -2n, 1n],
    values: [1n, 2n, -3n, 0n, -2n, 1n, 2n, 1n],
    pointAt5: [
      [3, 7],
      [4, 21],
      [-5, 21],
      [-5, 21],
    ],
  },
  {
    family: 14,
    word: [0, 2],
    order: [1n, 0n, -1n, 0n, 1n],
    values: [1n, 0n, 0n, -1n, 1n, 0n, 0n, 1n],
    pointAt5: [
      [149, 601],
      [-25, 601],
      [-125, 601],
      [120, 601],
    ],
  },
  {
    family: 15,
    word: [0, 1, 2, 0, 1, 2],
    order: [1n, 1n, 0n, 1n, 1n],
    values: [1n, -1n, 0n, 0n, -2n, -2n, -1n, 1n],
    pointAt5: [
      [25, 42],
      [-1, 6],
      [-1, 6],
      [-5, 42],
    ],
  },
];
