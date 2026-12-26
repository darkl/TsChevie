import { q } from '../../../../../algebra/LaurentPolynomial.js';
import { Rational } from '../../../../../algebra/Rational.js';
import { RationalLaurentPolynomial } from '../../../../../algebra/RationalLaurentPolynomial.js';
import { rootdatum } from '../../../../../rootdata/RootDatumConstructors.js';
import { GeneralLinearCharacterExpression } from '../GeneralLinearCharacter.js';
import type { GeneralLinearJordanCharacter, LinearJordanPrimary } from '../LinearCharacterTypes.js';
import { compressLinearCharacter } from './LinearTraceDomain.js';
import type {
  OrderedLinearConstituent,
  OrderedLinearComponent,
  CompressedLinearCoordinate,
} from './OrderedLinearTypes.js';
import type { OrderedUnitaryConstituent, OrderedUnitaryComponent } from './OrderedUnitaryTypes.js';
import { UnitaryCharacterExpression } from '../UnitaryCharacter.js';
import {
  determinantFourierWeight,
  linearTraceStatistics,
  unitaryTraceWeight,
} from './TraceWeights.js';

type Component = OrderedLinearComponent | OrderedUnitaryComponent;

interface Compression {
  readonly order: number;
  readonly dimension: number;
  readonly primary: readonly LinearJordanPrimary[];
  readonly character: GeneralLinearJordanCharacter;
  readonly coordinates: readonly CompressedLinearCoordinate[];
  coefficient(shift: number, sign: number): RationalLaurentPolynomial;
}

/** The identity intertwiner contributes the original full-group row divided by h. */
function identityTrace<S extends Component['source']>(source: S, order: number) {
  const coordinates = source.character.factors.map((_, sourceCoordinate) =>
    Object.freeze({ sourceCoordinate, frobeniusPower: 0, power: 1, shift: new Rational(0) }),
  );
  return Object.freeze({
    order: 1,
    coefficient: new RationalLaurentPolynomial(1, order),
    source,
    coordinates: Object.freeze(coordinates),
  });
}

/**
 * Cyclic Fourier decomposition for a rational determinant stabilizer of order h.
 * A divisor d contributes exactly when it divides every Jordan length. A single
 * row includes its Ramanujan weight here. A packet leaves it for the final
 * Fourier sum so all rows use the same compressed full-group characters.
 */
function divisorTraces<C extends Component>(
  identity: C,
  selection: OrderedLinearConstituent,
  labelPower: number | undefined,
  budget: number,
  group: 'SL' | 'SU',
  compress: (data: Compression) => C,
): readonly C[] {
  const { source } = identity;
  const h = selection.order;
  const n = source.naturalWeights.length;
  if (n % h !== 0) {
    throw new RangeError('The constituent order must divide the natural dimension');
  }

  const components: C[] = [];
  let count = 0;
  function append(component: C): void {
    count += component.source.terms.length;
    if (count > budget) {
      throw new RangeError(`The ordered ${group} formula exceeds maximumTerms`);
    }
    components.push(component);
  }

  append(identity);
  for (let d = 2; d <= h; d++) {
    if (
      h % d !== 0 ||
      source.parameter.some((p) => p.partition.some((length) => length % d !== 0))
    ) {
      continue;
    }
    const { character, coordinates } = compressLinearCharacter(source.character, selection, d);
    const primary = source.parameter.map((p) =>
      Object.freeze({
        ...p,
        partition: Object.freeze(p.partition.map((length) => length / d)),
      }),
    );
    let weight = 1;
    if (labelPower !== undefined) {
      weight = determinantFourierWeight(d, labelPower + selection.originPower - selection.index);
    }

    append(
      compress({
        order: d,
        dimension: n / d,
        primary,
        character,
        coordinates,
        coefficient(shift: number, sign: number): RationalLaurentPolynomial {
          return new RationalLaurentPolynomial(q.pow(shift).mul(sign * weight), h);
        },
      }),
    );
  }
  return Object.freeze(components);
}

/** GL compression with its Whittaker permutation sign and formal Gauss product. */
export function linearTraceComponents(
  source: GeneralLinearCharacterExpression,
  selection: OrderedLinearConstituent,
  budget: number,
  labelPower?: number,
): readonly OrderedLinearComponent[] {
  return divisorTraces<OrderedLinearComponent>(
    identityTrace(source, selection.order),
    selection,
    labelPower,
    budget,
    'SL',
    ({ order, dimension, primary, character, coordinates, coefficient }) => {
      const { k, b } = linearTraceStatistics(primary);
      return Object.freeze({
        order,
        coefficient: coefficient((order - 1) * k, (-1) ** ((order - 1) * b)),
        gauss: Object.freeze({ kind: 'gauss-product' as const, order, power: dimension }),
        source: new GeneralLinearCharacterExpression(
          rootdatum('gl', dimension),
          character,
          primary,
          budget,
        ),
        coordinates,
      });
    },
  );
}

/** GU compression with both Weyl signs, flag reversal and the Hermitian regular scalar. */
export function unitaryTraceComponents(
  source: UnitaryCharacterExpression,
  selection: OrderedUnitaryConstituent,
  budget: number,
  labelPower?: number,
): readonly OrderedUnitaryComponent[] {
  return divisorTraces<OrderedUnitaryComponent>(
    identityTrace(source, selection.order),
    selection,
    labelPower,
    budget,
    'SU',
    ({ order, dimension, primary, character, coordinates, coefficient }) => {
      const { shift, sign, regularScalar } = unitaryTraceWeight(
        source.naturalWeights.length,
        order,
        primary,
        source.character,
        character,
      );
      return Object.freeze({
        order,
        coefficient: coefficient(shift, sign),
        regularScalar,
        source: new UnitaryCharacterExpression(
          rootdatum('u', dimension),
          character,
          primary,
          budget,
        ),
        coordinates,
      });
    },
  );
}
