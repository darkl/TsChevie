import { q, type LaurentPolynomial } from '../../../../algebra/LaurentPolynomial.js';
import { RationalLaurentPolynomial } from '../../../../algebra/RationalLaurentPolynomial.js';
import { validatedEigenvalues } from '../../symbolic/ConstrainedSpecialization.js';
import type { DeligneLusztigExpressionSpecialization } from '../../symbolic/ExpressionTypes.js';
import { symbolicConstant, symbolicElement } from '../../symbolic/SymbolicElements.js';
import { orthogonalScalarData } from '../../irreducible/orthogonal-variants/OrthogonalSimilitudeExpression.js';
import type { EvenOrthogonalSimilitudeParameter } from '../../irreducible/orthogonal-variants/OrthogonalSimilitudeTypes.js';
import type {
  EvenFieldData,
  EvenFieldOrthogonalOuterClass,
} from '../../irreducible/full-orthogonal/OuterTypes.js';
import { evenOrthogonalField } from '../orthogonal/CharacteristicTwoCatalog.js';
import type { EvenOrthogonalCharacteristicTwoParameter } from '../orthogonal/CharacteristicTwoTypes.js';
import { rationalClassSize, realizableProfiles } from '../PrimaryCounting.js';
import { traceOrbitKeys, type DecoratedTraceOrbit } from '../TraceOrbits.js';
import type { EvenFamilyData, NumericEvenFamily } from './OuterClassTypes.js';

type Isometry = EvenFieldOrthogonalOuterClass | EvenOrthogonalCharacteristicTwoParameter;
type Source<T> = Pick<EvenFieldData, 'elements' | 'conditions'> & { readonly parameter: T };

/** A marked class in either component with all constraints on its eigenvalues and scalar. */
export interface EvenClassChart<P> extends Source<P> {
  readonly isometry: Isometry;
}

/** Keep the original coordinates on the unique rational isometry representing an O or PGO class. */
export function isometryChart<T extends Isometry>(data: Source<T>): EvenClassChart<T> {
  return {
    parameter: data.parameter,
    isometry: data.parameter,
    elements: data.elements,
    conditions: data.conditions,
  };
}

/** Attach the scalar square root to an already normalized isometry. */
export function similitudeChart<T extends Isometry>(
  data: Source<T>,
  supplied?: Pick<EvenOrthogonalSimilitudeParameter, 'multiplier' | 'scalarRoot'>,
): EvenClassChart<EvenOrthogonalSimilitudeParameter & { readonly orthogonal: T }> {
  const scalar = supplied ?? { multiplier: symbolicElement('mu', { fieldDegree: 1 }) };
  const { multiplier, root, condition } = orthogonalScalarData(scalar, true);
  return {
    parameter: Object.freeze({ orthogonal: data.parameter, multiplier, scalarRoot: root }),
    isometry: data.parameter,
    elements: Object.freeze([...data.elements, multiplier, root]),
    conditions: Object.freeze([...data.conditions, condition]),
  };
}

/** Recover partition decorations after the common GL/U normalizer has coalesced aliases. */
export function primaryFromCycles(parameter: Isometry): readonly DecoratedTraceOrbit[] {
  return parameter.cycles.map((c) => {
    if (c.unipotentPartition === undefined) {
      throw new Error('Missing normalized primary partition');
    }
    return { degree: c.length, sign: c.sign, partition: c.unipotentPartition };
  });
}

interface RecordInput<P> {
  readonly groupOrder: () => LaurentPolynomial;
  readonly centralizer: () => LaurentPolynomial;
  readonly scalars: LaurentPolynomial;
  readonly chart: () => EvenClassChart<P>;
  readonly multiplicity: RationalLaurentPolynomial;
  readonly conditions: EvenFamilyData<P>['conditions'];
}

/** Both components have the same scalar fibre, centralizer scaling and specialization rules. */
export function evenFamily<P, Label extends { readonly name: string }>(
  label: Label,
  input: RecordInput<P>,
): Readonly<Label & EvenFamilyData<P>> {
  const { scalars, multiplicity, conditions } = input;
  const classMultiplicity = new RationalLaurentPolynomial(
    multiplicity.numerator.mul(scalars),
    multiplicity.denominator,
  );
  let source: EvenClassChart<P> | undefined;
  const chart = (): EvenClassChart<P> => (source ??= input.chart());
  let centralizer: LaurentPolynomial | undefined;
  const order = (): LaurentPolynomial => (centralizer ??= input.centralizer().mul(scalars));
  let size: RationalLaurentPolynomial | undefined;
  const common: EvenFamilyData<P> = {
    get parameter() {
      return chart().parameter;
    },
    get traceOrbits() {
      return traceOrbitKeys(chart().isometry.cycles, symbolicConstant(1));
    },
    conditions,
    get representativeConditions() {
      return chart().conditions;
    },
    classMultiplicity,
    scalarFiber: q.sub(1),
    get centralizerOrderPolynomial() {
      return order();
    },
    get classSizePolynomial() {
      return (size ??= rationalClassSize(input.groupOrder(), order()));
    },
    classExists(fieldSize: number | bigint): boolean {
      return classMultiplicity.evaluate(evenOrthogonalField(fieldSize)).toBigInt() > 0n;
    },
    validateRepresentative(
      options: Pick<DeligneLusztigExpressionSpecialization, 'fieldSize' | 'eigenvalues'>,
    ): void {
      const { elements, conditions } = chart();
      validatedEigenvalues(elements, conditions, options);
    },
  };
  // Preserve lazy Springer and connected-class getters when combining the records.
  return Object.freeze(
    Object.defineProperties(common, Object.getOwnPropertyDescriptors(label)) as Label &
      EvenFamilyData<P>,
  );
}

/** Discard empty families before reading any of their centralizers or representative data. */
export function* numericEvenFamilies<
  F extends Pick<
    EvenFamilyData<Isometry>,
    'classMultiplicity' | 'centralizerOrderPolynomial' | 'classSizePolynomial'
  >,
>(families: Iterable<F>, fieldSize: bigint): Generator<NumericEvenFamily<F>, void, undefined> {
  for (const [family, count] of realizableProfiles(families, fieldSize)) {
    yield Object.freeze({
      family,
      fieldSize,
      classMultiplicity: count,
      get centralizerOrder() {
        return family.centralizerOrderPolynomial.evaluate(fieldSize).toBigInt();
      },
      get classSize() {
        return family.classSizePolynomial.evaluate(fieldSize).toBigInt();
      },
    });
  }
}
