import { CyclotomicHalfPolynomial as Polynomial } from '../../../../algebra/CyclotomicHalfPolynomial.js';
import { CyclotomicNumber } from '../../../../algebra/CyclotomicNumber.js';
import {
  ClassicalSymbol,
  type Bipartition,
} from '../../../classical/characters/ClassicalSymbols.js';
import { twoRunnerData, type UnitaryPartitionData } from '../../../type-a/UnitaryPartitions.js';
import { seed, type Seed } from '../elliptic/TriangularTargets.js';
import { rootTwo } from '../elliptic/SpinCycleExpansion.js';
import { markedRows } from '../orthogonal/OrthogonalPairedExpansion.js';
import { fixedDomain, type PairedDomain, type PairedSourceDomain } from '../paired/PairedDomain.js';
import {
  checkedSign,
  quadraticSigns,
  spinPartitionSize,
  type QuadraticSigns,
} from '../signed/SignedSpinDomain.js';
import type { Sign } from '../signed/SignedSpinTypes.js';
import {
  seedInversion,
  staircaseCentralizer,
  volumeCharacter,
} from '../staircase/StaircaseOrder.js';
import type { MixedSpinParameter } from './MixedSpinTypes.js';

/** Two signed alphabets, with one volume sector when Frobenius exchanges the orthogonal factors. */
export interface MixedSeries extends UnitaryPartitionData, QuadraticSigns {
  readonly domain: Pick<PairedSourceDomain, 'coveringSign' | 'maximumTerms' | 'dimension'>;
  readonly symbol: ClassicalSymbol;
  readonly odd: boolean;
  readonly oddSlot: boolean;
  readonly delta: Sign;
  readonly firstIndex: number;
  readonly fixedDefect: boolean;
  readonly sector?: {
    readonly ordered: Bipartition;
    readonly beta: CyclotomicNumber;
    readonly end: Sign;
  };
}

/** Normalized common dual data of (30.1)–(30.5). */
export interface MixedOrder extends MixedSeries {
  readonly domain: PairedDomain;
  readonly matching: Sign;
  readonly pairing: Sign;
  readonly forks: boolean;
  readonly calibrationPoint: MixedSpinParameter['calibrationPoint'];
}

/** Rank of an exterior primitive or of a fixed-defect cuspidal symbol. */
export function initialRank(index: number): number {
  return Math.floor((index * index) / 4);
}

/** Check the entire dual spectrum before selecting either of the exceptional series. */
export function mixedOrder(field: number | bigint, parameter: MixedSpinParameter): MixedOrder {
  const symbol = new ClassicalSymbol(parameter.symbol);
  const odd = symbol.defect % 2 !== 0;
  const { rank } = symbol;
  const slots = parameter.blocks ?? [];
  const lambda = parameter.exceptional?.partition ?? [];
  const size = spinPartitionSize(lambda);
  const domain = fixedDomain(
    field,
    rank,
    odd,
    parameter.multiplier,
    slots,
    parameter.exceptional,
    parameter.maximumTerms,
  );
  if (!odd && domain.coveringSign === -1) {
    throw new RangeError('The mixed orthogonal pair requires a square multiplier');
  }
  let sizeSign: Sign | undefined;
  if (!odd && size % 2 === 0) {
    sizeSign = volumeCharacter(domain, size);
  }
  const shape = mixedShape(symbol, lambda, domain.coveringSign, parameter.matching, sizeSign);
  return {
    domain,
    ...shape,
    ...quadraticSigns(domain.field.q),
    calibrationPoint: parameter.calibrationPoint,
  };
}

/** Select the two alphabets and relative fork frame before resolving any free dual coordinates. */
export function mixedShape(
  symbol: ClassicalSymbol,
  lambda: readonly number[],
  coveringSign: Sign,
  matchingFrame: Sign | undefined,
  volume: Sign | undefined,
) {
  const { rank } = symbol;
  const odd = symbol.defect % 2 !== 0;
  const size = spinPartitionSize(lambda);
  const data = twoRunnerData(lambda);
  const oddSlot = size % 2 !== 0;
  const forks = markedRows(symbol.rows).degenerate;

  if (!odd && rank === 0) {
    throw new RangeError('Choose a nonempty orthogonal factor for mixed graph pairs');
  }
  if (forks && oddSlot) {
    throw new RangeError('An odd order-four multiplicity excludes relative forks');
  }
  if (!forks && matchingFrame !== undefined) {
    throw new RangeError('Only relative forks admit matching frames');
  }
  const matching = checkedSign(matchingFrame ?? 1, 'Matching frame');
  let pairing = matching;
  if (forks) {
    // The stabilizing exchange inverts every x coordinate. Use its
    // action on the actual point when pairing with ∂h₀.
    pairing = (matching * checkedSign(volume, 'Order-four volume character')) as Sign;
  }
  const fixedDefect = coveringSign === -1;
  let delta: Sign = 1,
    firstIndex = 1;
  if (!odd) {
    delta = ((-1) ** (symbol.defect / 2)) as Sign;
    firstIndex = 2 * Number(oddSlot);
  } else if (fixedDefect) {
    firstIndex = symbol.defect;
  }

  return {
    symbol,
    odd,
    oddSlot,
    delta,
    matching,
    pairing,
    forks,
    firstIndex,
    fixedDefect,
    ...data,
  };
}

/** The central character of (30.1), applied at the indicated initial or final rank. */
export function central(order: MixedSeries, rank: number, delta: Sign): Sign {
  let result = delta * order.minus ** rank;
  if (order.oddSlot) {
    result *= order.two;
  }
  return result as Sign;
}

/** Large and small triangular factors together with the chosen phase of (30.3). */
export interface MixedSeed {
  readonly index: number;
  readonly big: Seed;
  readonly small: Seed;
  readonly scale: Polynomial;
}

/** Choose the positive odd space in B and the larger positive space in D. */
export function mixedSeed(order: MixedSeries, index: number): MixedSeed {
  const {
    core: k,
    odd,
    minus,
    domain: { coveringSign },
  } = order;
  const i = k + index,
    j = Math.max(k - index, index - k - 1);
  let big = seed(i, 1, 1),
    small = seed(j, -1, coveringSign);
  let inversion: Sign = 1;
  if (odd && big.size % 2 === 0) {
    big = seed(i, -1, coveringSign);
    small = seed(j, 1, 1);
    inversion = seedInversion(small, big, coveringSign, minus);
  } else {
    inversion = seedInversion(big, small, coveringSign, minus);
  }
  const chains = big.space.partition.length + small.space.partition.length;
  const degree = staircaseCentralizer(big.space) + staircaseCentralizer(small.space);
  // The fixed-defect D return uses a single orientation of the pure
  // staircase at d=0 and the two disjoint lines of (32.3) at d>0.
  const exponent = chains - 1 - Number(!odd && (index > 0 || order.sector !== undefined));
  if (chains === 0) {
    return { index, big, small, scale: new Polynomial([1]) };
  }
  let scalar = CyclotomicNumber.of(2n ** BigInt(Math.floor(exponent / 2)));
  if (exponent % 2 !== 0) {
    scalar = scalar.mul(rootTwo);
  }
  if (inversion === -1) {
    scalar = scalar.mul(CyclotomicNumber.rootOfUnity(4));
  }
  return { index, big, small, scale: new Polynomial([scalar], degree / 2) };
}
