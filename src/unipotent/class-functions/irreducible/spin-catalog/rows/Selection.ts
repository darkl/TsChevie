import type { Sign } from '../../signed/SignedSpinTypes.js';
import {
  halfSpinKernel,
  type SpinCentralCharacter,
  type HalfSpinOrbit,
} from '../../spin-central/SpinCentre.js';
import {
  branchCentre,
  volumeExponent,
  type SpinCentralCondition,
  type SpinVolumeCongruence,
} from '../../spin-central/SpinConditions.js';
import { signedSpinCentre } from '../../spin-central/SpinOrbits.js';
import type { SpinDomain } from '../CatalogDomain.js';
import { orbitCounts, markOrbits, type SpinClassCoordinate } from '../DualOrbits.js';
import { checkedTuple, type OrbitTuple } from '../OrbitStarts.js';
import { checkedSign, quadraticSigns } from '../../signed/SignedSpinDomain.js';
import { packetMembers, spinSelector } from './Selector.js';
import { spinSpectra, type SpinSpectrum } from './Spectra.js';
import type {
  SpinCharacterFamily,
  SpinCharacterTarget,
  SpinCharacterSelection,
} from './SpinCharacterCatalog.js';

// A nonsquare proper similitude interchanges the two disconnected
// choices outside the spinor self-twist locus (§34.3).
function ordinaryOrbits(count: number): readonly HalfSpinOrbit[] {
  if (count === 1) {
    return [[0]];
  }
  return [[0, 1]];
}

/** Resolve one tuple once for all members of a normalized spectrum. */
export function selection(
  family: SpinCharacterFamily,
  tuple: OrbitTuple,
  diagonalCocycle?: 0 | 1,
): SpinCharacterSelection {
  const { fieldSize, residues } = tuple;
  const { dimension, coveringSign, residue, rowCount } = family;
  let { source } = family;
  if (diagonalCocycle !== undefined) {
    if (source.kind !== 'paired') {
      throw new RangeError('A diagonal cocycle marks a split unequal nonsquare return');
    }
    const label = { ...source.label, diagonalCocycle };
    source = { kind: 'paired', label, centre: signedSpinCentre(label, residue) };
  }

  const members = packetMembers(family, source, rowCount, tuple);
  let centre: SpinCentralCharacter;
  if (source.kind === 'paired') {
    centre = source.centre;
  } else {
    centre = branchCentre(dimension, coveringSign, family.centre, residues, () =>
      ordinaryOrbits(rowCount),
    );
  }
  const degree = family.degree.evaluate(fieldSize).toBigInt();
  const choice = { family, fieldSize, residues, centre };
  const rows = members.map((entry, index) => ({ ...choice, ...entry, index, degree }));
  return { ...choice, rows };
}

function condition(
  target: SpinCharacterTarget,
  sign: Sign,
  centre: SpinCentralCondition,
): boolean | SpinVolumeCongruence {
  switch (target) {
    case 'spin':
      return true;
    case 'omega':
      return sign === 1;
    case 'projectiveOmega':
      return centre.projectiveOmega;
    default:
      return halfSpinKernel(centre, target.quotient)?.eligible ?? false;
  }
}

/** Test the central character on one marked tuple. */
export function satisfies(test: true | SpinVolumeCongruence, ks: readonly bigint[]): boolean {
  return test === true || volumeExponent(test, ks) === 0;
}

/** Select row data with a degree cache scoped to the current spectrum iterator. */
export function familySelector(
  domain: SpinDomain,
  target: SpinCharacterTarget,
): (spectrum: SpinSpectrum) => SpinCharacterFamily | undefined {
  const select = spinSelector(domain);
  return (spectrum) => {
    const { coveringSign, coordinates } = spectrum;
    const selected = select(spectrum);
    const eligibility = condition(target, coveringSign, selected.centre);
    if (eligibility === false) {
      return undefined;
    }

    const { source, rowCount } = selected;
    let diagonalOrbits: readonly HalfSpinOrbit[] | undefined;
    if (typeof target !== 'string') {
      if (source.kind === 'paired') {
        diagonalOrbits = halfSpinKernel(source.centre, target.quotient)?.orbits;
      } else {
        diagonalOrbits = ordinaryOrbits(rowCount);
      }
    }

    return onCoordinates(
      { ...domain, coveringSign, ...selected, eligibility, diagonalOrbits },
      coordinates,
    );
  };
}

type RowData = Omit<
  SpinCharacterFamily,
  'coordinates' | 'capacities' | 'multiplicity' | 'specialize'
>;

// Quadratic refinement partitions the starts without reordering factors
// or changing the scalar condition, row labels or Clifford action.
function onCoordinates(
  data: RowData,
  coordinates: SpinCharacterFamily['coordinates'],
): SpinCharacterFamily {
  const { coveringSign, eligibility } = data;
  const family: SpinCharacterFamily = {
    ...data,
    coordinates,
    ...orbitCounts(coordinates, coveringSign, data.residue),
    specialize(
      size: number | bigint,
      values: readonly (number | bigint)[] = [],
      diagonalCocycle?: 0 | 1,
    ): SpinCharacterSelection {
      const tuple = checkedTuple(family, coveringSign, size, values);
      if (!satisfies(eligibility, tuple.residues)) {
        throw new RangeError(
          'The chosen residues act nontrivially on the specified central kernel',
        );
      }
      return selection(family, tuple, diagonalCocycle);
    },
  };
  return family;
}

/** Refine ordinary vector spectra by the quadratic pools on which the
 * scalar congruence is constant. Negation and ordering use the marked starts. */
export function* eligibleVectorStarts(
  family: SpinCharacterFamily,
): Generator<readonly SpinClassCoordinate[], void, undefined> {
  const { minus } = quadraticSigns(BigInt(family.residue));
  const test = family.centre.projectiveOmega;
  if (test === false) {
    return;
  }
  for (const marked of markOrbits(family.coordinates, minus)) {
    const parity = marked.map((c) => BigInt(Number(!c.exchanged && c.quadratic === -1)));
    if (satisfies(test, parity)) {
      yield marked;
    }
  }
}

/** Exact tuple counts after volume descent. At negative covering sign a
 * variable central phase picks one of the two orientations at each tuple. */
export function* quotientSources(
  domain: SpinDomain,
  quotient: 0 | 1 | 'projectiveOmega',
  coveringSign?: Sign,
  dualFixedRank?: number,
): Generator<readonly SpinCharacterFamily[], void, undefined> {
  let target: SpinCharacterTarget = 'projectiveOmega';
  if (quotient !== 'projectiveOmega') {
    target = { quotient };
  }
  let signs: readonly Sign[] = [1, -1];
  if (coveringSign !== undefined) {
    signs = [checkedSign(coveringSign, 'Covering sign')];
  }
  if (quotient === 'projectiveOmega') {
    signs = [1];
  }
  const select = familySelector(domain, target);
  for (const spectrum of spinSpectra(domain, signs, dualFixedRank)) {
    const family = select(spectrum);
    if (!family) {
      continue;
    }
    if (family.source.kind === 'vector') {
      for (const coordinates of eligibleVectorStarts(family)) {
        yield [onCoordinates(family, coordinates)];
      }
    } else if (family.eligibility === true) {
      yield [family];
    } else if (spectrum.orientation === 1) {
      const opposite = select({ ...spectrum, orientation: -1 });
      if (!opposite) {
        throw new Error('Opposite volume congruences must be complementary');
      }
      yield [family, opposite];
    }
  }
}
