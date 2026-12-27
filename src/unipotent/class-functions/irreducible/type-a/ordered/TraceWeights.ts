import { CyclotomicNumber } from '../../../../../algebra/CyclotomicNumber.js';
import { partitionStatistic } from '../../../../classical/characters/SymmetricCharacters.js';
import { primaryBlockSize } from '../../../catalogs/PrimaryProfiles.js';
import { linearWeylSign } from '../LinearCharacterExpansion.js';
import type { GeneralLinearJordanCharacter, LinearJordanPrimary } from '../LinearCharacterTypes.js';
import { linearGaussProduct } from './LinearTraceGauss.js';
import type { UnitaryRegularScalar } from './OrderedUnitaryTypes.js';

/** Degree-weighted fibre dimension k and Frobenius permutation exponent b on a compressed class. */
export function linearTraceStatistics(
  primary: readonly Pick<LinearJordanPrimary, 'degree' | 'partition'>[],
): { readonly k: number; readonly b: number } {
  let k = 0;
  let b = 0;
  for (const block of primary) {
    k += block.degree * partitionStatistic(block.partition);
    b += (block.degree - 1) * primaryBlockSize(block);
  }
  return { k, b };
}

/** Sum the generating order-d phases with an integral determinant and Fourier exponent. */
export function determinantFourierWeight(d: number, power: number): number {
  // Sum exp(2*pi*i*k*power/d) over units k, by inclusion-exclusion on gcd(k,d).
  let total = 0;
  for (let divisor = 1; divisor <= d; divisor++) {
    if (d % divisor !== 0 || power % divisor !== 0) {
      continue;
    }
    let rest = d / divisor,
      mu = 1;
    for (let p = 2; p * p <= rest; p++) {
      if (rest % p !== 0) {
        continue;
      }
      rest /= p;
      if (rest % p === 0) {
        mu = 0;
        break;
      }
      mu = -mu;
    }
    if (rest > 1) {
      mu = -mu;
    }
    total += divisor * mu;
  }
  return total;
}

/** Symbolic interval lengths fixing the row-zero Whittaker line. */
export function linearWhittakerIntervals(
  character: GeneralLinearJordanCharacter,
): readonly number[] {
  const width = Math.max(...character.factors.map((f) => f.partition[0]));
  return Object.freeze(
    Array.from({ length: width }, (_, j) =>
      character.factors.reduce(
        (sum, f) => sum + f.degree * f.partition.filter((x) => x > j).length,
        0,
      ),
    ),
  );
}

// Hermitian cut and regular-datum normalization from docs/unitary-clifford-traces.md.
/** Unit character alpha at −1 with the exponent of the Hermitian cut formula. */
export function unitaryRegularSign(scalar: UnitaryRegularScalar, fieldSize: bigint): bigint {
  return unitaryDeterminantSign(scalar, fieldSize + 1n);
}

/** Parity of (q+1)/d in the determinant group or its order modulo 2n. */
export function unitaryDeterminantSign(scalar: UnitaryRegularScalar, period: bigint): bigint {
  const d = BigInt(scalar.order);
  if (period % d !== 0n) {
    throw new RangeError('The unitary self-twist order must divide q+1');
  }
  let sign = 1n;
  if (scalar.order % 2 === 0 && scalar.minusOnePower === 1) {
    sign = (-1n) ** (period / d);
  }
  return sign;
}

/** Evaluate alpha(-1) and a possible quadratic Gauss sum, keeping the additive normalization exact. */
export function unitaryRegularScalar(
  scalar: UnitaryRegularScalar,
  fieldSize: bigint,
  squareClass: 1 | -1,
  maximumTerms: number,
): CyclotomicNumber {
  let result = CyclotomicNumber.of(unitaryRegularSign(scalar, fieldSize));
  if (scalar.quadraticGauss) {
    result = result.mul(linearGaussProduct(fieldSize, 2, 1, squareClass, maximumTerms));
  }
  return result;
}

/** Chain and regular factors common to the full determinant trace and its SU restriction. */
export function unitaryTraceWeight(
  n: number,
  d: number,
  primary: readonly Pick<LinearJordanPrimary, 'degree' | 'partition'>[],
  character: GeneralLinearJordanCharacter,
  smaller: GeneralLinearJordanCharacter,
): { readonly shift: number; readonly sign: number; readonly regularScalar: UnitaryRegularScalar } {
  const m = n / d;
  const { k, b } = linearTraceStatistics(primary);
  const reversal =
    (m * (m - 1)) / 2 +
    primary.reduce(
      (sum, p) => sum + p.degree * p.partition.reduce((s, part) => s + (part * (part - 1)) / 2, 0),
      0,
    );

  const half = Math.floor((n - 1) / 2),
    multiples = Math.floor(half / d);
  const quadraticGauss = n % 2 === 0 && (n / 2) % d !== 0;
  let constant = (-1) ** (Math.floor(n / 2) + multiples);
  if (n % 2 === 0 && !quadraticGauss) {
    constant = -constant;
  }
  const pairedPower = (half * (half + 1)) / 2 - (d * multiples * (multiples + 1)) / 2;
  const regularScalar: UnitaryRegularScalar = Object.freeze({
    kind: 'unitary-regular-scalar',
    order: d,
    minusOnePower: (pairedPower % 2) as 0 | 1,
    quadraticGauss,
  });

  const sign =
    constant *
    linearWeylSign(character, -1) *
    linearWeylSign(smaller, -1) *
    (-1) ** ((d - 1) * (b + reversal + k));
  return { shift: (d - 1) * k + half - multiples, sign, regularScalar };
}
