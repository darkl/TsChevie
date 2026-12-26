import { checkDiagonalCocycle } from '../spin-central/ReturnAction.js';
import { CyclotomicNumber } from '../../../../algebra/CyclotomicNumber.js';
import { Rational } from '../../../../algebra/Rational.js';
import { enumerationBudget } from '../../../../rootdata/semisimple/geometric/TorsionCoordinates.js';
import { oppositeSlot, pairedDimension } from '../paired/PairedSpectrum.js';
import { fixedDomain, freeVolume, type PairedDomain } from '../paired/PairedDomain.js';
import {
  ClassicalSymbol,
  type Bipartition,
} from '../../../classical/characters/ClassicalSymbols.js';
import { finiteField } from '../../../FiniteField.js';
import { symbolBipartition } from '../../../levi/shared/ClassicalLeviCharacters.js';
import { twoRunnerData } from '../../../type-a/UnitaryPartitions.js';
import { initialRank, type MixedSeries } from '../mixed/MixedSpinOrder.js';
import { checkedSign, quadraticSigns, spinPartitionSize } from '../signed/SignedSpinDomain.js';
import type { Sign } from '../signed/SignedSpinTypes.js';
import type { OrthogonalReturnParameter } from './OrthogonalReturnTypes.js';

/** One fixed-defect series with its Frobenius exchange and marked central character. */
export interface ReturnShape extends MixedSeries {
  readonly odd: false;
  readonly sector: NonNullable<MixedSeries['sector']>;
  readonly a: number;
  readonly lambda: readonly number[];
  readonly volume: 0 | 1;
  readonly orientation: Sign;
  readonly form: 'split' | 'nonsplit';
  readonly diagonal: Sign;
  readonly diagonalCocycle: 0 | 1 | undefined;
  readonly equal: boolean;
}

/** Specialized dual orbits and the full volume, including the other paired returns. */
export interface ReturnOrder extends ReturnShape {
  readonly domain: PairedDomain;
  readonly beta: CyclotomicNumber;
}

// Pair q u w_F − u with V before reduction. The two c lists 0,1/2
// exchange. Put the return determinant on the arrow from the zero
// list. Reversing the first zero coordinate changes the sum by −q.
// On x the return sign is −κ(−1).
function volumePairing(
  q: bigint,
  minus: Sign,
  r: number,
  a: number,
  orientation: Sign,
  volume: 0 | 1,
): CyclotomicNumber {
  let quarters = BigInt(r) * (q - 1n) + (BigInt(a) * (-BigInt(minus) * q - 1n)) / 2n;
  if (orientation === -1) {
    quarters -= 2n * q;
  }
  quarters += 2n * BigInt(volume);
  return CyclotomicNumber.rootOfUnity(4, Number(((quarters % 4n) + 4n) % 4n));
}

type ReturnFrame = Pick<ReturnShape, 'symbol' | 'lambda' | 'a' | 'domain'>;

/** Normalize the quadratic symbol and order-four partition once. The
 * signed packet supplies the total rank of its symbolic four-sets in
 * place of resolved blocks. Only that interface permits an empty symbol. */
export function returnFrame(
  label: OrthogonalReturnParameter,
  extension?: { readonly freeRank: number; readonly coveringSign: Sign },
): ReturnFrame {
  const symbol = new ClassicalSymbol(label.symbol);
  const lambda = Object.freeze([...(label.exceptional ?? [])]);
  const a = spinPartitionSize(lambda);
  const rank = symbol.rank + (extension?.freeRank ?? 0);
  if (rank === 0 && (extension === undefined || a === 0)) {
    throw new RangeError('Use a positive quadratic rank or a nonempty signed spectrum');
  }
  const domain = {
    dimension: pairedDimension(label.blocks ?? [], a, rank, symbol.defect % 2 !== 0),
    maximumTerms: enumerationBudget(label.maximumTerms ?? 100_000, 'maximumTerms'),
    coveringSign: extension?.coveringSign ?? -1,
  };
  return { symbol, lambda, a, domain };
}

/** Fix both alphabets, the order-four slot and the initial volume using only q modulo eight. */
export function returnShape(
  residue: bigint,
  label: OrthogonalReturnParameter,
  requirePair: boolean = true,
  frame: ReturnFrame = returnFrame(label),
): ReturnShape {
  const { minus, two } = quadraticSigns(residue);
  const { symbol, lambda, a, domain } = frame;
  const { rank, defect } = symbol;
  if (defect % 2 !== 0) {
    throw new RangeError('Use even defect for the orthogonal return');
  }
  const delta = ((-1) ** (defect / 2)) as Sign;
  if (requirePair && (-1) ** a !== delta) {
    throw new RangeError('The return Witt sign must equal (−1)^a');
  }
  const orientation = checkedSign(label.orientation ?? 1, 'Return orientation');
  const volume = label.volume ?? 0;
  if (volume !== 0 && volume !== 1) {
    throw new RangeError('The volume coordinate must be zero or one');
  }
  const beta = volumePairing(residue, minus, rank, a, orientation, volume);
  let end: Sign = 1;
  if (defect === 0 && a % 2 === 0 && beta.mul((-1) ** volume).toBigInt() === -1n) {
    end = -1;
  }
  let form: ReturnOrder['form'] = 'split';
  if (delta * (-minus) ** a === -1) {
    form = 'nonsplit';
  }

  const data = twoRunnerData(lambda);
  let pair = symbolBipartition(symbol);
  if (defect === 0) {
    pair = symbolBipartition({ rows: label.symbol });
  }
  const ordered: Bipartition = Object.freeze([Object.freeze(pair[0]), Object.freeze(pair[1])]);
  const equal = ordered[0].join() === ordered[1].join() && defect === 0;
  checkDiagonalCocycle(label.diagonalCocycle, !equal && (-1) ** a === delta);
  const l = rank - initialRank(defect);
  const diagonal = ((-minus) ** l * (-1) ** data.relativeRank) as Sign;
  return {
    ...data,
    minus,
    two,
    delta,
    form,
    orientation,
    symbol,
    lambda,
    a,
    volume,
    diagonal,
    diagonalCocycle: label.diagonalCocycle,
    equal,
    firstIndex: defect,
    odd: false,
    oddSlot: a % 2 === 1,
    fixedDefect: true,
    sector: { ordered, beta, end },
    domain,
  };
}

/** Resolve the free primaries and their contribution to the volume at an odd prime power. */
export function returnOrder(
  fieldSize: number | bigint,
  label: OrthogonalReturnParameter,
  requirePair: boolean = true,
): ReturnOrder {
  const field = finiteField(fieldSize, 0);
  if (field.characteristic === 2) {
    throw new RangeError('An orthogonal return requires an odd field');
  }
  const shape = returnShape(field.q % 8n, label, requirePair);
  const {
    symbol: { rank },
    lambda,
    sector: { beta },
  } = shape;
  const multiplier = label.multiplier ?? new Rational(1, field.q - 1n);
  const domain = fixedDomain(
    field.q,
    rank,
    false,
    multiplier,
    label.blocks ?? [],
    oppositeSlot(multiplier, lambda),
    label.maximumTerms,
  );
  if (domain.coveringSign !== -1) {
    throw new RangeError('Use a nonsquare multiplier for the quadratic orthogonal return');
  }
  return { ...shape, domain, beta: beta.mul(freeVolume(domain)) };
}
