// The factors are the cyclotomic divisors of the torus orders in
// Himstedt–Huang, Appendix B. P4± and P12± use r = sqrt(2Q).
const tori: ReadonlyMap<number, string> = new Map([
  [4, 'P1^2'],
  [7, 'P1*P2'],
  [9, 'P1*P4-'],
  [11, 'P1*P4+'],
  [12, 'P4'],
  [13, 'P4-^2'],
  [14, 'P4+^2'],
  [15, 'P2^2'],
  [16, 'P6'],
  [17, 'P12-'],
  [18, 'P12+'],
]);
const centralizers: ReadonlyMap<number, string> = new Map([
  [2, 'Sz[P1]'],
  [3, 'SL2[P1]'],
  [5, 'SU3'],
  [6, 'SL2[P2]'],
  [8, 'Sz[P4-]'],
  [10, 'Sz[P4+]'],
]);

/** Regular tori and connected centralizers have distinct order polynomials.
 * Retain the full-group residue in a restriction to the Tits subgroup. */
export function largeRee(type: number, name: string, residues?: readonly string[]) {
  const order = tori.get(type);
  let label = name;
  const centralizer = centralizers.get(type);
  if (order !== undefined) {
    label = 'T(' + order + ')';
  } else if (centralizer !== undefined) {
    if (type === 5 && residues === undefined) {
      label = name.replace(/^regular:[012]$/, 'regular');
    }
  } else if (type !== 1) {
    throw new RangeError('Unknown Ree semisimple type');
  }
  if (residues !== undefined && residues.length !== 0) {
    label += '(' + residues.join() + ')';
  }
  return { label, centralizer };
}

export function titsParent({
  type,
  label,
  residues,
}: {
  readonly type: number;
  readonly label: string;
  readonly residues: readonly string[];
}): string {
  const parent = largeRee(type, label, residues);
  if (parent.centralizer !== undefined) {
    return parent.centralizer + '.' + parent.label;
  }
  return parent.label;
}
