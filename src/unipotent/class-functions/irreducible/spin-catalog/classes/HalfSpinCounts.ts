import { RationalLaurentPolynomial as Polynomial } from '../../../../../algebra/RationalLaurentPolynomial.js';
import {
  addClassCounts,
  scaleClassCount,
} from '../../../catalogs/projective/ProjectiveTraceCounts.js';
import { quadraticSigns } from '../../signed/SignedSpinDomain.js';
import { halfSpinKernel } from '../../spin-central/SpinCentre.js';
import { volumeExponent } from '../../spin-central/SpinConditions.js';
import type { SpinDomain } from '../CatalogDomain.js';
import { markOrbits, orbitCounts } from '../DualOrbits.js';
import { spinCharacterCatalog, type SpinCharacterFamily } from '../rows/SpinCharacterCatalog.js';

/** Separate class counts in the index-two extension of a finite half-spin image. */
export interface HalfSpinClassCounts {
  /** Conjugacy classes for the image acting on itself. */
  readonly image: Polynomial;
  /** Pairs of image classes exchanged by the nonsquare proper similitude. */
  readonly exchangedPairs: Polynomial;
  /** Full-group conjugacy classes contained in the image. */
  readonly fusedImage: Polynomial;
  /** Full-group conjugacy classes in the other rational coset. */
  readonly nonlifting: Polynomial;
  /** Number of classes of the full group of rational points. */
  readonly total: Polynomial;
}

const zero = new Polynomial(0);

// Count the vector spectra with two ordinary disconnected choices.
// In the aggregate, order starts by quadratic pool before ordering by
// residue. All decoration sequences still occur modulo simultaneous
// negation. The scalar test uses only the parity of each separate start.
function vectorPairs(f: SpinCharacterFamily): Polynomial {
  const test = f.centre.projectiveOmega;
  if (test === true) {
    return f.multiplicity;
  }
  if (test === false) {
    return zero;
  }
  const { minus } = quadraticSigns(BigInt(f.residue));
  let sum = zero;
  for (const marked of markOrbits(f.coordinates, minus)) {
    const parity = marked.map((c) => BigInt(Number(!c.exchanged && c.quadratic === -1)));
    if (volumeExponent(test, parity) === 0) {
      sum = addClassCounts(sum, orbitCounts(marked, 1, f.residue).multiplicity);
    }
  }
  return sum;
}

function exchanged(f: SpinCharacterFamily, quotient: 0 | 1): Polynomial {
  const { source, rowCount, multiplicity } = f;
  if (rowCount === 1) {
    return zero;
  }
  if (source.kind === 'vector') {
    return vectorPairs(f);
  }
  if (source.kind === 'faithful') {
    // Each faithful ordinary pair belongs to exactly one image.
    // Diagram conjugation exchanges those images and preserves this locus.
    return scaleClassCount(multiplicity, 1, 2);
  }
  const kernel = halfSpinKernel(source.centre, quotient);
  if (!kernel) {
    return zero;
  }
  // The unresolved matching of an unequal return always has two pairs.
  const count = kernel.orbits?.filter((orbit) => orbit.length === 2).length ?? 2;
  return scaleClassCount(multiplicity, count);
}

/** The diagonal permutation has the same trace on classes and on
 * characters. Clifford theory then counts the nonlifting coset. */
export function countHalfSpinCosets(
  domain: SpinDomain,
  quotient: 0 | 1,
  image: Polynomial,
): HalfSpinClassCounts {
  const rows = spinCharacterCatalog(domain.dimension, domain.residue, domain.form);
  let exchangedPairs = zero;
  for (const family of rows.families()) {
    exchangedPairs = addClassCounts(exchangedPairs, exchanged(family, quotient));
  }
  const difference = scaleClassCount(exchangedPairs, -1);
  const fusedImage = addClassCounts(image, difference);
  const nonlifting = addClassCounts(fusedImage, difference);
  const total = addClassCounts(fusedImage, nonlifting);
  return { image, exchangedPairs, fusedImage, nonlifting, total };
}
