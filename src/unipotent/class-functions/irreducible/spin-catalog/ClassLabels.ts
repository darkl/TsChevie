import { comparePartitions } from '../../../classical/characters/ClassicalSymbols.js';
import { integerPartitions } from '../../../classical/characters/SymmetricCharacters.js';
import { orthogonalOrientations } from '../../symbolic/orthogonal/EvenOrthogonalJordanLabels.js';
import {
  orthogonalBlockChoices,
  orthogonalWittSign,
} from '../../symbolic/orthogonal/OrthogonalBlockClasses.js';
import { symbolicCycleElement } from '../../symbolic/signed-cycles/SignedCycleData.js';
import { elementProduct } from '../../symbolic/SymbolicElementArithmetic.js';
import { symbolicConstant } from '../../symbolic/SymbolicElements.js';
import { chainCounts } from '../signed/OrdinaryFlags.js';
import { quadraticSigns, spinPartitionSize } from '../signed/SignedSpinDomain.js';
import type { Sign, SignedSpinFixed } from '../signed/SignedSpinTypes.js';
import { rationalVolumes } from '../spin-central/SpinCentre.js';
import type { SpinFusionProjection } from '../spin-central/SpinClassTransport.js';
import type { SpinFieldResidue, SpinPacketOrbit } from '../spin-packets/PacketShape.js';
import type { SpinDomain, SpinForm } from './CatalogDomain.js';
import { coordinateLists, sameReturn, type SpinDualCoordinate } from './DualOrbits.js';

/** A primitive four-set with a marked eigenvalue. On exchanged returns
 * quadratic is taken on the single linear primary of degree 2d. */
export interface SpinClassCoordinate extends SpinDualCoordinate {
  readonly name: string;
  readonly quadratic: Sign;
}

const one = symbolicConstant(1);
const negative = symbolicConstant(-1);
const signs = [1, -1] as const;

/** For separate returns choose the square side if the two signs differ.
 * Otherwise put all square orbits before all nonsquare orbits of a type. */
export function* markOrbits(
  list: readonly SpinDualCoordinate[],
  minus: Sign,
): Generator<readonly SpinClassCoordinate[], void, undefined> {
  const marked: SpinClassCoordinate[] = [];
  function* visit(i: number): Generator<readonly SpinClassCoordinate[], void, undefined> {
    if (i === list.length) {
      yield marked.slice();
      return;
    }
    const c = list[i];
    const sameSign = c.sign * minus ** c.degree === 1;
    let choices: readonly Sign[] = signs;
    if (c.exchanged) {
      // y^(Q−s)=−1, so the (Q²−1)/2 power is (−1)^((Q+s)/2).
      choices = [(-c.sign * minus ** c.degree) as Sign];
    } else if (!sameSign) {
      choices = [1];
    } else if (i > 0 && sameReturn(c, marked[i - 1]) && marked[i - 1].quadratic === -1) {
      choices = [-1];
    }
    for (const quadratic of choices) {
      marked.push({ ...c, name: 'x' + (i + 1), quadratic });
      yield* visit(i + 1);
      marked.pop();
    }
  }
  yield* visit(0);
}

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
  residue: SpinFieldResidue,
): FreeSpectrum {
  const { minus } = quadraticSigns(BigInt(residue));
  const free: SpinPacketOrbit[] = [];
  let order = 0;
  let reversals = spinPartitionSize(opposite);
  if (opposite.length > 0) {
    const quadratic = ((-1) ** ((residue - minus) / 4)) as Sign;
    free.push({
      degree: 1,
      sign: minus,
      quadratic,
      element: symbolicCycleElement('i', 1, minus, one),
      partition: opposite,
    });
  }
  for (const { degree, sign, exchanged, name, first, second, quadratic } of coordinates) {
    if (exchanged) {
      const element = symbolicCycleElement(name, 2 * degree, 1, one);
      free.push({ degree: 2 * degree, sign: 1, quadratic, partition: first, element });
      if (sign === -1) {
        reversals += 2 * degree * spinPartitionSize(first);
      }
      continue;
    }
    if (order === 0) {
      order = comparePartitions(first, second);
    }
    const element = symbolicCycleElement(name, degree, sign, one);
    if (first.length > 0) {
      free.push({ degree, sign, quadratic, partition: first, element });
    }
    if (second.length > 0) {
      const other = elementProduct([negative, element]);
      const character = (quadratic * sign * minus ** degree) as Sign;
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

function* fixed(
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
  let form: SpinForm | undefined;
  if (dimension % 2 === 0) {
    form = 'split';
    if (determinant !== minus ** rank) {
      form = 'nonsplit';
    }
  }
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

function compareFixed(a: SignedSpinFixed | undefined, b: SignedSpinFixed | undefined): number {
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

function* projections(
  domain: SpinDomain,
  rank: number,
  spectrum: FreeSpectrum,
): Generator<ClassLabel, void, undefined> {
  const { dimension, form, residue } = domain;
  const { minus } = quadraticSigns(BigInt(residue));
  const { spinor, free, coordinates, orderFour, reversals } = spectrum;
  const volumes = rationalVolumes(dimension, form, residue);
  let target = 1;
  if (dimension % 2 === 0) {
    target = minus ** (dimension / 2) * (1 - 2 * Number(form === 'nonsplit'));
  }
  const positive = (target * orthogonalWittSign(free) * minus ** rank * spinor) as Sign;
  const remaining = dimension - 2 * rank;
  // On Ω the determinant on V− cancels the product of all free spinor signs.
  for (let m = 0; m <= remaining; m += 2) {
    for (const b of fixed(-1, m, spinor, minus)) {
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

/** Choose one marked vector spectrum per orbit under the rational centre. */
export function* classLabels(domain: SpinDomain): Generator<ClassLabel, void, undefined> {
  const { minus } = quadraticSigns(BigInt(domain.residue));
  for (let rank = Math.floor(domain.dimension / 2); rank >= 0; rank--) {
    for (let a = rank; a >= 0; a--) {
      for (const list of coordinateLists(rank - a)) {
        for (const coordinates of markOrbits(list, minus)) {
          for (const opposite of integerPartitions(a)) {
            yield* projections(domain, rank, freeSpectrum(coordinates, opposite, domain.residue));
          }
        }
      }
    }
  }
}
