import { ONE, type LaurentPolynomial } from '../../../../../algebra/LaurentPolynomial.js';
import { RationalLaurentPolynomial } from '../../../../../algebra/RationalLaurentPolynomial.js';
import { integerPartitions } from '../../../../classical/characters/SymmetricCharacters.js';
import { valueQuotient } from '../../../../green/factorization/GreenPolynomials.js';
import { integralLeviPolynomialPower } from '../../../../levi/shared/LeviCharacters.js';
import type { DecoratedTraceOrbit } from '../../../catalogs/TraceOrbits.js';
import { linearCentralizerOrder } from '../../../GeneralLinearClasses.js';
import { orthogonalWittSign } from '../../../symbolic/orthogonal/OrthogonalBlockClasses.js';
import { supported } from '../../signed/SignedSpinDomain.js';
import type { SignedSpinFixed } from '../../signed/SignedSpinTypes.js';
import type { HalfSpinKernel } from '../../spin-central/SpinCentre.js';
import { spinMarkFibre } from '../../spin-central/SpinClassFibre.js';
import { fixedOrder } from '../../spin-central/SpinClassFusion.js';
import type { SpinDomain } from '../CatalogDomain.js';
import { fixed } from '../classes/ClassLabels.js';
import {
  negationReversals,
  orbitCounts,
  orbitProfiles,
  type SpinDualCoordinate,
} from '../DualOrbits.js';
import { checkedTuple } from '../OrbitStarts.js';
import type { HalfSpinNonliftingClass, HalfSpinNonliftingFamily } from './ClassTypes.js';
import {
  cyclicStarts,
  frobeniusVolume,
  negativeReturns,
  nonliftingClass,
} from './NegativeFrobenius.js';

type Negation = HalfSpinNonliftingFamily['negation'];

// For a matched pair the affine weights vanish. The commutator volume
// and the Frobenius volume change together on reversing the SO end.
// Only the former counts reversals under simultaneous negation.
function match(
  rank: number,
  coordinates: readonly SpinDualCoordinate[],
  oppositeSize: number,
  volume: number,
): Negation {
  const reversals = negationReversals(coordinates, oppositeSize);
  if (((rank + reversals) / 2 + volume) % 2 === 0) {
    return 'fixed';
  }
  return 'paired';
}

// A transferred primitive reflection of sign a changes the two marks by
// (−a,−1). Repetitions, mixed signs or an odd free chain also give (−1,1).
// With no odd fixed chains a matching negator may add (1,−1).
function transferFibre(
  block: SignedSpinFixed | undefined,
  free: readonly DecoratedTraceOrbit[],
  negation: Negation,
) {
  const singleSign = supported([block, ...free], 1);
  const line = block?.signs[0];
  return spinMarkFibre(({ spinor, lift }) => {
    if (line === undefined) {
      return (!singleSign || spinor === 1) && (lift === 1 || negation === 'paired');
    }
    if (!singleSign) {
      return true;
    }
    if (lift === 1) {
      return spinor === 1;
    }
    return spinor === -line;
  });
}

interface Transfer {
  readonly profile: SpinDomain &
    Pick<HalfSpinNonliftingFamily, 'coordinates' | 'orderFourPartition'>;
  readonly counts: ReturnType<typeof orbitCounts>;
  readonly fixedSpace: HalfSpinNonliftingFamily['fixed'];
  readonly block: SignedSpinFixed | undefined;
  readonly order: number;
  readonly free: ReturnType<typeof negativeReturns>;
  readonly oppositeSize: number;
  readonly volume: ReturnType<typeof frobeniusVolume>;
  readonly vectorOrder: LaurentPolynomial;
}

/** Validate a restriction on the dimension of one of the two exchanged spaces. */
export function checkFixedDimension(
  dimension: number,
  volume?: 0 | 1,
  fixedDimension?: number,
): void {
  if (fixedDimension === undefined) {
    return;
  }
  if (volume !== 1) {
    throw new RangeError('A fixed dimension requires the nonlifting coset');
  }
  if (
    !Number.isInteger(fixedDimension) ||
    fixedDimension % 2 !== 0 ||
    fixedDimension < 0 ||
    fixedDimension > dimension / 2
  ) {
    throw new RangeError('The fixed dimension must be even, from zero to half the dimension');
  }
}

/** The normalized negative-Frobenius spectrum before taking a central quotient. */
export function* transferredSpectra(
  domain: SpinDomain,
  quotient: boolean,
  fixedDimension?: number,
): Generator<Transfer, void, undefined> {
  const rank = domain.dimension / 2;
  for (let m = fixedDimension ?? 0; m <= (fixedDimension ?? rank); m += 2) {
    for (const { oppositeSize, coordinates, order } of orbitProfiles(rank - m)) {
      if (quotient && order < 0) {
        continue;
      }
      // On four-sets, −F is ordinary Frobenius after normalizing a
      // nonsquare multiplier. Its supply is the negative-cover count.
      const counts = orbitCounts(coordinates, -1, domain.residue);
      for (const orderFourPartition of integerPartitions(oppositeSize)) {
        const profile = { ...domain, coordinates, orderFourPartition };
        const free = negativeReturns(profile);
        const determinant = (orthogonalWittSign(free) *
          (1 - 2 * Number(domain.form === 'nonsplit'))) as 1 | -1;
        const volume = frobeniusVolume(profile, m, determinant);
        let centralizer = ONE;
        for (const primary of free) {
          centralizer = centralizer.mul(linearCentralizerOrder(primary, primary.sign));
        }

        // Both fixed spaces come from one orthogonal space over q².
        // Its whole O centralizer acts properly after transfer.
        for (const block of fixed(1, m, determinant, 1)) {
          let vectorOrder = centralizer;
          if (block) {
            vectorOrder = vectorOrder.mul(integralLeviPolynomialPower(fixedOrder(block, 1), 2));
          }
          let fixedSpace: HalfSpinNonliftingFamily['fixed'];
          if (block) {
            fixedSpace = { partition: block.partition, signs: block.signs };
          }
          yield {
            profile,
            counts,
            fixedSpace,
            block,
            order,
            free,
            oppositeSize,
            volume,
            vectorOrder,
          };
        }
      }
    }
  }
}

function* spectra(domain: SpinDomain, fixedDimension?: number) {
  const rank = domain.dimension / 2;
  for (const {
    profile,
    counts,
    fixedSpace,
    block,
    order,
    free,
    oppositeSize,
    volume,
    vectorOrder,
  } of transferredSpectra(domain, true, fixedDimension)) {
    const { coordinates } = profile;
    let negation: Negation = 'distinct';
    if (order === 0) {
      negation = 'fixed';
      if (!block || block.signs.length === 0) {
        negation = match(rank, coordinates, oppositeSize, volume.offset);
      }
    }
    const fibre = transferFibre(block, free, negation);
    // g and −g have either two projection classes or one. In the
    // latter case the mark stabilizer already includes the negator.
    let index = 2;
    if (negation !== 'distinct') {
      index = 4;
    }
    const centralizerOrder = new RationalLaurentPolynomial(
      vectorOrder.mul(index),
      fibre.stabilizer.length,
    );
    yield {
      volume,
      representatives: fibre.representatives,
      data: {
        ...profile,
        ...counts,
        negation,
        centralizerOrder,
        fixed: fixedSpace,
        stabilizer: fibre.stabilizer,
      },
    };
  }
}
/** Enumerate the other rational coset via the unique proper end for the killed volume. */
export function* nonliftingFamilies(
  domain: SpinDomain,
  kernel: HalfSpinKernel,
  order: RationalLaurentPolynomial,
  fixedDimension?: number,
): Generator<HalfSpinNonliftingFamily, void, undefined> {
  const { quotient, volumeIndex } = kernel;
  for (const { volume, representatives, data } of spectra(domain, fixedDimension)) {
    const orientation = { offset: (volume.offset + volumeIndex) % 2, weights: volume.weights };
    const classSize = valueQuotient([order], data.centralizerOrder);
    for (const marks of representatives) {
      const family: HalfSpinNonliftingFamily = {
        ...data,
        quotient,
        volumeIndex,
        orientation,
        classSize,
        marks,
        volume: 1,
        specialize(
          size: number | bigint,
          values: readonly (number | bigint)[] = [],
        ): HalfSpinNonliftingClass {
          return nonliftingClass(family, checkedTuple(cyclicStarts(family), 1, size, values));
        },
      };
      yield family;
    }
  }
}
