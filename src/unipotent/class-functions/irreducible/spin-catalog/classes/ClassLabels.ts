import { comparePartitions } from '../../../../classical/characters/ClassicalSymbols.js';
import { integerPartitions } from '../../../../classical/characters/SymmetricCharacters.js';
import { orthogonalOrientations } from '../../../symbolic/orthogonal/EvenOrthogonalJordanLabels.js';
import {
  orthogonalBlockChoices,
  orthogonalWittSign,
} from '../../../symbolic/orthogonal/OrthogonalBlockClasses.js';
import { symbolicCycleElement } from '../../../symbolic/signed-cycles/SignedCycleData.js';
import { elementProduct } from '../../../symbolic/SymbolicElementArithmetic.js';
import { symbolicConstant } from '../../../symbolic/SymbolicElements.js';
import { chainCounts } from '../../signed/OrdinaryFlags.js';
import {
  negationCharacter,
  primitiveForm,
  quadraticSigns,
  spinPartitionSize,
} from '../../signed/SignedSpinDomain.js';
import type { Sign, SignedSpinFixed } from '../../signed/SignedSpinTypes.js';
import { rationalVolumes } from '../../spin-central/SpinCentre.js';
import type { SpinFusionProjection } from '../../spin-central/SpinClassTransport.js';
import type { SpinFieldResidue, SpinPacketOrbit } from '../../spin-packets/PacketShape.js';
import type { SpinDomain } from '../CatalogDomain.js';
import {
  markOrbits,
  negationReversals,
  orbitProfiles,
  type SpinClassCoordinate,
} from '../DualOrbits.js';

const one = symbolicConstant(1);
const negative = symbolicConstant(-1);
const signs = [1, -1] as const;

interface FreeSpectrum {
  readonly coordinates: readonly SpinClassCoordinate[];
  readonly free: readonly SpinPacketOrbit[];
  readonly order: number;
  readonly reversals: number;
  readonly spinor: Sign;
  readonly orderFour: boolean;
}

function freeSpectrum(
  coordinates: readonly SpinClassCoordinate[],
  opposite: readonly number[],
  order: number,
  residue: SpinFieldResidue,
): FreeSpectrum {
  const { minus, two } = quadraticSigns(BigInt(residue));
  const free: SpinPacketOrbit[] = [];
  const reversals = negationReversals(coordinates, spinPartitionSize(opposite));
  if (opposite.length > 0) {
    free.push({
      degree: 1,
      sign: minus,
      quadratic: two,
      element: symbolicCycleElement('i', 1, minus, one),
      partition: opposite,
    });
  }
  for (const { degree, sign, exchanged, name, first, second, quadratic } of coordinates) {
    if (exchanged) {
      const element = symbolicCycleElement(name, 2 * degree, 1, one);
      free.push({ degree: 2 * degree, sign: 1, quadratic, partition: first, element });
      continue;
    }
    const element = symbolicCycleElement(name, degree, sign, one);
    if (first.length > 0) {
      free.push({ degree, sign, quadratic, partition: first, element });
    }
    if (second.length > 0) {
      const other = elementProduct([negative, element]);
      const character = (quadratic * negationCharacter({ degree, sign }, minus)) as Sign;
      free.push({ degree, sign, quadratic: character, partition: second, element: other });
    }
  }
  const spinor = free.reduce<number>(
    (s, b) => s * b.quadratic ** spinPartitionSize(b.partition),
    1,
  ) as Sign;
  return { coordinates, free, order, reversals, spinor, orderFour: opposite.length > 0 };
}

// Multiplication of the primitive determinant signs is the determinant
// of the full fixed space. The last sign is thus forced.
function* determinants(count: number, det: Sign): Generator<readonly Sign[], void, undefined> {
  if (count === 0) {
    if (det === 1) {
      yield [];
    }
    return;
  }
  if (count === 1) {
    yield [det];
    return;
  }
  for (const sign of signs) {
    for (const tail of determinants(count - 1, (sign * det) as Sign)) {
      yield [sign, ...tail];
    }
  }
}

/** Enumerate Cayley forms at a prescribed dimension and determinant sign. */
export function* fixed(
  eigenvalue: Sign,
  dimension: number,
  determinant: Sign,
  minus: Sign,
): Generator<SignedSpinFixed | undefined, void, undefined> {
  if (dimension === 0) {
    if (determinant === 1) {
      yield undefined;
    }
    return;
  }
  const rank = Math.floor(dimension / 2);
  const form = primitiveForm(dimension, determinant, minus);

  // Keep the native vector partitions but enumerate the actual Cayley
  // determinants. Several native columns can have the same partition.
  const seen = new Set<string>();
  for (const {
    orbit: { partition },
  } of orthogonalBlockChoices(rank, form)) {
    const key = partition.join(',');
    if (seen.has(key)) {
      continue;
    }
    seen.add(key);
    const count = [...chainCounts(partition).keys()].filter((r) => r % 2 !== 0).length;
    for (const marks of determinants(count, determinant)) {
      yield { eigenvalue, partition, signs: marks };
    }
  }
}

/** Compare fixed-space labels in the common order for central and diagonal fusion. */
export function compareFixed(
  a: SignedSpinFixed | undefined,
  b: SignedSpinFixed | undefined,
): number {
  const order = comparePartitions(a?.partition ?? [], b?.partition ?? []);
  if (order !== 0) {
    return order;
  }
  return comparePartitions(a?.signs ?? [], b?.signs ?? []);
}

export interface ClassLabel {
  readonly projection: SpinFusionProjection;
  readonly coordinates: readonly SpinClassCoordinate[];
  readonly orderFour: boolean;
  /** Undefined for distinct projections or when the volume is not rational. */
  readonly reversalResidue: number | undefined;
}

/** Determinant in the reference frame for proper vector classes and their Spin lifts. */
export function projectionDeterminant({ dimension, form, residue }: SpinDomain): Sign {
  if (dimension % 2 !== 0) {
    return 1;
  }
  const { minus } = quadraticSigns(BigInt(residue));
  return (minus ** (dimension / 2) * (1 - 2 * Number(form === 'nonsplit'))) as Sign;
}

function* projections(
  domain: SpinDomain,
  rank: number,
  spectrum: FreeSpectrum,
  norm?: Sign,
): Generator<ClassLabel, void, undefined> {
  const { dimension, form, residue } = domain;
  const { minus } = quadraticSigns(BigInt(residue));
  const { spinor, free, coordinates, orderFour, reversals } = spectrum;
  const volumes = norm === undefined && rationalVolumes(dimension, form, residue);
  const target = projectionDeterminant(domain);
  const negative = ((norm ?? 1) * spinor) as Sign;
  const positive = (target * orthogonalWittSign(free) * minus ** rank * negative) as Sign;
  const remaining = dimension - 2 * rank;
  // The determinant on V− times the free spinor signs gives the norm square class.
  for (let m = 0; m <= remaining; m += 2) {
    for (const b of fixed(-1, m, negative, minus)) {
      for (const a of fixed(1, remaining - m, positive, minus)) {
        let order = compareFixed(a, b);
        if (order === 0) {
          order = spectrum.order;
        }
        if (volumes && order < 0) {
          continue;
        }
        const blocks = [a, b].filter((x): x is SignedSpinFixed => x !== undefined);
        const primary = [...blocks, ...free];
        for (const orientation of orthogonalOrientations(blocks.map((x) => x.partition))) {
          let reversalResidue: number | undefined;
          if (volumes && order === 0) {
            if (orientation === 'unique' || reversals % 2 === 0) {
              reversalResidue = reversals % 4;
            } else if (orientation === 'odd') {
              // An improper match joins the two SO ends.
              continue;
            }
          }
          yield { projection: { primary, orientation }, coordinates, orderFour, reversalResidue };
        }
      }
    }
  }
}

/** Choose a spectrum modulo rational Spin centre, or every SO class
 * of the specified spinor norm when lifting to general spin. */
export function* classLabels(
  domain: SpinDomain,
  norm?: Sign,
): Generator<ClassLabel, void, undefined> {
  const { minus } = quadraticSigns(BigInt(domain.residue));
  for (let rank = Math.floor(domain.dimension / 2); rank >= 0; rank--) {
    for (const { oppositeSize, coordinates: list, order } of orbitProfiles(rank)) {
      for (const coordinates of markOrbits(list, minus)) {
        for (const opposite of integerPartitions(oppositeSize)) {
          const spectrum = freeSpectrum(coordinates, opposite, order, domain.residue);
          yield* projections(domain, rank, spectrum, norm);
        }
      }
    }
  }
}
