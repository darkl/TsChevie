// Original exact fixtures from orthogonal Jordan blocks and signed A1 Green values.
// Gonshaw--Liebeck--O'Brien Proposition 2.4(i): only very-even O classes
// split into two SO supports. Odd blocks fix each individual rational label.
export interface OrthogonalContributionFixture {
  readonly rationalIndex: 0 | 1;
  readonly word: readonly number[];
  readonly label: string;
  readonly green: readonly (readonly number[])[];
  readonly total: readonly number[] | undefined;
}

/** The two ambient tori have equal order q²-1 but meet different rational labels. */
export const orthogonalContributionFixtures: readonly OrthogonalContributionFixture[] = [
  {
    rationalIndex: 0,
    word: [1],
    label: '11,11',
    green: [
      [1, 0, -1],
      [1, 0, -1],
    ],
    total: [2, 0, -2],
  },
  {
    rationalIndex: 0,
    word: [1],
    label: '2,11',
    green: [
      [1, 1],
      [1, -1],
    ],
    total: [2],
  },
  {
    rationalIndex: 0,
    word: [1],
    label: '11,2',
    green: [
      [1, -1],
      [1, 1],
    ],
    total: [2],
  },
  { rationalIndex: 0, word: [0], label: '11,11', green: [], total: undefined },
  { rationalIndex: 1, word: [1], label: '11,11', green: [], total: undefined },
  {
    rationalIndex: 1,
    word: [0],
    label: '11,11',
    green: [
      [1, 0, 1],
      [1, 0, 1],
    ],
    total: [2, 0, 2],
  },
  { rationalIndex: 1, word: [0], label: '2,2(11)', green: [[1], [1]], total: [2] },
  { rationalIndex: 1, word: [0], label: '2,2(2)', green: [[1], [1]], total: [2] },
];
