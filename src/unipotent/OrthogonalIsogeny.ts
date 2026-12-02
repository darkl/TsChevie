import { IntegerLattice } from '../algebra/IntegerLattice.js';
import { transpose } from '../algebra/Matrix.js';
import type { RootDatum } from '../rootdata/RootDatum.js';

/**
 * Detect the SO isogeny by restricting X to the simply connected weight lattice.
 * Its image has index two and contains the vector highest weight. This distinguishes
 * SO from half-spin, which also has index two, and is unchanged by an ambient basis change.
 */
export function isSpecialOrthogonal(group: RootDatum): boolean {
  const component = group.components[0],
    rank = component.indices.length;
  const image = new IntegerLattice(
    transpose(group.simplecoroots).map((row) => component.indices.map((i) => row[i])),
    rank,
  );
  return (
    image.quotient.torsion.length === 1 &&
    image.quotient.torsion[0] === 2n &&
    image.contains(Array.from({ length: rank }, (_, i) => Number(i === rank - 1)))
  );
}
