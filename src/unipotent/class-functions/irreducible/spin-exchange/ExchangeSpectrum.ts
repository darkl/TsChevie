import type { StaircaseSpinTuple } from '../staircase/StaircaseSpinCharacter.js';
import type {
  DominoSpinClass,
  DominoSpinCycle,
  DominoSpinTwist,
} from '../domino/DominoSpinTypes.js';
import { q, ONE, ZERO, type LaurentPolynomial } from '../../../../algebra/LaurentPolynomial.js';
import { packetFactors } from '../spin-packets/PacketOrdinary.js';
import { integer, Rational } from '../../../../algebra/Rational.js';
import type { DeligneLusztigExpressionSpecialization } from '../../symbolic/ExpressionTypes.js';
import type {
  OrthogonalCharacterCoordinate,
  OrthogonalCharacterFactor,
} from '../orthogonal/OrthogonalCharacterTypes.js';
import { fourSetPhase, oppositeSlot, pairedSpectrum } from '../paired/PairedSpectrum.js';
import type { ExchangedSpinStart } from '../spin-packets/PacketAssignments.js';
import { pairedCharacters } from '../paired/PairedDomain.js';
import type {
  PairedSpinClass,
  PairedSpinCut,
  PairedSpinSource,
  PairedSpinTransport,
} from '../paired/PairedSpinTypes.js';
import { checkedSign, spinPartition } from '../signed/SignedSpinDomain.js';
import type { Sign } from '../signed/SignedSpinTypes.js';
import {
  packetShape,
  type FaithfulSpinPacketLabel,
  type FaithfulSpinPacketPoint,
  type PacketShape,
  type VectorOrder,
  type SpinFieldResidue,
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

/** Supplied transports in the actual separating Levi and target class frames. */
export interface ExchangedSpinPacketPoint extends FaithfulSpinPacketPoint<ExchangedSpinStart> {
  /** Square class of the determinant cut in the specified compressed source. */
  cut(tuple: PairedSpinCut<ExchangedSpinStart>): Sign;
  /** Pure type-A pairs use the completed flags and both possible covering lifts. */
  readonly free?: {
    /** Compare the regular source in each primary and each covering lift. */
    transport(tuple: PairedSpinSource<ExchangedSpinStart>, end?: Sign): PairedSpinTransport;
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
    transport?(position: SpinDominoPosition, end?: Sign): PairedSpinTransport;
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
  readonly fieldOrder: LaurentPolynomial;
  /** The multiplier exponent times the norm polynomial (Q−1)/(q−1). */
  readonly multiplierNorm: LaurentPolynomial;
  /** Twice the constant part of the signed determinant weight. */
  readonly twiceOffset: LaurentPolynomial;
}

export interface FourSetWeight {
  readonly coordinate: number;
  readonly slope: LaurentPolynomial;
  readonly twiceConstant: LaurentPolynomial;
}

/** The norm polynomial on a return of degree d, times the normalized
 * multiplier exponent. The vector sector has zero multiplier shift. */
export function fourSetPowers(
  degree: number,
  exponent: number,
): Pick<ExchangeRow, 'fieldOrder' | 'multiplierNorm'> {
  const fieldOrder = q.pow(degree);
  let multiplierNorm = ZERO;
  if (exponent !== 0) {
    multiplierNorm = fieldOrder.sub(1).divExact(q.sub(1)).mul(exponent);
  }
  return { fieldOrder, multiplierNorm };
}

// Each ordinary factor carries an affine weight on one four-set.
// Separate returns give k,k+(Q−ε)/2. An exchanged 2e-cycle gives
// (Q+ε)(k+1/2)+δmR, with R=(Q−1)/(q−1).
export function ordinaryFourSetChart(
  rows: readonly (Pick<
    ExchangeRow,
    'degree' | 'sign' | 'partition' | 'exchanged' | 'fieldOrder' | 'multiplierNorm' | 'modulus'
  > & { readonly second?: readonly number[] })[],
): {
  readonly free: readonly OrthogonalCharacterFactor[];
  readonly weights: readonly FourSetWeight[];
} {
  const free: OrthogonalCharacterFactor[] = [];
  const weights: FourSetWeight[] = [];
  for (const [coordinate, row] of rows.entries()) {
    const { degree, sign, partition, exchanged, fieldOrder, multiplierNorm } = row;
    function add(
      e: number,
      epsilon: Sign,
      slope: LaurentPolynomial,
      twiceConstant: LaurentPolynomial,
      side: readonly number[] = partition,
    ): void {
      if (side.length === 0) {
        return;
      }
      free.push({ degree: e, sign: epsilon, partition: side, character: 'f' + free.length });
      weights.push({ coordinate, slope, twiceConstant });
    }
    if (exchanged) {
      const slope = fieldOrder.add(sign);
      add(2 * degree, 1, slope, slope.add(multiplierNorm.mul(1 - sign)));
    } else {
      add(degree, sign, ONE, ZERO);
      add(degree, sign, ONE, row.modulus, row.second);
    }
  }
  return { free, weights };
}

export interface ExchangeSpectrum {
  readonly factors: readonly OrthogonalCharacterFactor[];
  readonly weights: readonly FourSetWeight[];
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
    const { fieldOrder, multiplierNorm } = fourSetPowers(degree, multiplierExponent);
    const modulus = fieldOrder.sub(sign);
    const twiceOffset = modulus.add(multiplierNorm.sub(Number(exchanged)).mul(-2 * sign));
    const coordinate = Object.freeze({
      name,
      degree,
      sign,
      exchanged,
      partition,
      modulus,
    });
    coordinates.push(coordinate);
    rank += degree * size;
    if (sign === -1 && exchanged) {
      frame *= (-1) ** (degree * size);
    }
    // At −1 the slope 2ε contributes trivially. The parity of
    // the remaining integral weight depends only on q modulo four.
    const mod4 = 1 + ((residue % 4) - 1) * (degree % 2);
    const parity = (twiceOffset.evaluate(residue).toBigInt() / 2n) % 2n;
    if (parity !== 0n && size % 2 !== 0) {
      volume = -volume;
    }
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
      fieldOrder,
      multiplierNorm,
      twiceOffset,
      fieldModuloFour: BigInt(mod4),
      ...pairedCharacters(partition, exchanged),
    };
  });
  const order = packetShape(fixed, residue, { freeRank: rank, coveringSign, matching });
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
  const { free, weights } = ordinaryFourSetChart(rows);
  return {
    order,
    factors: packetFactors(order, free),
    weights,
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
  const blocks = rows.map(({ degree, sign, exchanged, partition, modulus: polynomial }, i) => {
    const modulus = polynomial.evaluate(field).toBigInt();
    const k = ((integer(input?.[i] ?? 0) % modulus) + modulus) % modulus;
    residues.push(k);
    return {
      degree,
      sign,
      partition,
      phase: fourSetPhase(k, modulus, multiplier, sign, exchanged),
    };
  });
  pairedSpectrum(
    field,
    { dimension: order.domain.dimension, multiplier, blocks },
    { ...oppositeSlot(multiplier, order.lambda), fixedRank: order.symbol.rank },
  );
  return residues;
}
