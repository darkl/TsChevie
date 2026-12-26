// Formula (3) with Hermitian cut origins, not a substitution in the split trace.
// Sources, regular scalar, all-field deduction and normalization are in docs/unitary-clifford-traces.md.
import { q } from '../../../../algebra/LaurentPolynomial.js';
import { Rational } from '../../../../algebra/Rational.js';
import { RationalLaurentPolynomial } from '../../../../algebra/RationalLaurentPolynomial.js';
import { CyclotomicNumber } from '../../../../algebra/CyclotomicNumber.js';
import { rootdatum } from '../../../../rootdata/RootDatumConstructors.js';
import { enumerationBudget } from '../../../../rootdata/semisimple/geometric/TorsionCoordinates.js';
import type { SpecialUnitaryCharacterExpression } from './UnitaryCharacterDescent.js';
import type {
  OrderedUnitaryConstituent,
  OrderedUnitaryComponent,
  UnitaryRegularScalar,
} from './OrderedUnitaryTypes.js';
import { UnitaryCharacterExpression } from './UnitaryCharacter.js';
import { compressLinearCharacter } from './LinearTraceDomain.js';
import type { GeneralLinearJordanCharacter, LinearJordanPrimary } from './LinearCharacterTypes.js';
import { determinantFourierWeight, linearTraceStatistics } from './LinearTraceComponents.js';
import { linearGaussProduct } from './LinearTraceGauss.js';
import { linearWeylSign } from './LinearCharacterExpansion.js';

/** Unit character alpha at −1 with the exponent of the Hermitian cut formula. */
export function unitaryRegularSign(scalar: UnitaryRegularScalar, fieldSize: bigint): bigint {
  const d = BigInt(scalar.order);
  if ((fieldSize + 1n) % d !== 0n) {
    throw new RangeError('The unitary self-twist order must divide q+1');
  }
  let sign = 1n;
  if (scalar.order % 2 === 0 && scalar.minusOnePower === 1) {
    sign = (-1n) ** ((fieldSize + 1n) / d);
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

/** Build q-free divisor components with ordinary GU rows in dimensions n/d.
 * Polynomial factors include both Weyl signs, flag reversal, the class mark and Fourier weight.
 * alpha(-1) and the middle Gauss sum remain typed finite-field factors. */
export function unitaryTraceComponents(
  source: SpecialUnitaryCharacterExpression,
  selection: OrderedUnitaryConstituent,
  maximumTerms: number,
): readonly OrderedUnitaryComponent[] {
  const budget = enumerationBudget(maximumTerms, 'maximumTerms');
  const h = selection.order,
    n = source.parameter.dimension;
  if (n % h !== 0) {
    throw new RangeError('The constituent order must divide the natural dimension');
  }
  const components: OrderedUnitaryComponent[] = [
    Object.freeze({
      order: 1,
      coefficient: new RationalLaurentPolynomial(1, h),
      source: source.lift,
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
    if (h % d !== 0 || source.parameter.unipotentPartition.some((k) => k % d !== 0)) {
      continue;
    }
    const compressed = compressLinearCharacter(source.character, selection, d);
    const primary = source.parameter.parameter.primary.map((p) =>
      Object.freeze({
        ...p,
        partition: Object.freeze(p.partition.map((k) => k / d)),
      }),
    );
    const m = n / d;
    const { shift, sign, regularScalar } = unitaryTraceWeight(
      n,
      d,
      primary,
      source.character,
      compressed.character,
    );
    const r = determinantFourierWeight(
      d,
      source.parameter.labelPower + selection.originPower - selection.index,
    );
    const coefficient = new RationalLaurentPolynomial(q.pow(shift).mul(sign * r), h);
    const smaller = new UnitaryCharacterExpression(
      rootdatum('u', m),
      compressed.character,
      primary,
      budget,
    );
    count += smaller.terms.length;
    if (count > budget) {
      throw new RangeError('The ordered SU formula exceeds maximumTerms');
    }
    components.push(
      Object.freeze({
        order: d,
        coefficient,
        regularScalar,
        source: smaller,
        coordinates: compressed.coordinates,
      }),
    );
  }
  if (count > budget) {
    throw new RangeError('The ordered SU formula exceeds maximumTerms');
  }
  return Object.freeze(components);
}
