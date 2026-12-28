import { scaleClassCount } from '../../../catalogs/projective/ProjectiveTraceCounts.js';
import { chainCounts } from '../../signed/OrdinaryFlags.js';
import type { Sign, SignedSpinFixed } from '../../signed/SignedSpinTypes.js';
import type { HalfSpinKernel } from '../../spin-central/SpinCentre.js';
import { compareFixed } from '../classes/ClassLabels.js';
import type { SpinCatalogClass, SpinClassFamily } from '../classes/SpinClassCatalog.js';
import { compareSides } from '../DualOrbits.js';
import { classData, type HalfSpinImageClass, type HalfSpinImageFamily } from './ClassTypes.js';

// Scaling the form by a nonsquare changes the discriminant of precisely
// the odd-dimensional primitive spaces.
function scaled(block: SignedSpinFixed | undefined) {
  if (!block) {
    return undefined;
  }
  const signs: Sign[] = [];
  for (const [length, count] of chainCounts(block.partition)) {
    if (length % 2 !== 0) {
      const sign = block.signs[signs.length];
      signs.push((sign * (-1) ** count) as Sign);
    }
  }
  return { ...block, signs };
}

/** Compare the nonsquare similitude of cocycle V_ρ with a commuting
 * one on a class with all chains even. The ordered half contains
 * whole chains on the fixed and free summands alike. Its intersection
 * with the bottom halves has codimension n/2 in dimension 2n. */
export function evenChainAction(volumeIndex: number, odd: boolean): Sign {
  if ((volumeIndex + Number(odd)) % 2 === 0) {
    return 1;
  }
  return -1;
}

function diagonal(
  image: SpinClassFamily,
  volumeIndex: number,
): HalfSpinImageFamily['diagonal'] | undefined {
  const { primary, orientation } = image.projection;
  const fixed = primary.filter((b): b is SignedSpinFixed => 'eigenvalue' in b);
  const a = fixed.find((b) => b.eigenvalue === 1);
  const b = fixed.find((b) => b.eigenvalue === -1);
  let c = scaled(a);
  let d = scaled(b);

  // Normalize by simultaneous negation exactly as for the finite image.
  // When only a swap identifies the scaled forms, the normalized swap
  // fixes every lift modulo the joint spinor and covering stabilizer.
  const swap = compareFixed(c, d) < 0;
  if (swap) {
    [c, d] = [d, c];
  }
  let order = compareFixed(a, c);
  if (order === 0) {
    order = compareFixed(b, d);
  }
  if (order === 0 && swap) {
    order = compareSides(image.coordinates);
  }
  if (order < 0) {
    return undefined;
  }
  if (order > 0) {
    return 'primitive';
  }
  if (primary.some((block) => block.partition.some((length) => length % 2 !== 0))) {
    return 'stable';
  }

  if (evenChainAction(volumeIndex, orientation === 'odd') === 1) {
    return 'stable';
  }

  const { marks, branch, orbit } = image;
  const partner = branch.classIndex({ ...marks, spinor: -marks.spinor as Sign });
  if (orbit.includes(partner)) {
    return 'stable';
  }
  if (orbit[0] < partner) {
    return 'spinor';
  }
  return undefined;
}

/** Resolve one diagonal orbit using its retained image representative. */
export function imageClass(
  family: HalfSpinImageFamily,
  image: SpinCatalogClass,
): HalfSpinImageClass {
  return {
    ...classData(family, image.fieldSize, image.residues),
    volume: 0,
    family,
    image,
    point: image.point,
  };
}

/** Keep one representative of each orbit under the rational diagonal action. */
export function* fusedFamilies(
  kernel: HalfSpinKernel,
  images: Iterable<SpinClassFamily>,
): Generator<HalfSpinImageFamily, void, undefined> {
  for (const image of images) {
    const action = diagonal(image, kernel.volumeIndex);
    if (action === undefined) {
      continue;
    }
    const { dimension, residue, form, coordinates, capacities, multiplicity } = image;
    const length = 1 + Number(action !== 'stable');
    const family: HalfSpinImageFamily = {
      dimension,
      residue,
      form,
      coordinates,
      capacities,
      multiplicity,
      quotient: kernel.quotient,
      volumeIndex: kernel.volumeIndex,
      volume: 0,
      image,
      diagonal: action,
      centralizerOrder: scaleClassCount(image.centralizerOrder, 2, length),
      classSize: scaleClassCount(image.classSize, length),
      specialize(
        size: number | bigint,
        values: readonly (number | bigint)[] = [],
      ): HalfSpinImageClass {
        return imageClass(family, image.specialize(size, values));
      },
    };
    yield family;
  }
}
