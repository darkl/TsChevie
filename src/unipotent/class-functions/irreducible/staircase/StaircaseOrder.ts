import { CyclotomicNumber } from '../../../../algebra/CyclotomicNumber.js';
import { CyclotomicHalfPolynomial as Polynomial } from '../../../../algebra/CyclotomicHalfPolynomial.js';
import { Rational } from '../../../../algebra/Rational.js';
import type { Bipartition } from '../../../classical/characters/ClassicalSymbols.js';
import { twoRunnerData } from '../../../type-a/UnitaryPartitions.js';
import { seed, triangularSpace, type Seed } from '../elliptic/TriangularTargets.js';
import { pairedDomain, type PairedDomain } from '../paired/PairedDomain.js';
import type { QuadraticSpinReference } from '../quadratic/CuspidalSpinCharacter.js';
import { checkedSign, quadraticSigns } from '../signed/SignedSpinDomain.js';
import type { Sign, SignedSpinFixed } from '../signed/SignedSpinTypes.js';
import type { StaircaseSpinParameter } from './StaircaseSpinCharacter.js';

/** The two residual spaces in lengthening order, before adjoining exchanged factors. */
export interface StaircaseOrder {
  readonly domain: PairedDomain;
  readonly core: number;
  readonly quotient: Bipartition;
  readonly relativeRank: number;
  readonly reference: QuadraticSpinReference;
  readonly inversionSign: Sign;
  readonly volumeSign: Sign | undefined;
  readonly coefficient: Polynomial;
  readonly first: Seed;
  readonly second: Seed;
}

// The commutator wy−y pairs with h = (1/2,…,1/2). Negation swaps
// each free pair, contributing zero to the sum. On the distinguished
// coordinates it inverts each entry in the actual marked orientation.
function volumeCharacter(domain: PairedDomain, size: number): Sign | undefined {
  if (domain.dimension % 2 !== 0) {
    return;
  }
  let pairing = new Rational(0);
  for (let i = 0; i < size; i++) {
    pairing = pairing.sub(domain.logarithm[i]);
  }
  if (pairing.mul(2).toBigInt() % 2n === 0n) {
    return 1;
  }
  return -1;
}

// On a (2r+1)-chain the odd levels consist of floor(r/2)
// hyperbolic planes and, for odd r, the middle line. Negating a
// whole positive chain corrects the determinant with spinor sign +1.
function inversion(positive: Seed, negative: Seed, omega: Sign, minus: Sign): Sign {
  let spinor = 1;
  let volume = negative.size / 2;
  for (const { space } of [positive, negative]) {
    for (const length of space.partition) {
      const r = (length - 1) / 2;
      spinor *= minus ** Math.floor(r / 2);
      if (r % 2 !== 0) {
        spinor *= minus * space.signs[0];
        if (space.eigenvalue === -1) {
          volume++;
        }
      }
    }
  }
  return (spinor * omega ** volume) as Sign;
}

/** Orthogonal unipotent centralizer dimension for a distinct odd staircase. */
export function staircaseCentralizer(space: SignedSpinFixed): number {
  return space.partition.reduce((d, n, i) => d + (n - 1) / 2 + i * n, 0);
}

/** Fix the mixed reference and C_m from (25.1)–(25.2), before induction. */
export function staircaseOrder(
  fieldSize: number | bigint,
  parameter: StaircaseSpinParameter,
): StaircaseOrder {
  const domain = pairedDomain(fieldSize, parameter, parameter.exceptional);
  const { dimension, field, coveringSign } = domain;
  const partition = domain.partitions[0];
  const { core, relativeRank, quotient } = twoRunnerData(partition);
  if (core < 2) {
    throw new RangeError('Use dominoSpinCharacter for the empty or one-box 2-core');
  }
  const e = dimension % 2;
  const size = partition.reduce((sum, n) => sum + n, 0);
  const volumeSign = volumeCharacter(domain, size);
  const i = core + e,
    j = core - e;
  let positiveIndex = i,
    negativeIndex = j;
  if (e === 1 && (i * (i + 1)) % 4 === 0) {
    positiveIndex = j;
    negativeIndex = i;
  }
  const positive = seed(positiveIndex, 1, 1);
  const negative = seed(negativeIndex, -1, coveringSign);
  let first = positive,
    second = negative;
  if (negativeIndex !== positiveIndex && i === negativeIndex) {
    first = negative;
    second = positive;
  }

  const primary: [SignedSpinFixed, SignedSpinFixed] = [
    triangularSpace(i, 4 * relativeRank, first.space.eigenvalue, first.primitive),
    second.space,
  ];
  if (first === negative) {
    primary.reverse();
  }
  const reference: QuadraticSpinReference = Object.freeze({
    primary: Object.freeze(primary),
    spinor: 1 as const,
    lift: checkedSign(parameter.referenceLift ?? 1, 'Reference lift'),
  });
  const { minus } = quadraticSigns(field.q);
  const inversionSign = inversion(positive, negative, coveringSign, minus);
  const chains = first.space.partition.length + second.space.partition.length;
  const degree = staircaseCentralizer(first.space) + staircaseCentralizer(second.space);
  let phase = 0;
  if (inversionSign === -1) {
    phase++;
  }
  if (minus === -1) {
    phase += relativeRank;
  }
  const scalar = CyclotomicNumber.rootOfUnity(4, phase % 4).mul(2n ** BigInt((chains - 2 + e) / 2));
  const coefficient = new Polynomial([scalar], (degree + relativeRank) / 2);
  return {
    domain,
    core,
    relativeRank,
    quotient,
    reference,
    volumeSign,
    inversionSign,
    coefficient,
    first,
    second,
  };
}
