import type { RationalLaurentPolynomial } from '../../../../../algebra/RationalLaurentPolynomial.js';
import type { SpinPacketParameter } from '../../assembly/SpinPacket.js';
import type { Sign } from '../../signed/SignedSpinTypes.js';
import {
  halfSpinKernel,
  spinKernels,
  type SpinCentralCharacter,
  type HalfSpinOrbit,
} from '../../spin-central/SpinCentre.js';
import {
  type SpinCentralCondition,
  type SpinVolumeCongruence,
} from '../../spin-central/SpinConditions.js';
import type { SpinFieldResidue } from '../../spin-packets/PacketShape.js';
import {
  spinDomain,
  imageData,
  quotientData,
  checkField,
  type SpinImage,
  type SpinDomain,
  type SpinForm,
} from '../CatalogDomain.js';
import type { OrbitCoordinate, SpinOrbitCapacity } from '../DualOrbits.js';
import { orbitTuples } from '../OrbitStarts.js';
import { spinSpectra } from './Spectra.js';
import { familySelector, selection, satisfies } from './Selection.js';
import { fullFamilies, fullRows } from './HalfSpinRows.js';
import type { HalfSpinRowFamily, HalfSpinCharacterRow } from './HalfSpinRowTypes.js';
import type { SpinCharacterSource } from './Selector.js';

/** Finite images of Spin. The quotient index is the half-spin weight-lattice index η. */
export type SpinCharacterTarget = SpinImage;

/** One marked spectrum modulo norm twists on a fixed odd field branch. */
export interface SpinCharacterFamily extends SpinDomain {
  /** Common character value on the vector kernel divided by the degree. */
  readonly coveringSign: Sign;
  /** Compressed determinant coordinates, in return-type order. */
  readonly coordinates: readonly OrbitCoordinate[];
  /** For each pool require available(q) ≥ required. */
  readonly capacities: readonly SpinOrbitCapacity[];
  /** Number of choices of the coordinates before applying any central congruence. */
  readonly multiplicity: RationalLaurentPolynomial;
  /** Common degree of the individual Spin rows. */
  readonly degree: RationalLaurentPolynomial;
  /** Number of distinct rows per coordinate tuple. */
  readonly rowCount: 1 | 2 | 4;
  /** Kernel conditions in the compressed coordinates of this family. */
  readonly centre: SpinCentralCondition;
  /** Symbolic row labels and affine weights for the ordinary or paired evaluator. */
  readonly source: SpinCharacterSource;
  /** True when all tuples qualify for the requested image. Otherwise
   * offset + Σ weights[i]·k[i] must vanish modulo four. */
  readonly eligibility: true | SpinVolumeCongruence;
  /** For a half-spin target, the diagonal orbits on every eligible tuple.
   * Undefined for other targets and for a matching that requires a marked pullback. */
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
  /** Canonical residues on the ordered four-sets of this family. */
  readonly residues: readonly bigint[];
  readonly centre: SpinCentralCharacter;
}

/** One irreducible on Spin and each eligible finite image. */
export interface SpinCharacterRow extends Choice {
  readonly degree: bigint;
  /** Zero-based position within this family at the chosen residues. */
  readonly index: number;
  /** Marked input to spinPacket(fieldSize, parameter). */
  readonly parameter: SpinPacketParameter;
  /** Index in the values returned by spinPacket. An ordinary vector label
   * already fixes the constituent, so member is zero even for the second label. */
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
  /** Iterate normalized spectra satisfying the orbit capacities and central congruence.
   * @throws RangeError for a field outside this residue or an incompatible image. */
  packets(
    fieldSize: number | bigint,
    target?: SpinCharacterTarget,
  ): Generator<SpinCharacterSelection, void, undefined>;
  /** Enumerate each eligible image row once. Defaults to Spin itself. */
  rows(
    fieldSize: number | bigint,
    target?: SpinCharacterTarget,
  ): Generator<SpinCharacterRow, void, undefined>;
  /** Group image rows by the diagonal action of the full rational half-spin group.
   * A stable row extends twice. An exchanged pair induces once.
   * @param quotient Weight-lattice index η of the selected half-spin group.
   * @param cocycle Marked pullback for an unequal four-member return.
   * Omit to retain that block as unmarked with both pairings possible. */
  halfSpinOrbits(
    fieldSize: number | bigint,
    quotient: 0 | 1,
    cocycle?: (packet: SpinCharacterSelection) => 0 | 1,
  ): Generator<HalfSpinRowOrbit, void, undefined>;
  /** Individual row families of the full rational half-spin group.
   * Multiplicities include central descent. Each stable image member occurs with both extensions.
   * @param quotient Weight-lattice index η for split type D of even rank at least four.
   * @param coveringSign Optional character of the remaining central involution.
   * @param dualFixedRank Total rank of the orthogonal factors over the algebraic closure.
   * @example
   * const [family] = spinCharacterCatalog(8,3).halfSpinFamilies(0);
   * family.degree.evaluate(3).toString(); // '189540' */
  halfSpinFamilies(
    quotient: 0 | 1,
    coveringSign?: Sign,
    dualFixedRank?: number,
  ): Generator<HalfSpinRowFamily, void, undefined>;
  /** Enumerate irreducibles on both cosets. Supply a pullback cocycle to name
   * both partners in unequal nonsquare packets. Otherwise the first member
   * identifies the induced row and the partner stays unmarked.
   * @example
   * Array.from(spinCharacterCatalog(8,3).halfSpinRows(3,0)).length; // 250
   * @throws RangeError for an incompatible field, kernel or diagonal mark. */
  halfSpinRows(
    fieldSize: number | bigint,
    quotient: 0 | 1,
    cocycle?: (packet: SpinCharacterSelection) => 0 | 1,
  ): Generator<HalfSpinCharacterRow, void, undefined>;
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
  const domain = spinDomain(dimension, residue, form);
  const kernels = spinKernels(domain, residue);

  function* families(
    target: SpinCharacterTarget = 'spin',
  ): Generator<SpinCharacterFamily, void, undefined> {
    const { kernel } = imageData(kernels, target);
    let signs: readonly Sign[] = [1, -1];
    if (kernel.includes('z')) {
      signs = [1];
    }

    const select = familySelector(domain, target);
    for (const spectrum of spinSpectra(domain, signs)) {
      const family = select(spectrum);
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
    for (const family of families(target)) {
      for (const tuple of orbitTuples(family, family.coveringSign, field)) {
        if (satisfies(family.eligibility, tuple.residues)) {
          yield selection(family, tuple);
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
        packet = packet.family.specialize(packet.fieldSize, packet.residues, cocycle(packet));
        orbits = halfSpinKernel(packet.centre, quotient)?.orbits;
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

  function* halfSpinFamilies(
    quotient: 0 | 1,
    coveringSign?: Sign,
    dualFixedRank?: number,
  ): Generator<HalfSpinRowFamily, void, undefined> {
    yield* fullFamilies(domain, quotientData(kernels, quotient), coveringSign, dualFixedRank);
  }

  function* halfSpinRows(
    size: number | bigint,
    quotient: 0 | 1,
    cocycle?: (packet: SpinCharacterSelection) => 0 | 1,
  ): Generator<HalfSpinCharacterRow, void, undefined> {
    const field = checkField(size, residue);
    yield* fullRows(domain, quotientData(kernels, quotient), field, cocycle);
  }

  return { ...domain, families, packets, rows, halfSpinOrbits, halfSpinFamilies, halfSpinRows };
}
