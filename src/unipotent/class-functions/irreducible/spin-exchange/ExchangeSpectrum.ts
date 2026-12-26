import { enumerationBudget } from '../../../../rootdata/semisimple/geometric/TorsionCoordinates.js';
import { ClassicalSymbol } from '../../../classical/characters/ClassicalSymbols.js';
import { mixedShape, type MixedSeries } from '../mixed/MixedSpinOrder.js';
import type { StaircaseSpinTuple } from '../staircase/StaircaseSpinCharacter.js';
import type {
  DominoSpinClass,
  DominoSpinCycle,
  DominoSpinTwist,
} from '../domino/DominoSpinTypes.js';
import { q } from '../../../../algebra/LaurentPolynomial.js';
import { integer, Rational } from '../../../../algebra/Rational.js';
import type { DeligneLusztigExpressionSpecialization } from '../../symbolic/ExpressionTypes.js';
import type {
  OrthogonalCharacterCoordinate,
  OrthogonalCharacterFactor,
} from '../orthogonal/OrthogonalCharacterTypes.js';
import { oppositeSlot, pairedDimension, pairedSpectrum } from '../paired/PairedSpectrum.js';
import { pairedCharacters } from '../paired/PairedDomain.js';
import type {
  PairedSpinClass,
  PairedSpinCut,
  PairedSpinSource,
  PairedSpinTransport,
} from '../paired/PairedSpinTypes.js';
import {
  checkedSign,
  quadraticSigns,
  spinPartition,
  spinPartitionSize,
} from '../signed/SignedSpinDomain.js';
import type { Sign } from '../signed/SignedSpinTypes.js';
import {
  packetShape,
  type FaithfulSpinPacketLabel,
  type FaithfulSpinPacketPoint,
  type PacketShape,
  type SpinFieldResidue,
  type SpinPacketStart,
} from '../spin-packets/PacketShape.js';

/** One orbit of {x,−x,μ/x,−μ/x}. After degree steps Frobenius takes x
 * to x (linear) or μ/x (unitary), negated exactly when exchanged. */
export interface ExchangedSpinBlock extends OrthogonalCharacterFactor {
  readonly exchanged: boolean;
  /** Square class of the additive character over the return field. Defaults to +1. */
  readonly additiveCharacterSquareClass?: Sign;
}

/** Matched free orbits and optional quadratic returns. Use [[0],[]] in B
 * and [[],[]] in D for a purely type-A spectrum. */
export interface ExchangedSpinPacketLabel extends FaithfulSpinPacketLabel {
  readonly blocks: readonly ExchangedSpinBlock[];
  /** Defaults to −1. Use +1 for the sector trivial on the covering kernel. */
  readonly coveringSign?: Sign;
}

/** A primary for the compressed determinant. The relative orbit has
 * length degree over the block field and multiplicity size. */
export interface ExchangedSpinStart extends SpinPacketStart {
  readonly degree: number;
  readonly size: number;
}

/** Supplied transports in the actual separating Levi and target class frames. */
export interface ExchangedSpinPacketPoint extends FaithfulSpinPacketPoint<ExchangedSpinStart> {
  /** Square class of the determinant cut in the specified compressed source. */
  cut(tuple: PairedSpinCut<ExchangedSpinStart>): Sign;
  /** Pure type-A pairs use the completed flags and both possible covering lifts. */
  readonly free?: {
    /** Compare the regular source in each primary and each covering lift. */
    transport(tuple: PairedSpinSource<ExchangedSpinStart>): PairedSpinTransport;
    readonly complete: PairedSpinClass['complete'];
  };
}

/** A marked splitting restriction. Use the empty symbol of the chosen type
 * when the spectrum consists of GL and unitary factors alone. */
export interface SignedSpinPacketLabel extends Omit<ExchangedSpinPacketLabel, 'blocks'> {
  readonly blocks?: readonly ExchangedSpinBlock[];
  /** Relative fork frame on a positive-covering D pair. */
  readonly matching?: Sign;
  /** Lift at the lengthened mixed reference for an isolated staircase core. */
  readonly referenceLift?: Sign;
  /** Product of the pinned additive square classes in the minimal-core formula. */
  readonly additiveScaleProduct?: Sign;
}

/** A labelled placement of a minimal-core Weyl word. Block indices on
 * the starts refer to the word's cycles. Each cycle names its free orbit. */
export interface SpinDominoPosition {
  readonly twist: Omit<DominoSpinTwist, 'cycles'> & {
    readonly cycles: readonly Omit<DominoSpinCycle, 'weight'>[];
  };
  readonly primaries: readonly ExchangedSpinStart[];
  readonly opposite: boolean;
}

/** Cayley and transport marks for signed rows, with the pinned and staircase
 * conventions of the self-opposite slot distinguished from the mixed Levi. */
export interface SignedSpinPacketPoint extends Omit<ExchangedSpinPacketPoint, 'cut'> {
  /** Determinant cuts on free factors in the compressed Levi. */
  cut?: ExchangedSpinPacketPoint['cut'];
  /** Local comparisons in the fixed-Weyl formula for the empty or one-box core. */
  readonly domino?: {
    readonly complete: DominoSpinClass['complete'];
    /** Compare each mixed central position with the pinned regular frame. */
    transport?(position: SpinDominoPosition): PairedSpinTransport;
  };
  /** Local comparison for an isolated staircase, overriding the common transport. */
  staircaseTransport?(tuple: StaircaseSpinTuple<ExchangedSpinStart>): Sign;
}

/** With Q=q^degree, m=(1−coveringSign)/2 and δ=(1−sign)/2 the marked
 * logarithm is (k+δm/(q−1)+exchanged/2)/(Q−sign) in turns. */
export interface ExchangedSpinCoordinate extends OrthogonalCharacterCoordinate {
  readonly exchanged: boolean;
  readonly partition: readonly number[];
}

/** One signed Frobenius orbit of four-sets per coordinate, of full length
 * and pairwise disjoint, including after taking negatives and μ-reciprocals. */
export interface ExchangedSpinCondition {
  readonly kind: 'disjoint-four-sets';
  readonly multiplierExponent: 0 | 1;
  readonly coordinates: readonly ExchangedSpinCoordinate[];
}

export interface ExchangeRow
  extends ExchangedSpinCoordinate,
    Pick<ReturnType<typeof pairedCharacters>, 'character' | 'smaller'> {
  readonly size: number;
  readonly fieldModuloFour: bigint;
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

function signedOrder(
  label: FaithfulSpinPacketLabel,
  rank: number,
  residue: SpinFieldResidue,
  covering: Sign,
  matching?: Sign,
): PacketShape | VectorOrder {
  const symbol = new ClassicalSymbol(label.symbol);
  const lambda = Object.freeze([...(label.exceptional ?? [])]);
  const size = spinPartitionSize(lambda);
  const selfOpposite = symbol.rank === 0 && size > 0;
  if (covering === 1 && label.volume !== undefined) {
    throw new RangeError('The positive covering sector has no volume lift coordinate');
  }
  if (covering === -1 || symbol.rank === 0) {
    if (matching !== undefined) {
      throw new RangeError('Matching requires positive-covering relative forks');
    }
    return packetShape(label, residue, rank, selfOpposite);
  }
  if (![1, 3, 5, 7].includes(residue) || label.orientation !== undefined) {
    throw new RangeError(
      'Use an odd residue modulo 8 and the relative matching for fixed vector factors',
    );
  }
  const signs = quadraticSigns(BigInt(residue));
  let volume: Sign | undefined;
  if (size % 2 === 0) {
    volume = ((-1) ** (size / 2)) as Sign;
  }
  const shape = mixedShape(symbol, lambda, covering, matching, volume);
  let form: 'split' | 'nonsplit' = 'split';
  if (!shape.odd && shape.oddSlot && signs.minus === -1) {
    form = 'nonsplit';
  }
  const dimension = pairedDimension([], size, symbol.rank + rank, shape.odd);
  const maximumTerms = enumerationBudget(label.maximumTerms ?? 100000, 'maximumTerms');
  return {
    ...shape,
    ...signs,
    domain: { dimension, maximumTerms, coveringSign: covering },
    lambda,
    form,
    volume: 0,
  };
}

export interface ExchangeSpectrum {
  readonly referenceLift: Sign;
  readonly additiveScaleProduct: Sign;
  readonly order: PacketShape | VectorOrder;
  readonly rows: readonly ExchangeRow[];
  readonly residue: SpinFieldResidue;
  readonly coveringSign: Sign;
  readonly condition: ExchangedSpinCondition;
  readonly frame: Sign;
  readonly volume: Sign;
  readonly scalar: Sign;
  readonly absoluteGauss: boolean;
}

/** Normalize the covering lift, ordinary frame and absolute-trace powers once per spectrum. */
export function exchangeSpectrum(
  label: SignedSpinPacketLabel,
  residue: SpinFieldResidue,
): ExchangeSpectrum {
  const {
    blocks = [],
    coveringSign = -1,
    matching,
    referenceLift,
    additiveScaleProduct,
    ...fixed
  } = label;
  checkedSign(coveringSign, 'Covering character');
  let multiplierExponent: 0 | 1 = 0;
  if (coveringSign === -1) {
    multiplierExponent = 1;
  }
  const names = new Set<string>();
  const coordinates: ExchangedSpinCoordinate[] = [];
  let rank = 0,
    volume = 1,
    frame = 1,
    scalar = 1,
    gauss = 0;
  const rows = blocks.map((b) => {
    const { degree, sign, character: name, exchanged } = b;
    if (!Number.isSafeInteger(degree) || degree < 1 || typeof exchanged !== 'boolean') {
      throw new RangeError('Supply a positive return degree and a Frobenius exchange bit');
    }
    if (typeof name !== 'string' || name.length === 0 || names.has(name)) {
      throw new RangeError('Use a separate character coordinate for each four-set');
    }
    names.add(name);
    checkedSign(sign, 'Return sign');
    const { partition, size } = spinPartition(b.partition);
    const scale = checkedSign(b.additiveCharacterSquareClass ?? 1, 'Additive scale');
    const coordinate = Object.freeze({
      name,
      degree,
      sign,
      exchanged,
      partition,
      modulus: q.pow(degree).sub(sign),
    });
    coordinates.push(coordinate);
    rank += degree * size;
    if (sign === -1 && exchanged) {
      frame *= (-1) ** (degree * size);
    }
    // Reduce the exponent of freeVolume modulo two before choosing k.
    const mod4 = 1 + ((residue % 4) - 1) * (degree % 2);
    volume *=
      (-1) ** ((Number(exchanged) - multiplierExponent * degree + (mod4 - sign) / 2) * size);
    let power = size;
    if (sign === -1) {
      scalar *= (-1) ** size;
      power %= 2;
    }
    // Hasse–Davenport over F_Q. Square pairs of the remaining normalized
    // ground-field Gauss sums give κ(−1).
    scalar *= scale ** power * (-1) ** ((degree - 1) * power);
    gauss += degree * power;
    return {
      ...coordinate,
      size,
      fieldModuloFour: BigInt(mod4),
      ...pairedCharacters(partition, exchanged),
    };
  });
  const order = signedOrder(fixed, rank, residue, coveringSign, matching);
  const isolated = order.symbol.rank === 0 && order.lambda.length > 0;
  if (referenceLift !== undefined && (!isolated || order.core < 2)) {
    throw new RangeError('Use a reference lift only for a staircase of height at least two');
  }
  if (additiveScaleProduct !== undefined && (!isolated || order.core >= 2)) {
    throw new RangeError('Use the pinned scale product only with a minimal self-opposite core');
  }
  if (
    isolated &&
    order.core < 2 &&
    blocks.some((b) => b.additiveCharacterSquareClass !== undefined)
  ) {
    throw new RangeError('Use additiveScaleProduct for the full pinned Weyl word');
  }
  scalar *= order.minus ** Math.floor(gauss / 2);
  const condition = Object.freeze({
    kind: 'disjoint-four-sets' as const,
    multiplierExponent,
    coordinates: Object.freeze(coordinates),
  });
  return {
    order,
    referenceLift: checkedSign(referenceLift ?? 1, 'Reference lift'),
    additiveScaleProduct: checkedSign(additiveScaleProduct ?? 1, 'Additive scale product'),
    rows,
    residue,
    coveringSign,
    condition,
    frame: frame as Sign,
    volume: volume as Sign,
    scalar: scalar as Sign,
    absoluteGauss: gauss % 2 === 1,
  };
}

/** Resolve k only at specialization. Validate the entire dual orbit even on zero support. */
export function exchangeResidues(
  spectrum: ExchangeSpectrum,
  field: bigint,
  input: DeligneLusztigExpressionSpecialization['character'],
): readonly bigint[] {
  const { rows, order, condition } = spectrum;
  if (input !== undefined && input.length !== rows.length) {
    throw new RangeError('Supply one character residue per four-set');
  }
  const multiplier = new Rational(condition.multiplierExponent, field - 1n);
  const residues: bigint[] = [];
  const blocks = rows.map(({ degree, sign, exchanged, partition }, i) => {
    const modulus = field ** BigInt(degree) - BigInt(sign);
    const k = ((integer(input?.[i] ?? 0) % modulus) + modulus) % modulus;
    residues.push(k);
    let numerator = new Rational(k);
    if (exchanged) {
      numerator = numerator.add(new Rational(1, 2));
    }
    if (sign === -1) {
      numerator = numerator.add(multiplier);
    }
    return { degree, sign, partition, phase: numerator.div(modulus) };
  });
  pairedSpectrum(
    field,
    { dimension: order.domain.dimension, multiplier, blocks },
    { ...oppositeSlot(multiplier, order.lambda), fixedRank: order.symbol.rank },
  );
  return residues;
}
