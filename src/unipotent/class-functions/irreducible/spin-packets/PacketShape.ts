import { checkDiagonalCocycle } from '../spin-central/ReturnAction.js';
import { twoRunnerData } from '../../../type-a/UnitaryPartitions.js';
import { quadraticColumn } from '../quadratic/QuadraticPoint.js';
import { primaryBlockSize } from '../../catalogs/PrimaryProfiles.js';
import type { SignedJordanCycle } from '../../symbolic/ConstrainedExpressionTypes.js';
import { evenJordanLabels } from '../../symbolic/orthogonal/EvenOrthogonalJordanLabels.js';
import { immutableElement } from '../../symbolic/SymbolicElementArithmetic.js';
import type { SymbolicElement } from '../../symbolic/SymbolicElementTypes.js';
import type { SpinPacketPoint } from '../assembly/SpinPacket.js';
import { mixedShape, type MixedSeries } from '../mixed/MixedSpinOrder.js';
import type { MixedComparisons } from '../mixed/MixedSpinLocal.js';
import type { MixedSpinPosition } from '../mixed/MixedSpinTypes.js';
import { returnBlock } from '../ordinary-return/ReturnPoint.js';
import {
  returnFrame,
  returnShape,
  type ReturnShape,
} from '../orthogonal-return/OrthogonalReturnOrder.js';
import type { OrthogonalReturnParameter } from '../orthogonal-return/OrthogonalReturnTypes.js';
import type { PairedSpinTransport } from '../paired/PairedSpinTypes.js';
import {
  checkedResidue,
  checkedSign,
  markedProjection,
  quadraticSigns,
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

/** Symbolic vector class in the signed Cayley frame. The primitive
 * determinants give the connected columns in the default proper frame. */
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
  /** Use only for positions without an intrinsic reference. */
  readonly comparisons?: MixedComparisons<Start>;
  /** Resolve the proper pullback only when the two Ω classes need a choice. */
  pullbackSpinor?(): Sign;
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

/** Positive-covering series with fixed factors. Its ordinary sums are already ordered. */
export interface VectorOrder extends MixedSeries {
  readonly form: 'split' | 'nonsplit';
  readonly lambda: readonly number[];
  readonly matching: Sign;
  readonly pairing: Sign;
  readonly forks: boolean;
  readonly volume: 0;
}

interface PacketExtension {
  readonly freeRank: number;
  readonly coveringSign: Sign;
  readonly matching: Sign | undefined;
}

/** The fixed-symbol interface requires a positive-rank quadratic factor. */
export function packetShape(label: FaithfulSpinPacketLabel, residue: SpinFieldResidue): PacketShape;
/** The signed interface also admits a pure GL/U spectrum on either cover. */
export function packetShape(
  label: FaithfulSpinPacketLabel,
  residue: SpinFieldResidue,
  extension: PacketExtension,
): PacketShape | VectorOrder;
export function packetShape(
  label: FaithfulSpinPacketLabel,
  residue: SpinFieldResidue,
  extension?: PacketExtension,
): PacketShape | VectorOrder {
  const branch = checkedResidue(residue);
  if ('blocks' in label || 'multiplier' in label) {
    throw new RangeError(
      'Use the marked four-set coordinates and a covering sign in a formal packet',
    );
  }
  const frame = returnFrame(label, extension);
  const { symbol, lambda, a, domain } = frame;
  const { coveringSign } = domain;
  const matching = extension?.matching;
  if (coveringSign === 1 || symbol.defect % 2 !== 0) {
    checkDiagonalCocycle(label.diagonalCocycle, false);
  }
  if (coveringSign === 1 && label.volume !== undefined) {
    throw new RangeError('The positive covering sector has no volume lift coordinate');
  }

  if (coveringSign === 1 && symbol.rank > 0) {
    if (label.orientation !== undefined) {
      throw new RangeError('Use the relative matching for fixed vector factors');
    }
    let volume: Sign | undefined;
    if (a % 2 === 0) {
      volume = ((-1) ** (a / 2)) as Sign;
    }
    const shape = mixedShape(symbol, lambda, coveringSign, matching, volume);
    const signs = quadraticSigns(branch);
    let form: 'split' | 'nonsplit' = 'split';
    if (!shape.odd && shape.oddSlot && signs.minus === -1) {
      form = 'nonsplit';
    }
    return { ...shape, ...signs, domain, lambda, form, volume: 0 };
  }

  if (matching !== undefined) {
    throw new RangeError('Matching requires positive-covering relative forks');
  }
  if (symbol.defect % 2 === 0) {
    return returnShape(branch, label, true, frame);
  }
  if (label.orientation !== undefined || label.volume !== undefined) {
    throw new RangeError('Specify a volume or dual frame only in D');
  }
  return {
    ...twoRunnerData(lambda),
    ...quadraticSigns(branch),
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

function fixedColumn(
  block: SignedSpinFixed,
  name: string | undefined,
  order: ProjectionFrame,
  primary: PacketVector['primary'],
) {
  if (name === undefined) {
    const {
      orbit: { rank, unipotentLabel },
      form,
    } = returnBlock(block, order, primary);
    return { rank, unipotentLabel, form };
  }
  const {
    orbit: { rank },
    form,
  } = quadraticColumn(block, order.minus, name);
  return { rank, unipotentLabel: name, form };
}

/** The SO projection depends only on the frame and Witt signs. */
type ProjectionFrame = Pick<MixedSeries, 'odd' | 'minus' | 'two'> & {
  readonly domain: { readonly dimension: number };
  readonly determinant?: Sign;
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
    const { rank, unipotentLabel } = fixedColumn(
      plus,
      point.column?.plusOne,
      order,
      vector.primary,
    );
    const odd = {
      kind: 'odd-orthogonal' as const,
      stratum,
      cycles,
      plusOne: { rank, unipotentLabel },
    };
    if (minus === undefined) {
      return { vector: odd, lift };
    }
    const b = fixedColumn(minus, point.column?.minusOne, order, vector.primary);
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
  norm: Sign = 1,
): {
  readonly vector: PacketVector;
  readonly ordinary: FaithfulGSpinPoint;
  readonly orbits: readonly SpinPacketOrbit[];
} {
  checkedSign(point.spinor, 'Spinor mark');
  const lift = checkedSign(point.lift, 'Covering lift');
  // Splitting spectra have square determinant. Ordinary unsplit spectra
  // use the determinant of their actual vector space.
  const {
    fixed,
    free: orbits,
    dimension,
    orientation,
    primary,
  } = markedProjection(
    point.primary,
    point.orientation,
    {
      minus: order.minus,
      dimension: order.domain.dimension,
      determinant: order.determinant ?? 1,
      spinor: norm,
    },
    ({ degree, sign, element, quadratic }, _index, partition) => ({
      block: Object.freeze({
        degree,
        sign,
        element: immutableElement(element),
        quadratic,
        partition,
      }),
      quadratic,
    }),
  );
  const cycles = orbits.map((b) => ({
    length: b.degree,
    sign: b.sign,
    multiplicity: primaryBlockSize(b),
    element: b.element,
    unipotentPartition: b.partition,
  }));
  const vector = { primary, dimension, orientation, lift, minus: order.minus, two: order.two };
  const ordinary = projection(order, point, vector, fixed.get(1), fixed.get(-1), cycles);
  return { vector, ordinary, orbits };
}
