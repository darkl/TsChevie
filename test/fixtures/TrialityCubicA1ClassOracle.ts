// GenericCharacterTables.jl 7b4e6e01d00786141c33dd44b4b195c7f937d322, 3D4.0/.11/.13.
// Independently extract charinfo [1,j] and classinfo [5,i] or [10,i].
// All three regimes agree on these constant-first polynomial coefficients.
type Columns = readonly [readonly bigint[], readonly bigint[]];

/** Ordered ambient unipotent rows on identity and regular A1 unipotence. */
export const trialityCubicA1AmbientRows: readonly {
  readonly name: string;
  readonly split: Columns;
  readonly nonsplit: Columns;
}[] = [
  { name: 'phi1,0', split: [[1n], [1n]], nonsplit: [[1n], [1n]] },
  { name: "phi1,3'", split: [[0n, 1n], []], nonsplit: [[0n, 1n], []] },
  { name: 'phi2,2', split: [[1n, 1n], [1n]], nonsplit: [[], []] },
  { name: 'phi2,1', split: [[1n, 1n], [1n]], nonsplit: [[], []] },
  { name: '^3D4[-1]', split: [[], []], nonsplit: [[-1n, 1n], [-1n]] },
  { name: '^3D4[1]', split: [[], []], nonsplit: [[-1n, 1n], [-1n]] },
  { name: "phi1,3''", split: [[1n], [1n]], nonsplit: [[-1n], [-1n]] },
  { name: 'phi1,6', split: [[0n, 1n], []], nonsplit: [[0n, -1n], []] },
];
