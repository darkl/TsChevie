import { Rational } from '../../../../algebra/Rational.js';
import type { CyclotomicHalfPolynomial } from '../../../../algebra/CyclotomicHalfPolynomial.js';
import { moduloOne } from '../../../../rootdata/semisimple/geometric/TorsionCoordinates.js';
import { bipartitions, type Bipartition } from '../../../classical/characters/ClassicalSymbols.js';
import {
  signedCharacter,
  signedCycleCentralizer,
} from '../../../classical/characters/SignedCharacters.js';
import {
  integerPartitions,
  partitionCentralizer,
  symmetricCharacter,
} from '../../../classical/characters/SymmetricCharacters.js';
import { twoRunnerData } from '../../../type-a/UnitaryPartitions.js';
import { pairedSpectrum, type PairedSpectrum } from '../paired/PairedSpectrum.js';
import { checkedSign } from '../signed/SignedSpinDomain.js';
import type { Sign } from '../signed/SignedSpinTypes.js';
import { quadraticGaussPower } from '../type-a/ordered/LinearTraceGauss.js';
import type { DominoSpinCycle, DominoSpinParameter, DominoSpinTwist } from './DominoSpinTypes.js';

/** Fixed-Weyl data in the marked similitude lift. */
export interface DominoDomain extends PairedSpectrum {
  readonly quotient: Bipartition;
  readonly pairs: number;
  readonly residualDimension: 0 | 1 | 3;
  readonly maximalFamily: Sign;
  readonly rankSign: Sign;
  readonly gaussProduct: CyclotomicHalfPolynomial;
}

/**
 * Normalize the self-opposite slot. Selecting x and its dual reverses
 * one coordinate per domino. Frobenius −w₀ is trivial on the fixed torus,
 * even for unitary return.
 */
export function dominoDomain(q: number | bigint, label: DominoSpinParameter): DominoDomain {
  const spectrum = pairedSpectrum(q, label, label.exceptional);
  const partition = label.exceptional?.partition ?? [];
  const { core, quotient, relativeRank: pairs } = twoRunnerData(partition);
  if (core > 1) {
    throw new RangeError('The self-opposite partition must have minimal 2-core');
  }

  return fixedWeylDomain(spectrum, { quotient, pairs, core }, label.additiveScaleProduct);
}

interface FixedSlot {
  readonly quotient: Bipartition;
  readonly pairs: number;
  readonly core?: number;
}

/** Build the fixed Weyl group and pinned scale for a two-block Levi. */
export function fixedWeylDomain(
  spectrum: PairedSpectrum,
  slot: FixedSlot,
  additiveScaleProduct?: Sign,
): DominoDomain {
  const { field, dimension, end } = spectrum;
  const { quotient, pairs, core } = slot;
  const { residualDimension, maximalFamily, active, sign } = dominoFrame(
    dimension,
    end,
    pairs,
    core,
    additiveScaleProduct,
  );
  const gaussProduct = quadraticGaussPower(field, active, 1).scale(sign);
  return {
    ...spectrum,
    quotient,
    pairs,
    residualDimension,
    maximalFamily,
    rankSign: spectrum.inductionSign,
    gaussProduct,
  };
}

/** Determine the residual space, maximal family and pinned Gauss product before choosing a field. */
export function dominoFrame(
  dimension: number,
  end: Sign,
  pairs: number,
  core?: number,
  additiveScaleProduct?: Sign,
) {
  const rank = Math.floor(dimension / 2);
  let residualDimension: 0 | 1 | 3 = 0;
  if (dimension % 2 !== 0) {
    residualDimension = 1;
    if (core === 1) {
      residualDimension = 3;
    }
  }
  let maximalFamily = end;
  if (pairs % 2 !== 0) {
    maximalFamily = -1;
    if (end === -1) {
      maximalFamily = 1;
    }
  }

  const scale = checkedSign(additiveScaleProduct ?? 1, 'Product of additive scales');
  // One active simple root per two-space and one more on a residual
  // three-space. Every other simple root contributes −1 in (17.1).
  const active = Math.ceil(rank / 2);
  return { residualDimension, maximalFamily, active, sign: scale * (-1) ** (rank - active) };
}

function cycle(
  domain: DominoDomain,
  block: number | null,
  degree: number,
  sign: Sign,
  phase: Rational,
): DominoSpinCycle {
  const weight = phase.mul(BigInt(sign) * domain.field.q ** BigInt(degree) - 1n).toBigInt();
  return Object.freeze({ block, degree, sign, weight });
}

/** The scalar of a two-space evaluates the sum of the two dual
 * coordinates. On an exchanged slot this is 2x−μ+1/2 in turns.
 * On a self-opposite pair the two coordinates sum to zero. */
export function dominoTwists(domain: DominoDomain): readonly DominoSpinTwist[] {
  return dominoClasses(domain, (block, degree, sign) => {
    let phase = domain.exceptionalPhase;
    if (block !== null) {
      phase = moduloOne(
        domain.returns[block].phase.mul(2).sub(domain.multiplier).add(new Rational(1, 2)),
      );
    }
    return cycle(domain, block, degree, sign, phase);
  });
}

interface WordDomain extends FixedSlot {
  readonly maximumTerms: number;
  readonly returns: readonly {
    readonly size: number;
    readonly degree: number;
    readonly sign: Sign;
    readonly partition: readonly number[];
  }[];
}

type Word<C> = Omit<DominoSpinTwist, 'cycles'> & { readonly cycles: readonly C[] };

/** Contract Theorems 19.1 and 20.1 by coset conjugacy, retaining the labelled two-space cycles. */
export function dominoClasses<C>(
  domain: WordDomain,
  create: (block: number | null, degree: number, sign: Sign) => C,
): readonly Word<C>[] {
  const output: Word<C>[] = [];
  const returns: (readonly number[])[] = [];
  const cycles: C[] = [];
  function visit(exceptional: Bipartition, index: number, coefficient: Rational): void {
    if (index === domain.returns.length) {
      if (output.length >= domain.maximumTerms) {
        throw new RangeError('Fixed Weyl classes exceed maximumTerms');
      }
      output.push(
        Object.freeze({
          exceptional,
          returns: Object.freeze([...returns]),
          cycles: Object.freeze([...cycles]),
          coefficient,
        }),
      );
      return;
    }
    const orbit = domain.returns[index];
    for (const partition of integerPartitions(orbit.size)) {
      const chi = symmetricCharacter(orbit.partition, partition);
      if (chi === 0n) {
        continue;
      }
      const start = cycles.length;
      for (const length of partition) {
        cycles.push(create(index, length * orbit.degree, (orbit.sign ** length) as Sign));
      }
      returns.push(partition);
      visit(
        exceptional,
        index + 1,
        coefficient.mul(new Rational(chi, partitionCentralizer(partition))),
      );
      returns.pop();
      cycles.length = start;
    }
  }

  for (const exceptional of bipartitions(domain.pairs)) {
    const chi = signedCharacter(domain.quotient, exceptional);
    if (chi === 0n) {
      continue;
    }
    for (const sign of [1, -1] as const) {
      for (const degree of exceptional[(1 - sign) / 2]) {
        cycles.push(create(null, degree, sign));
      }
    }
    visit(exceptional, 0, new Rational(chi, signedCycleCentralizer(exceptional)));
    cycles.length = 0;
  }
  return Object.freeze(output);
}
