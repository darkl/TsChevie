import { enumerationBudget } from '../../../../rootdata/semisimple/geometric/TorsionCoordinates.js';
import { ClassicalSymbol } from '../../../classical/characters/ClassicalSymbols.js';
import { twoRunnerData } from '../../../type-a/UnitaryPartitions.js';
import { quadraticColumn } from '../quadratic/QuadraticPoint.js';
import type { SignedJordanCycle } from '../../symbolic/ConstrainedExpressionTypes.js';
import { evenJordanLabels } from '../../symbolic/orthogonal/EvenOrthogonalJordanLabels.js';
import { immutableElement } from '../../symbolic/SymbolicElementArithmetic.js';
import type { SymbolicElement } from '../../symbolic/SymbolicElementTypes.js';
import type { SpinPacketPoint } from '../assembly/SpinPacket.js';
import type { MixedSeries } from '../mixed/MixedSpinOrder.js';
import type { MixedSpinPosition } from '../mixed/MixedSpinTypes.js';
import { returnBlock } from '../ordinary-return/ReturnPoint.js';
import { returnShape, type ReturnShape } from '../orthogonal-return/OrthogonalReturnOrder.js';
import type { OrthogonalReturnParameter } from '../orthogonal-return/OrthogonalReturnTypes.js';
import { pairedDimension } from '../paired/PairedSpectrum.js';
import type { PairedSpinTransport } from '../paired/PairedSpinTypes.js';
import {
  checkedSign,
  fixedDeterminant,
  quadraticSigns,
  signedOrientation,
  spinPartition,
  spinPartitionSize,
} from '../signed/SignedSpinDomain.js';
import type { Sign, SignedSpinFixed, SignedSpinFree } from '../signed/SignedSpinTypes.js';
import type { SpinLiftShape } from '../spin/SpinEvaluation.js';
import type { FaithfulGSpinPoint } from '../spin-expressions/FaithfulGSpinCharacter.js';

/** One odd field-size branch, retaining κ(−1), κ(2) and the order-four volume. */
export type SpinFieldResidue = 1 | 3 | 5 | 7;

/** A positive-rank c²=μ symbol with optional x²=−μ partition.
 * The scalar normalization m=1 selects the side μ/2+1/4 in turns. */
export type FaithfulSpinPacketLabel = Omit<OrthogonalReturnParameter, 'multiplier' | 'blocks'>;

/** A marked reciprocal class orbit. The quadratic character is taken in
 * the cyclic group of order q^degree−sign, including on unitary returns. */
export interface SpinPacketOrbit extends Omit<SignedSpinFree, 'phase'> {
  readonly element: SymbolicElement;
  readonly quadratic: Sign;
}

/** One start on a labelled two-block cycle. On a free primary it is
 * F^power(z) or its inverse. Fixed eigenvalues have a single start. */
export interface SpinPacketStart {
  readonly block: number;
  readonly primary: number;
  readonly power: number;
  readonly inverse: boolean;
}

/** Symbolic vector class in the signed Cayley frame. Type B uses the
 * native SO columns on occupied fixed spaces. Type D derives them from the signs. */
export interface FaithfulSpinPacketPoint<Start = SpinPacketStart>
  extends Pick<
    SpinPacketPoint,
    | 'orientation'
    | 'spinor'
    | 'lift'
    | 'column'
    | 'conjugateLift'
    | 'conjugateSpinor'
    | 'transport'
    | 'complete'
    | 'completeVacuum'
  > {
  readonly primary: readonly (SignedSpinFixed | SpinPacketOrbit)[];
  /** Supply tuple transport when one common sign does not specify the regular comparisons. */
  transportTuple?(tuple: MixedSpinPosition<Start>): PairedSpinTransport;
}

interface OddShape extends MixedSeries {
  readonly odd: true;
  readonly lambda: readonly number[];
  readonly form: 'split';
  readonly equal: true;
}

export type PacketShape = OddShape | ReturnShape;
export interface PacketVector extends SpinLiftShape {
  readonly primary: FaithfulSpinPacketPoint['primary'];
}

/** Separate the two return types before expanding any torus characters. */
export function packetShape(
  label: FaithfulSpinPacketLabel,
  residue: SpinFieldResidue,
  extraRank: number = 0,
  selfOpposite: boolean = false,
): PacketShape {
  if (![1, 3, 5, 7].includes(residue)) {
    throw new RangeError('Use an odd residue modulo 8');
  }
  if ('blocks' in label || 'multiplier' in label) {
    throw new RangeError('Use only the c and x slots in a formal faithful Spin packet');
  }
  const symbol = new ClassicalSymbol(label.symbol);
  if (!selfOpposite && symbol.rank === 0 && extraRank > 0 && (label.exceptional?.length ?? 0) > 0) {
    throw new RangeError('A mixed order-four slot requires a positive quadratic return rank');
  }
  if (symbol.defect % 2 === 0) {
    return returnShape(BigInt(residue), label, true, extraRank, selfOpposite);
  }
  if (
    (!selfOpposite && symbol.rank + extraRank < 1) ||
    label.orientation !== undefined ||
    label.volume !== undefined
  ) {
    throw new RangeError(
      'Use a positive return rank in B and specify a volume or dual frame only in D',
    );
  }
  const lambda = Object.freeze([...(label.exceptional ?? [])]);
  const a = spinPartitionSize(lambda);
  const domain = {
    coveringSign: -1 as const,
    maximumTerms: enumerationBudget(label.maximumTerms ?? 100000, 'maximumTerms'),
    dimension: pairedDimension([], a, symbol.rank + extraRank, true),
  };
  return {
    ...twoRunnerData(lambda),
    ...quadraticSigns(BigInt(residue)),
    symbol,
    domain,
    firstIndex: symbol.defect,
    fixedDefect: true,
    odd: true,
    oddSlot: a % 2 !== 0,
    delta: 1,
    form: 'split',
    lambda,
    equal: true,
  };
}

function fixedColumn(block: SignedSpinFixed, name: string | undefined, minus: Sign) {
  if (name === undefined) {
    throw new RangeError('Supply the native connected column for each fixed space in B');
  }
  const {
    orbit: { rank },
    form,
  } = quadraticColumn(block, minus, name);
  return { rank, unipotentLabel: name, form };
}

/** The SO projection depends only on the frame and Witt signs. */
type ProjectionFrame = Pick<MixedSeries, 'odd' | 'minus' | 'two' | 'domain'> & {
  readonly volume?: 0 | 1;
};

function projection(
  order: ProjectionFrame,
  point: Omit<FaithfulSpinPacketPoint, 'transportTuple'>,
  vector: PacketVector,
  plus: SignedSpinFixed | undefined,
  minus: SignedSpinFixed | undefined,
  cycles: readonly SignedJordanCycle[],
): FaithfulGSpinPoint {
  const { lift, orientation } = vector;
  const stratum = 'semisimple-cycles' as const;
  if (order.odd) {
    if (plus === undefined || (minus === undefined && point.column?.minusOne !== undefined)) {
      throw new RangeError('Supply the occupied fixed spaces of the odd vector class');
    }
    const { rank, unipotentLabel } = fixedColumn(plus, point.column?.plusOne, order.minus);
    const odd = {
      kind: 'odd-orthogonal' as const,
      stratum,
      cycles,
      plusOne: { rank, unipotentLabel },
    };
    if (minus === undefined) {
      return { vector: odd, lift };
    }
    const b = fixedColumn(minus, point.column?.minusOne, order.minus);
    if (b.form === undefined) {
      throw new Error('Missing negative Witt form');
    }
    return { vector: { ...odd, minusOne: { ...b, form: b.form } }, lift };
  }
  const positive = plus && returnBlock(plus, order);
  const negative = minus && returnBlock(minus, order);
  const { chosen, connectedLabels } = evenJordanLabels(positive, negative, orientation);
  const labels = point.column;
  if (
    labels !== undefined &&
    !connectedLabels.some((c) => c.plusOne === labels.plusOne && c.minusOne === labels.minusOne)
  ) {
    throw new RangeError('The SO columns disagree with the marked Cayley class');
  }
  let ordinaryLift = lift;
  if (order.volume === 1 && minus !== undefined) {
    ordinaryLift = -lift as Sign;
  }
  return {
    vector: { kind: 'even-orthogonal', stratum, cycles, orientation, ...chosen },
    lift: ordinaryLift,
  };
}

/** Build both class frames, checking the determinant and spinor character before support. */
export function packetPoint(
  order: ProjectionFrame,
  point: Omit<FaithfulSpinPacketPoint, 'transportTuple'>,
): {
  readonly vector: PacketVector;
  readonly ordinary: FaithfulGSpinPoint;
  readonly orbits: readonly SpinPacketOrbit[];
} {
  checkedSign(point.spinor, 'Spinor mark');
  const lift = checkedSign(point.lift, 'Covering lift');
  const fixed = new Map<Sign, SignedSpinFixed>();
  const orbits: SpinPacketOrbit[] = [];
  const cycles: SignedJordanCycle[] = [];
  let spinor = 1,
    dimension = 0;
  const primary = point.primary.map((b) => {
    const { partition, size } = spinPartition(b.partition);
    if ('eigenvalue' in b) {
      const determinant = fixedDeterminant(b);
      if (fixed.has(b.eigenvalue) || size % 2 !== Number(order.odd && b.eigenvalue === 1)) {
        throw new RangeError('Use one fixed block of the required parity per occupied eigenvalue');
      }
      const block = Object.freeze({ ...b, partition, signs: Object.freeze([...b.signs]) });
      fixed.set(b.eigenvalue, block);
      dimension += size;
      if (b.eigenvalue === -1) {
        spinor *= determinant;
      }
      return block;
    }
    const { degree, sign } = b;
    if (!Number.isSafeInteger(degree) || degree < 1) {
      throw new RangeError('A reciprocal orbit requires a positive trace degree');
    }
    checkedSign(sign, 'Return sign');
    const quadratic = checkedSign(b.quadratic, 'Quadratic character of the primary');
    const element = immutableElement(b.element);
    const block = Object.freeze({ degree, sign, element, partition, quadratic });
    cycles.push({
      length: degree,
      sign,
      multiplicity: size,
      element,
      unipotentPartition: partition,
    });
    orbits.push(block);
    dimension += 2 * degree * size;
    spinor *= quadratic ** size;
    return block;
  });
  if (dimension !== order.domain.dimension || spinor !== 1) {
    throw new RangeError(
      'The class must have the specified dimension and lie in the spinor kernel',
    );
  }
  const orientation = signedOrientation(primary, point.orientation);
  const vector = {
    primary: Object.freeze(primary),
    dimension,
    orientation,
    lift,
    minus: order.minus,
    two: order.two,
  };
  const ordinary = projection(order, point, vector, fixed.get(1), fixed.get(-1), cycles);
  return { vector, ordinary, orbits: Object.freeze(orbits) };
}
