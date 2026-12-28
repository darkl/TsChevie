import type { Sign } from '../../signed/SignedSpinTypes.js';
import type { CyclotomicHalfPolynomial } from '../../../../../algebra/CyclotomicHalfPolynomial.js';
import { scaleClassCount } from '../../../catalogs/projective/ProjectiveTraceCounts.js';
import {
  halfSpinKernel,
  type HalfSpinKernel,
  type HalfSpinOrbit,
} from '../../spin-central/SpinCentre.js';
import type { SpinDomain } from '../CatalogDomain.js';
import { checkedTuple, orbitTuples, type OrbitTuple } from '../OrbitStarts.js';
import { quotientSources, satisfies, selection } from './Selection.js';
import type {
  SpinCharacterFamily,
  SpinCharacterSelection,
  SpinCharacterRow,
} from './SpinCharacterCatalog.js';
import type {
  HalfSpinCharacterRow,
  HalfSpinImageFormula,
  HalfSpinNonliftingFormula,
  HalfSpinRowFamily,
  HalfSpinRowLabel,
  HalfSpinRowMarks,
} from './HalfSpinRowTypes.js';
import type {
  HalfSpinCatalogClass,
  HalfSpinImageFamily,
  HalfSpinNonliftingFamily,
} from '../half-spin/ClassTypes.js';
import { imageFormula, imageValue } from './ImageValues.js';
import { nonliftingFormula, nonliftingValue } from './NonliftingValues.js';

function* labels(
  orbits: readonly HalfSpinOrbit[] | undefined,
): Generator<HalfSpinRowLabel, void, undefined> {
  if (!orbits) {
    // The two possible cocycles both send {0,1} to {2,3}.
    yield { kind: 'induced', member: 0 };
    yield { kind: 'induced', member: 1 };
    return;
  }
  for (const [member, partner] of orbits) {
    if (partner === undefined) {
      yield { kind: 'extension', member, sign: 1 };
      yield { kind: 'extension', member, sign: -1 };
    } else {
      yield { kind: 'induced', member, partner };
    }
  }
}

function checkColumn(family: HalfSpinRowFamily, column: HalfSpinCatalogClass['family']): void {
  if (
    column.dimension !== family.dimension ||
    column.quotient !== family.quotient ||
    column.residue !== family.residue
  ) {
    throw new RangeError('Use the same half-spin quotient, dimension and odd field branch');
  }
}

function specialize(
  sources: readonly SpinCharacterFamily[],
  tuple: OrbitTuple,
  cocycle?: 0 | 1,
): SpinCharacterSelection {
  const source = sources.find((s) => satisfies(s.eligibility, tuple.residues));
  if (!source) {
    throw new RangeError('The tuple is nontrivial on this central kernel');
  }
  return selection(source, tuple, cocycle);
}

function individual(
  family: HalfSpinRowFamily,
  packet: SpinCharacterSelection,
): HalfSpinCharacterRow {
  const { rows, fieldSize, residues } = packet;
  const { label, quotient } = family;
  const image = rows[label.member];
  const orbits = halfSpinKernel(packet.centre, quotient)?.orbits;
  let partner: SpinCharacterRow | undefined;
  let degree = image.degree;
  if (label.kind === 'induced') {
    degree *= 2n;
    const orbit = orbits?.find((o) => o[0] === label.member);
    if (orbit?.[1] !== undefined) {
      partner = rows[orbit[1]];
    }
  }
  const row: HalfSpinCharacterRow = {
    family,
    fieldSize,
    residues,
    degree,
    image,
    partner,
    value(column: HalfSpinCatalogClass, marks: HalfSpinRowMarks = {}): CyclotomicHalfPolynomial {
      checkColumn(family, column.family);
      if (column.fieldSize !== fieldSize) {
        throw new RangeError('Use a half-spin column over the same field');
      }
      if (column.volume === 0) {
        return imageValue(row, column, marks);
      }
      return nonliftingValue(row, column, marks);
    },
  };
  return row;
}

function expansions(
  kernel: HalfSpinKernel,
  sources: readonly SpinCharacterFamily[],
): HalfSpinRowFamily[] {
  const first = sources[0];
  const { dimension, form, residue, coordinates, capacities, multiplicity } = first;
  const { quotient, volumeIndex } = kernel;
  const families: HalfSpinRowFamily[] = [];
  for (const label of labels(first.diagonalOrbits)) {
    let degree = first.degree;
    if (label.kind === 'induced') {
      degree = scaleClassCount(degree, 2);
    }
    const family: HalfSpinRowFamily = {
      dimension,
      form,
      residue,
      quotient,
      volumeIndex,
      coordinates,
      capacities,
      multiplicity,
      degree,
      sources,
      label,
      coveringSign: first.coveringSign,
      specialize(
        fieldSize: number | bigint,
        residues: readonly (number | bigint)[] = [],
        cocycle?: 0 | 1,
      ): HalfSpinCharacterRow {
        const tuple = checkedTuple(first, first.coveringSign, fieldSize, residues);
        return individual(family, specialize(sources, tuple, cocycle));
      },
      imageExpressions(
        column: HalfSpinImageFamily,
        marks: HalfSpinRowMarks = {},
      ): readonly HalfSpinImageFormula[] {
        checkColumn(family, column);
        return sources.map((s) => imageFormula(family, s, column, marks));
      },
      nonliftingFormula(column: HalfSpinNonliftingFamily): HalfSpinNonliftingFormula {
        checkColumn(family, column);
        return nonliftingFormula(family, column);
      },
    };
    families.push(family);
  }
  return families;
}

/** Visit each extension and induction once per symbolic tuple domain. */
export function* fullFamilies(
  domain: SpinDomain,
  kernel: HalfSpinKernel,
  coveringSign?: Sign,
  dualFixedRank?: number,
): Generator<HalfSpinRowFamily, void, undefined> {
  for (const sources of quotientSources(domain, kernel.quotient, coveringSign, dualFixedRank)) {
    yield* expansions(kernel, sources);
  }
}

/** Resolve one spectrum per field tuple for every associated Clifford row. */
export function* fullRows(
  domain: SpinDomain,
  kernel: HalfSpinKernel,
  field: bigint,
  cocycle?: (packet: SpinCharacterSelection) => 0 | 1,
): Generator<HalfSpinCharacterRow, void, undefined> {
  for (const sources of quotientSources(domain, kernel.quotient)) {
    const first = sources[0];
    const families = expansions(kernel, sources);
    for (const tuple of orbitTuples(first, first.coveringSign, field)) {
      let packet = specialize(sources, tuple);
      if (!packet.family.diagonalOrbits && cocycle) {
        packet = selection(packet.family, tuple, cocycle(packet));
      }
      for (const family of families) {
        yield individual(family, packet);
      }
    }
  }
}
