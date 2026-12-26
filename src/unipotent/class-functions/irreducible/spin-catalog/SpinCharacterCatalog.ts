import { Rational } from '../../../../algebra/Rational.js';
import type { RationalLaurentPolynomial } from '../../../../algebra/RationalLaurentPolynomial.js';
import { finiteField } from '../../../FiniteField.js';
import type { SpinPacketParameter } from '../assembly/SpinPacket.js';
import { checkedResidue, quadraticSigns } from '../signed/SignedSpinDomain.js';
import type { Sign } from '../signed/SignedSpinTypes.js';
import { type SpinCentralCharacter, type HalfSpinOrbit } from '../spin-central/SpinCentre.js';
import {
  resolveCentre,
  volumeExponent,
  type SpinCentralCondition,
  type SpinVolumeCongruence,
} from '../spin-central/SpinConditions.js';
import { signedSpinCentre } from '../spin-central/SpinOrbits.js';
import type { SpinFieldResidue } from '../spin-packets/PacketShape.js';
import {
  orbitCounts,
  orbitStarts,
  verifyStarts,
  type SpinDualCoordinate,
  type SpinOrbitCapacity,
} from './DualOrbits.js';
import { spinSpectra, type SpinDomain, type SpinForm, type SpinSpectrum } from './Spectra.js';
import { packetMembers, spinSelector, type SpinCharacterSource } from './Selector.js';

/** Finite images of Spin. The quotient index is the half-spin weight-lattice index η. */
export type SpinCharacterTarget =
  | 'spin'
  | 'omega'
  | 'projectiveOmega'
  | { readonly quotient: 0 | 1 };

/** One marked spectrum modulo norm twists on a fixed odd field branch. */
export interface SpinCharacterFamily extends SpinDomain {
  readonly coveringSign: Sign;
  /** Compressed determinant coordinates, in return-type order. */
  readonly coordinates: readonly SpinDualCoordinate[];
  readonly capacities: readonly SpinOrbitCapacity[];
  /** Number of choices of the coordinates before applying any central congruence. */
  readonly multiplicity: RationalLaurentPolynomial;
  /** Common degree of the individual Spin rows. */
  readonly degree: RationalLaurentPolynomial;
  /** Number of distinct rows per coordinate tuple. */
  readonly rowCount: 1 | 2 | 4;
  readonly centre: SpinCentralCondition;
  readonly source: SpinCharacterSource;
  /** True when all tuples qualify for the requested image. Otherwise
   * offset + Σ weights[i]·k[i] must vanish modulo four. */
  readonly eligibility: true | SpinVolumeCongruence;
  /** For a half-spin target, the diagonal orbits on every eligible tuple.
   * Absent when matching requires a marked pullback. */
  readonly diagonalOrbits: readonly HalfSpinOrbit[] | undefined;
  /** Resolve a canonical tuple. The optional cocycle is the actual marked
   * diagonal pullback for an unequal nonsquare return with four members.
   * @throws RangeError for a wrong field branch, noncanonical residue or incompatible mark. */
  specialize(
    fieldSize: number | bigint,
    residues?: readonly (number | bigint)[],
    diagonalCocycle?: 0 | 1,
  ): SpinCharacterSelection;
}

interface Choice {
  readonly family: SpinCharacterFamily;
  readonly fieldSize: bigint;
  readonly residues: readonly bigint[];
  readonly centre: SpinCentralCharacter;
}

/** One irreducible on Spin and each eligible finite image. */
export interface SpinCharacterRow extends Choice {
  readonly degree: bigint;
  /** Zero-based position within this family at the chosen residues. */
  readonly index: number;
  /** Use spinPacket(fieldSize,parameter).values(point)[member]. */
  readonly parameter: SpinPacketParameter;
  readonly member: number;
}

/** Ordered individual rows sharing the same normalized spectrum and centre. */
export interface SpinCharacterSelection extends Choice {
  readonly rows: readonly SpinCharacterRow[];
}

/** Clifford decisions for the full rational half-spin quotient. An unmarked
 * block consists of two exchanged pairs whose individual matching requires the cocycle. */
export type HalfSpinRowOrbit =
  | { readonly kind: 'stable'; readonly rows: readonly [SpinCharacterRow] }
  | { readonly kind: 'exchanged'; readonly rows: readonly [SpinCharacterRow, SpinCharacterRow] }
  | { readonly kind: 'unmarked'; readonly rows: readonly SpinCharacterRow[] };

/** Odd-characteristic B or D row families with a single congruence class of q modulo 8. */
export interface SpinCharacterCatalog extends SpinDomain {
  /** Enumerate symbolic families. Apply capacities and centre on the indicated field branch. */
  families(target?: SpinCharacterTarget): Generator<SpinCharacterFamily, void, undefined>;
  /** Iterate normalized spectra realized over the chosen field in the selected image. */
  packets(
    fieldSize: number | bigint,
    target?: SpinCharacterTarget,
  ): Generator<SpinCharacterSelection, void, undefined>;
  /** Enumerate each eligible image row once. Defaults to Spin itself. */
  rows(
    fieldSize: number | bigint,
    target?: SpinCharacterTarget,
  ): Generator<SpinCharacterRow, void, undefined>;
  /** Group the image rows by the specified volume action. A supplied callback
   * is consulted only for unequal four-member returns needing the marked pullback. */
  halfSpinOrbits(
    fieldSize: number | bigint,
    quotient: 0 | 1,
    cocycle?: (packet: SpinCharacterSelection) => 0 | 1,
  ): Generator<HalfSpinRowOrbit, void, undefined>;
}

function checkField(size: number | bigint, residue: SpinFieldResidue): bigint {
  const { q } = finiteField(size, 0);
  if (q % 8n !== BigInt(residue)) {
    throw new RangeError('Use a field size in the selected residue class modulo eight');
  }
  return q;
}

function multiplier(sign: Sign, field: bigint): Rational {
  return new Rational(Number(sign === -1), field - 1n);
}

// A nonsquare proper similitude interchanges the two disconnected
// choices outside the spinor self-twist locus (§34.3).
function ordinaryOrbits(count: number): readonly HalfSpinOrbit[] {
  if (count === 1) {
    return [[0]];
  }
  return [[0, 1]];
}

function selection(
  family: SpinCharacterFamily,
  fieldSize: bigint,
  residues: readonly bigint[],
  diagonalCocycle?: 0 | 1,
): SpinCharacterSelection {
  const { dimension, coveringSign, residue, rowCount } = family;
  let { source } = family;
  if (diagonalCocycle !== undefined) {
    if (source.kind !== 'paired') {
      throw new RangeError('A diagonal cocycle marks a split unequal nonsquare return');
    }
    const label = { ...source.label, diagonalCocycle };
    source = { kind: 'paired', label, centre: signedSpinCentre(label, residue) };
  }

  const mu = multiplier(coveringSign, fieldSize);
  const members = packetMembers(family, source, rowCount, fieldSize, mu, residues);
  let centre: SpinCentralCharacter;
  if (source.kind === 'paired') {
    centre = source.centre;
  } else {
    centre = resolveCentre(dimension, coveringSign, [family.centre], fieldSize, residues, () =>
      ordinaryOrbits(rowCount),
    );
  }
  const degree = family.degree.evaluate(fieldSize).toBigInt();
  const tuple = { family, fieldSize, residues, centre };
  const rows = members.map((entry, index) => ({ ...tuple, ...entry, index, degree }));
  return { ...tuple, rows };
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
      return centre.halfSpin.find((k) => k.quotient === target.quotient)?.eligible ?? false;
  }
}

function satisfies(test: true | SpinVolumeCongruence, ks: readonly bigint[]): boolean {
  return test === true || volumeExponent(test, ks) === 0;
}

function familyOf(
  domain: SpinDomain,
  spectrum: SpinSpectrum,
  target: SpinCharacterTarget,
): SpinCharacterFamily | undefined {
  const { coveringSign, coordinates } = spectrum;
  const { minus } = quadraticSigns(BigInt(domain.residue));
  const selected = spinSelector(domain, spectrum);
  const eligibility = condition(target, coveringSign, selected.centre);
  if (eligibility === false) {
    return undefined;
  }
  const { source, rowCount } = selected;
  let diagonalOrbits: readonly HalfSpinOrbit[] | undefined;
  if (typeof target !== 'string') {
    if (source.kind === 'paired') {
      diagonalOrbits = source.centre.halfSpin.find((k) => k.quotient === target.quotient)?.orbits;
    } else {
      diagonalOrbits = ordinaryOrbits(rowCount);
    }
  }
  const family: SpinCharacterFamily = {
    ...domain,
    coveringSign,
    coordinates,
    ...orbitCounts(coordinates, coveringSign, minus),
    ...selected,
    eligibility,
    diagonalOrbits,
    specialize(
      size: number | bigint,
      values: readonly (number | bigint)[] = [],
      diagonalCocycle?: 0 | 1,
    ): SpinCharacterSelection {
      const field = checkField(size, domain.residue);
      const ks = verifyStarts(coordinates, field, multiplier(coveringSign, field), values);
      if (!satisfies(eligibility, ks)) {
        throw new RangeError(
          'The chosen residues act nontrivially on the specified central kernel',
        );
      }
      return selection(family, field, ks, diagonalCocycle);
    },
  };
  return family;
}

/** Enumerate ordinary Spin rows modulo norm twists and select finite central images.
 * @param dimension Dimension of the orthogonal vector space, at least three.
 * @param residue Odd field size modulo eight.
 * @param form Witt form in even dimension. Use split in odd dimension.
 * @returns Lazy symbolic families and field-specific row and diagonal-orbit iterators.
 * @example
 * const catalog = spinCharacterCatalog(8, 3);
 * Array.from(catalog.rows(3, 'projectiveOmega')).length; // 114
 * @throws RangeError for an incompatible dimension, residue, form or half-spin target.
 */
export function spinCharacterCatalog(
  dimension: number,
  residue: SpinFieldResidue,
  form: SpinForm = 'split',
): SpinCharacterCatalog {
  checkedResidue(residue);
  if (
    !Number.isSafeInteger(dimension) ||
    dimension < 3 ||
    (form !== 'split' && form !== 'nonsplit') ||
    (dimension % 2 !== 0 && form !== 'split')
  ) {
    throw new RangeError('Supply a vector dimension at least three and a compatible Witt form');
  }
  const domain = { dimension, residue, form };
  function checkQuotient(index: 0 | 1): void {
    if (dimension < 8 || dimension % 4 !== 0 || form !== 'split' || (index !== 0 && index !== 1)) {
      throw new RangeError(
        'Use half-spin quotient 0 or 1 in split dimension divisible by four, at least eight',
      );
    }
  }
  function* families(
    target: SpinCharacterTarget = 'spin',
  ): Generator<SpinCharacterFamily, void, undefined> {
    if (typeof target !== 'string') {
      checkQuotient(target.quotient);
    }
    let signs: readonly Sign[] = [1, -1];
    if (target === 'omega' || target === 'projectiveOmega') {
      signs = [1];
    }
    for (const s of spinSpectra(domain, signs)) {
      const family = familyOf(domain, s, target);
      if (family !== undefined) {
        yield family;
      }
    }
  }
  function* packets(
    size: number | bigint,
    target: SpinCharacterTarget = 'spin',
  ): Generator<SpinCharacterSelection, void, undefined> {
    const field = checkField(size, residue);
    for (const f of families(target)) {
      if (f.multiplicity.evaluate(field).toBigInt() === 0n) {
        continue;
      }
      const mu = multiplier(f.coveringSign, field);
      for (const ks of orbitStarts(f.coordinates, field, mu)) {
        if (satisfies(f.eligibility, ks)) {
          yield selection(f, field, ks);
        }
      }
    }
  }
  function* rows(
    size: number | bigint,
    target: SpinCharacterTarget = 'spin',
  ): Generator<SpinCharacterRow, void, undefined> {
    for (const packet of packets(size, target)) {
      yield* packet.rows;
    }
  }
  function* halfSpinOrbits(
    size: number | bigint,
    quotient: 0 | 1,
    cocycle?: (packet: SpinCharacterSelection) => 0 | 1,
  ): Generator<HalfSpinRowOrbit, void, undefined> {
    for (let packet of packets(size, { quotient })) {
      let orbits = packet.family.diagonalOrbits;
      if (orbits === undefined && cocycle !== undefined) {
        packet = selection(packet.family, packet.fieldSize, packet.residues, cocycle(packet));
        orbits = packet.centre.halfSpin.find((k) => k.quotient === quotient)?.orbits;
      }
      if (orbits === undefined) {
        yield { kind: 'unmarked', rows: packet.rows };
        continue;
      }
      for (const [i, j] of orbits) {
        if (j === undefined) {
          yield { kind: 'stable', rows: [packet.rows[i]] };
        } else {
          yield { kind: 'exchanged', rows: [packet.rows[i], packet.rows[j]] };
        }
      }
    }
  }
  return { ...domain, families, packets, rows, halfSpinOrbits };
}
