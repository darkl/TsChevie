// GenericCharacterTables.jl 7b4e6e01d00786141c33dd44b4b195c7f937d322, 3D4.0/.11/.13.
// Extract by charinfo [1,j] and classinfo [4,i] or [9,i] separately. All three regimes
// have these same coefficients. Himstedt, Table A.35, pp. 216–217, confirms odd q.
// His rho1 and rho2 are rows 3 and 2 respectively, as fixed by their degrees.
type Columns = readonly [readonly bigint[], readonly bigint[], readonly bigint[]];

/** Constant-first coefficients on 111, 21 and 3, in the two rational A2 forms. */
export const trialityA2AmbientRows: readonly {
  readonly name: string;
  readonly split: Columns;
  readonly unitary: Columns;
}[] = [
  { name: 'phi1,0', split: [[1n], [1n], [1n]], unitary: [[1n], [1n], [1n]] },
  {
    name: "phi1,3'",
    split: [[-1n, 1n, 1n], [-1n, 1n], [-1n]],
    unitary: [[1n, 1n, -1n], [1n, 1n], [1n]],
  },
  {
    name: 'phi2,2',
    split: [[0n, 1n, 1n], [0n, 1n], []],
    unitary: [[-1n, -1n, 1n, 1n], [-1n, -1n], [-1n]],
  },
  {
    name: 'phi2,1',
    split: [[1n, 0n, 0n, 1n], [1n], [1n]],
    unitary: [[], [], []],
  },
  {
    name: '^3D4[-1]',
    split: [[], [], []],
    unitary: [[-1n, 0n, 0n, 1n], [-1n], [-1n]],
  },
  {
    name: '^3D4[1]',
    split: [[1n, -1n, -1n, 1n], [1n, -1n], [1n]],
    unitary: [[0n, 1n, -1n], [0n, 1n], []],
  },
  {
    name: "phi1,3''",
    split: [[0n, 1n, 1n, -1n], [0n, 1n], []],
    unitary: [[0n, 1n, -1n, -1n], [0n, 1n], []],
  },
  {
    name: 'phi1,6',
    split: [[0n, 0n, 0n, 1n], [], []],
    unitary: [[0n, 0n, 0n, -1n], [], []],
  },
];
