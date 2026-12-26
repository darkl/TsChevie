import { q } from '../../../../algebra/LaurentPolynomial.js';
import { Rational } from '../../../../algebra/Rational.js';
import { RationalLaurentPolynomial } from '../../../../algebra/RationalLaurentPolynomial.js';
import { partitionStatistic } from '../../../classical/characters/SymmetricCharacters.js';
import { primaryBlockSize } from '../../catalogs/PrimaryProfiles.js';
import { rootdatum } from '../../../../rootdata/RootDatumConstructors.js';
import { enumerationBudget } from '../../../../rootdata/semisimple/geometric/TorsionCoordinates.js';
import type { OrderedLinearConstituent, OrderedLinearComponent } from './OrderedLinearTypes.js';
import type { GeneralLinearJordanCharacter, LinearJordanPrimary } from './LinearCharacterTypes.js';
import { GeneralLinearCharacterExpression } from './GeneralLinearCharacter.js';
import { compressLinearCharacter } from './LinearTraceDomain.js';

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

/** Multiply two rational polynomial coefficients without losing their common denominator. */
export function linearCoefficientProduct(
  a: RationalLaurentPolynomial,
  b: RationalLaurentPolynomial,
): RationalLaurentPolynomial {
  return new RationalLaurentPolynomial(a.numerator.mul(b.numerator), a.denominator * b.denominator);
}

/** A relative class label selects the Ramanujan sum for a single constituent.
 * Without it, keep each divisor trace divided by the index for the full packet. */
export function componentWeight(
  d: number,
  selection: OrderedLinearConstituent,
  labelPower?: number,
): number {
  if (labelPower === undefined) {
    return 1;
  }
  return determinantFourierWeight(d, labelPower + selection.originPower - selection.index);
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

/** Construct the cyclic Fourier formula from ordinary GL expressions in dimensions n/d. */
export function linearTraceComponents(
  source: GeneralLinearCharacterExpression,
  selection: OrderedLinearConstituent,
  maximumTerms: number,
  labelPower?: number,
): readonly OrderedLinearComponent[] {
  const budget = enumerationBudget(maximumTerms, 'maximumTerms');
  const h = selection.order,
    n = source.naturalWeights.length;
  if (n % h !== 0) {
    throw new RangeError('The constituent order must divide the natural dimension');
  }
  const components: OrderedLinearComponent[] = [
    Object.freeze({
      order: 1,
      coefficient: new RationalLaurentPolynomial(1, h),
      source,
      coordinates: Object.freeze(
        source.character.factors.map((_, sourceCoordinate) =>
          Object.freeze({
            sourceCoordinate,
            frobeniusPower: 0,
            power: 1,
            shift: new Rational(0),
          }),
        ),
      ),
    }),
  ];
  let count = source.terms.length;
  for (let d = 2; d <= h; d++) {
    if (h % d !== 0 || source.parameter.some((p) => p.partition.some((k) => k % d !== 0))) {
      continue;
    }
    const compressed = compressLinearCharacter(source.character, selection, d);
    const primary = source.parameter.map((p) =>
      Object.freeze({
        ...p,
        partition: Object.freeze(p.partition.map((k) => k / d)),
      }),
    );
    const m = n / d;
    const { k, b } = linearTraceStatistics(primary);
    const r = componentWeight(d, selection, labelPower);
    const coefficient = new RationalLaurentPolynomial(
      q.pow((d - 1) * k).mul((-1) ** ((d - 1) * b) * r),
      h,
    );
    const smaller = new GeneralLinearCharacterExpression(
      rootdatum('gl', m),
      compressed.character,
      primary,
      budget,
    );
    count += smaller.terms.length;
    if (count > budget) {
      throw new RangeError('The ordered SL formula exceeds maximumTerms');
    }
    components.push(
      Object.freeze({
        order: d,
        coefficient,
        gauss: Object.freeze({ kind: 'gauss-product' as const, order: d, power: m }),
        source: smaller,
        coordinates: compressed.coordinates,
      }),
    );
  }
  if (count > budget) {
    throw new RangeError('The ordered SL formula exceeds maximumTerms');
  }
  return Object.freeze(components);
}
