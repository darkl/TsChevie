import { q } from '../../../../algebra/LaurentPolynomial.js';
import { integer, Rational } from '../../../../algebra/Rational.js';
import type { DeligneLusztigExpressionSpecialization } from '../../symbolic/ExpressionTypes.js';
import type {
  OrthogonalCharacterCoordinate,
  OrthogonalCharacterFactor,
} from '../orthogonal/OrthogonalCharacterTypes.js';
import { oppositeSlot, pairedSpectrum } from '../paired/PairedSpectrum.js';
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
  /** Defaults to −1. The positive sign is available on pure four-sets. */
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

export interface ExchangeSpectrum {
  readonly order: PacketShape;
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
  label: ExchangedSpinPacketLabel,
  residue: SpinFieldResidue,
): ExchangeSpectrum {
  const { blocks, coveringSign = -1, ...fixed } = label;
  checkedSign(coveringSign, 'Covering character');
  if (blocks.length === 0) {
    throw new RangeError('Supply at least one exchanged four-set');
  }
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
  const order = packetShape(fixed, residue, rank);
  if (coveringSign === 1 && (order.symbol.rank !== 0 || fixed.volume !== undefined)) {
    throw new RangeError(
      'The positive covering character uses pure type-A pairs without a volume lift',
    );
  }
  scalar *= order.minus ** Math.floor(gauss / 2);
  const condition = Object.freeze({
    kind: 'disjoint-four-sets' as const,
    multiplierExponent,
    coordinates: Object.freeze(coordinates),
  });
  return {
    order,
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
