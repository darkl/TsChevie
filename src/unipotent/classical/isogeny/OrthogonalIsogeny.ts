import { IntegerLattice } from '../../../algebra/IntegerLattice.js';
import { transpose } from '../../../algebra/Matrix.js';
import type { RootDatum } from '../../../rootdata/RootDatum.js';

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

/** Identify semisimple Spin and the two half-spin quotients by their image in P.
 * The type-D provider first removes the connected central torus integrally.
 * Restricting the full ambient X to P alone would confuse distinct torus extensions.
 * Indices 0 and 1 are the D spin weights.
 */
export function spinIsogeny(group: RootDatum): 'spin' | 'halfspin0' | 'halfspin1' | undefined {
  if (group.rank !== group.semisimpleRank) {
    return undefined;
  }

  const component = group.components[0],
    rank = group.semisimpleRank;

  if (component.type !== 'B' && component.type !== 'D') {
    return undefined;
  }

  if (component.type === 'B' && rank === 2 && component.indices[0] === 1) {
    return undefined;
  }

  const image = new IntegerLattice(
    transpose(group.simplecoroots).map((row) => component.indices.map((i) => row[i])),
    rank,
  );

  if (image.quotient.torsion.length === 0) {
    return 'spin';
  }

  if (
    component.type !== 'D' ||
    rank % 2 !== 0 ||
    image.quotient.torsion.length !== 1 ||
    image.quotient.torsion[0] !== 2n
  ) {
    return undefined;
  }

  if (image.contains(Array.from({ length: rank }, (_, i) => Number(i === 0)))) {
    return 'halfspin0';
  }

  if (image.contains(Array.from({ length: rank }, (_, i) => Number(i === 1)))) {
    return 'halfspin1';
  }

  return undefined;
}
