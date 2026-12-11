// Original exact fixtures from the connected-coset character formula (MIT).
// In split SO5, s has a split four-dimensional -1 eigenspace. Its connected
// centralizer is SO4. The positive two-cycle torus has one point and two
// component transports, twisting one A1 factor each. Q at identity is 1+q
// or 1-q; Q at a regular unipotent is 1. See docs/oracles.md.
export interface ContributionFixture {
  readonly label: string;
  readonly rationalIndex: 0 | 1;
  readonly green: readonly (readonly number[])[];
  readonly total: readonly number[] | undefined;
}

export const so5ContributionFixtures: readonly ContributionFixture[] = [
  {
    label: '2,11',
    rationalIndex: 0,
    green: [
      [1, 1],
      [1, -1],
    ],
    total: [2],
  },
  {
    label: '11,2',
    rationalIndex: 0,
    green: [
      [1, -1],
      [1, 1],
    ],
    total: [2],
  },
  {
    label: '11,11',
    rationalIndex: 0,
    green: [
      [1, 0, -1],
      [1, 0, -1],
    ],
    total: [2, 0, -2],
  },
  { label: '11,11', rationalIndex: 1, green: [], total: undefined },
];
