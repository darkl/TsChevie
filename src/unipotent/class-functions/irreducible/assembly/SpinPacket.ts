import { CyclotomicHalfPolynomial as Polynomial } from '../../../../algebra/CyclotomicHalfPolynomial.js';
import { CyclotomicNumber } from '../../../../algebra/CyclotomicNumber.js';
import { Rational } from '../../../../algebra/Rational.js';
import { finiteField } from '../../../FiniteField.js';
import { ClassicalSymbol } from '../../../classical/characters/ClassicalSymbols.js';
import { twoRunnerData } from '../../../type-a/UnitaryPartitions.js';
import { dominoSpinCharacter, pairedSumValue } from '../domino/DominoSpinCharacter.js';
import type { DominoSpinClass, DominoSpinColumn } from '../domino/DominoSpinTypes.js';
import { halfSpinVector } from '../half-spin/HalfSpinPositions.js';
import type { HalfSpinPoint } from '../half-spin/HalfSpinTypes.js';
import { mixedSpinCharacter } from '../mixed/MixedSpinCharacter.js';
import type { MixedSpinParameter } from '../mixed/MixedSpinTypes.js';
import { orthogonalSpinReturn } from '../orthogonal-return/OrthogonalReturn.js';
import type {
  OrthogonalReturnPoint,
  OrthogonalReturnParameter,
} from '../orthogonal-return/OrthogonalReturnTypes.js';
import { oppositeSlot, pairedDimension } from '../paired/PairedSpectrum.js';
import { pairedDomain, freeVolumeAt } from '../paired/PairedDomain.js';
import { pairedRows, pairedTrace } from '../paired/PairedSpinCharacter.js';
import type { PairedSpinClass } from '../paired/PairedSpinTypes.js';
import { spinPartitionSize } from '../signed/SignedSpinDomain.js';
import type { Sign } from '../signed/SignedSpinTypes.js';
import { spinLift } from '../spin/SpinEvaluation.js';
import { checkDiagonalCocycle } from '../spin-central/ReturnAction.js';
import {
  halfSpinKernel,
  spinCentre,
  type SpinCentralCharacter,
} from '../spin-central/SpinCentre.js';
import { graphCentre, negatorSign, singlePairCentre } from '../spin-central/SpinOrbits.js';
import {
  staircaseSpinCharacter,
  type StaircaseSpinPoint,
} from '../staircase/StaircaseSpinCharacter.js';
import {
  generalSpinCharacter,
  type GeneralSpinParameter,
  type GeneralSpinPoint,
} from './GeneralSpinCharacter.js';

/** A negation-stable spectrum with a chosen tensor involution. */
export interface SpinPairedLabel
  extends Omit<MixedSpinParameter, 'exceptional'>,
    Pick<OrthogonalReturnParameter, 'diagonalCocycle'> {
  readonly kind: 'paired';
  /** Partition on x²=−μ. The marked side has phase μ/2+1/4 in turns. */
  readonly exceptional?: readonly number[];
  /** Frame of the quadratic orthogonal return or end of an even type A selection. */
  readonly orientation?: Sign;
  /** Volume coordinate at a nonsquare orthogonal return. */
  readonly volume?: 0 | 1;
  /** Pinned additive scales for the minimal-core involution. */
  readonly additiveScaleProduct?: Sign;
  /** Covering lift of the lengthened staircase reference. */
  readonly referenceLift?: Sign;
}

/** Use an ordinary label for an irreducible restriction and a paired label for a split restriction. */
export type SpinPacketParameter = GeneralSpinParameter | SpinPairedLabel;

/** Rational primary, covering and local transport data for one Spin class. */
export interface SpinPacketPoint extends OrthogonalReturnPoint {
  /** Native connected vector columns on the two fixed spaces. */
  readonly column?: NonNullable<GeneralSpinPoint['column']>;
  /** Actual ordinary Spin column for a pure type A spectrum. */
  readonly coveringColumn?: DominoSpinColumn;
  /** Determinant, flag and transport choices when only exchanged four-sets occur. */
  readonly free?: Pick<PairedSpinClass, 'cut' | 'transport' | 'complete'>;
  /** Pinned transport for a minimal two-core. */
  readonly domino?: Pick<DominoSpinClass, 'complete' | 'transport'>;
  /** Tuple transport for a nonminimal staircase, overriding the constant transport. */
  readonly staircase?: Pick<StaircaseSpinPoint, 'transportTuple'>;
}

/** Individual rows over one marked spectrum in the order of Theorem 34.2. */
export interface SpinPacket {
  readonly fieldSize: bigint;
  readonly dimension: number;
  readonly form: 'split' | 'nonsplit';
  readonly coveringSign: Sign;
  readonly rowCount: 1 | 2 | 4;
  /** Common central tests and the half-spin orbits fixed by this packet's order. */
  readonly centre: SpinCentralCharacter;
  /**
   * Evaluate all individual rows on one rational lift. Each spinor pair is
   * consecutive, with the positive involution first. For a pure type A spectrum
   * use coveringColumn and the transport data for the chosen core.
   * @throws RangeError for missing class marks or incompatible primary data.
   */
  values(point: SpinPacketPoint): readonly Polynomial[];
}

type Header = Pick<SpinPacket, 'dimension' | 'fieldSize' | 'coveringSign'>;

function packet(
  row: Header,
  form: SpinPacket['form'],
  rowCount: SpinPacket['rowCount'],
  centre: SpinCentralCharacter,
  values: SpinPacket['values'],
): SpinPacket {
  const { dimension, fieldSize, coveringSign } = row;
  return Object.freeze({ dimension, fieldSize, coveringSign, form, rowCount, centre, values });
}

function ordinary(q: bigint, label: GeneralSpinParameter): SpinPacket {
  const row = generalSpinCharacter(q, label);
  if (row.splits) {
    throw new RangeError('Supply a paired label to order the split restriction');
  }
  return packet(row, row.form, row.rowCount, row.centre, (point) =>
    row.values({ ...point, scalar: new Rational(0) }),
  );
}

function typeA(q: bigint, label: SpinPairedLabel, odd: boolean): SpinPacket {
  const { multiplier, blocks = [], maximumTerms = 100000, exceptional: partition = [] } = label;
  const a = spinPartitionSize(partition);
  const dimension = pairedDimension(blocks, a, 0, odd);
  const data = { dimension, multiplier, blocks, maximumTerms };
  let frame: { form?: 'split'; end?: Sign } = {};
  if (!odd) {
    frame = { form: 'split', end: label.orientation ?? 1 };
  }
  function centre(coveringSign: Sign): SpinCentralCharacter {
    if (odd) {
      return spinCentre(dimension, coveringSign);
    }
    const pairing = negatorSign(frame.end ?? 1, a);
    let value = freeVolumeAt(q, multiplier, blocks);
    if (coveringSign === -1) {
      value = (value * pairing) as Sign;
    }
    return singlePairCentre(dimension, coveringSign, CyclotomicNumber.of(value), pairing);
  }
  if (a === 0) {
    const domain = pairedDomain(q, { ...data, ...frame });
    const row = pairedRows(domain);
    return packet(row, 'split', 2, centre(row.coveringSign), (point) => {
      if (point.free === undefined || point.coveringColumn === undefined) {
        throw new RangeError('Supply free transport marks and the ordinary covering column');
      }
      const vector = spinLift(point, q, dimension);
      const trace = pairedTrace(domain, { ...point, ...point.free }, vector);
      return trace.constituents(pairedSumValue(row, row.ordinary, vector, point.coveringColumn));
    });
  }
  const exceptional = oppositeSlot(multiplier, partition);
  if (twoRunnerData(partition).core >= 2) {
    const row = staircaseSpinCharacter(q, {
      ...data,
      ...frame,
      exceptional,
      referenceLift: label.referenceLift ?? 1,
    });
    return packet(row, 'split', 2, centre(row.coveringSign), (point) => {
      const { transportTuple: _mixedTransport, ...marks } = point;
      return row.values({ ...marks, ...point.staircase }, point.coveringColumn);
    });
  }
  const row = dominoSpinCharacter(q, {
    ...data,
    ...frame,
    exceptional,
    additiveScaleProduct: label.additiveScaleProduct ?? 1,
  });
  return packet(row, 'split', 2, centre(row.coveringSign), (point) => {
    if (point.domino === undefined || point.coveringColumn === undefined) {
      throw new RangeError('Supply domino flag marks and the ordinary covering column');
    }
    const { transport: _mixedTransport, ...marks } = point;
    return row.values({ ...marks, ...point.domino }, point.coveringColumn);
  });
}

/**
 * Select individual Spin characters at a supplied rational spectrum.
 * The empty symbols [[0],[]] and [[],[]] select pure type A factors in B and D.
 * For split restrictions keep one free block per four-set and the partition on x.
 * @param fieldSize Odd prime power for the rational spectrum and all class marks.
 * @param label Ordinary vector or faithful row, or a paired spectrum with its involution.
 * @returns A packet of one, two or four rows in the supplied frame.
 * @throws RangeError for inconsistent spectral data or an unordered split restriction.
 * @example
 * const row = spinPacket(3, { kind: 'paired', symbol: [[2], [0]], multiplier: new Rational(1, 2) });
 * row.rowCount; // 4
 */
export function spinPacket(fieldSize: number | bigint, label: SpinPacketParameter): SpinPacket {
  const { q, characteristic } = finiteField(fieldSize, 0);
  if (characteristic === 2) {
    throw new RangeError('Use an odd field');
  }
  if (label.kind !== 'paired') {
    return ordinary(q, label);
  }
  const symbol = new ClassicalSymbol(label.symbol);
  const odd = symbol.defect % 2 !== 0;
  const { multiplier, exceptional: partition = [] } = label;
  if (odd && label.orientation !== undefined) {
    throw new RangeError('Only type D uses an end orientation');
  }
  if (symbol.rank === 0) {
    checkDiagonalCocycle(label.diagonalCocycle, false);
    return typeA(q, label, odd);
  }
  const exponent = multiplier.mul(q - 1n).toBigInt();
  if (!odd && exponent % 2n !== 0n) {
    const row = orthogonalSpinReturn(q, label);
    if (row.kind === 'fork') {
      return packet(row, row.form, 2, row.centre, (point) => row.values(point));
    }
    return packet(row, row.form, 4, row.centre, (point) => Object.freeze(row.values(point).flat()));
  }
  checkDiagonalCocycle(label.diagonalCocycle, false);
  const exceptional = oppositeSlot(multiplier, partition);
  const row = mixedSpinCharacter(q, { ...label, exceptional });
  if (row.kind === 'spinor') {
    return packet(row, 'split', 2, spinCentre(row.dimension, row.coveringSign), (point) =>
      row.values(point, point.column ?? {}),
    );
  }
  let pairing: Sign | undefined;
  if (row.kind === 'forks') {
    pairing = row.matchingSign;
  }
  return packet(row, row.form, 4, graphCentre(row.dimension, row.centralSign, pairing), (point) =>
    Object.freeze(row.values(point, point.column ?? {}).flat()),
  );
}

/** Argument of a character induced from a marked two-member diagonal orbit. */
export type HalfSpinOrbitPoint =
  | { readonly volume: 0; readonly point: SpinPacketPoint }
  | { readonly volume: 1; readonly point: HalfSpinPoint };

/** Choose a half-spin quotient by its weight lattice and one member of an induced orbit. */
export interface HalfSpinOrbitSelection {
  /** Weight lattice index η, independent of the lifting bit on the argument. */
  readonly quotient: 0 | 1;
  /** Either zero-based Spin member of the exchanged pair. */
  readonly member: number;
}

function inducedMembers(
  row: SpinPacket,
  selection: HalfSpinOrbitSelection,
): readonly [number, number] {
  const kernel = halfSpinKernel(row.centre, selection.quotient);
  if (kernel === undefined) {
    throw new RangeError('The row does not descend to the selected volume quotient');
  }
  if (kernel.orbits === undefined) {
    throw new RangeError('Supply the marked diagonal orbit for this packet');
  }
  const orbit = kernel.orbits.find((members) => members.includes(selection.member));
  if (orbit === undefined) {
    throw new RangeError('Choose a member of this Spin packet');
  }
  if (orbit.length === 1) {
    throw new RangeError('A stable member needs a half-spin extension label');
  }
  return orbit;
}

/**
 * Induce an exchanged orbit on the rational half-spin quotient.
 * Select one member and the quotient lattice, or supply both zero-based
 * indices for an independently marked orbit trivial on the killed volume.
 * @returns The sum on the rational Spin image and zero on its other coset.
 * @throws RangeError for an invalid orbit, an ineligible kernel or a stable member.
 * @example
 * const row=spinPacket(3,{kind:'paired',symbol:[[2],[0]],multiplier:new Rational(0)});
 * const point={free:[{phase:new Rational(1,4),degree:1,sign:1,partition:[4]}],lift:1,spinor:1} as const;
 * halfSpinOrbitValue(row,{quotient:0,member:0},{volume:1,point}).isZero; // true
 */
export function halfSpinOrbitValue(
  row: SpinPacket,
  selection: readonly [number, number] | HalfSpinOrbitSelection,
  argument: HalfSpinOrbitPoint,
): Polynomial {
  if (row.dimension % 4 !== 0 || row.form !== 'split') {
    throw new RangeError('Use split type D of even rank for a volume quotient');
  }
  let members: readonly [number, number];
  if ('quotient' in selection) {
    members = inducedMembers(row, selection);
  } else {
    members = selection;
  }
  const [i, j] = members;
  if (
    i === j ||
    members.some((index) => !Number.isSafeInteger(index) || index < 0 || index >= row.rowCount)
  ) {
    throw new RangeError('Supply two distinct indices of the marked diagonal orbit');
  }
  if (argument.volume === 1) {
    halfSpinVector(row.fieldSize, row.dimension / 2, row.coveringSign, argument.point);
    return new Polynomial([]);
  }
  const values = row.values(argument.point);
  return values[i].add(values[j]);
}
