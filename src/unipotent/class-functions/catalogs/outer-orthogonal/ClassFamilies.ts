import { ONE, q, type LaurentPolynomial } from '../../../../algebra/LaurentPolynomial.js';
import type { RootDatum } from '../../../../rootdata/RootDatum.js';
import type { RootDatumCoset } from '../../../../rootdata/RootDatumCoset.js';
import { orthogonalFactorOrder } from '../../symbolic/orthogonal/OrthogonalBlockClasses.js';
import { traceOrbitCount } from '../TraceOrbitCounts.js';
import type { EvenGOFullParameter, EvenOrthogonalFullProfile } from './FullClassTypes.js';
import {
  RationalLaurentPolynomial,
  type ValuePolynomial,
} from '../../../../algebra/RationalLaurentPolynomial.js';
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
  readonly centralizer: () => LaurentPolynomial;
  readonly chart: () => EvenClassChart<P>;
  readonly multiplicity: RationalLaurentPolynomial;
  readonly conditions: EvenFamilyData<P>['conditions'];
}

type Datum = RootDatum | RootDatumCoset;

interface Frame {
  readonly group: RootDatum;
  readonly coset?: RootDatumCoset;
  readonly specialOrthogonal: Datum;
  readonly rank: number;
  readonly form: 'split' | 'nonsplit';
  readonly target: 'O' | 'GO' | 'PGO';
}

/** The same isometry frame, scalar fibre and trace orbits on both Dickson components. */
export abstract class EvenClassCatalog<
  Profile extends EvenOrthogonalFullProfile,
  Family extends EvenFamilyData<Isometry | EvenGOFullParameter>,
> implements Frame
{
  /** Original vector datum or adjoint datum for PGO. */
  readonly group: RootDatum;
  readonly coset?: RootDatumCoset;
  /** The SO vector frame used for rational marks and character evaluation. */
  readonly specialOrthogonal: Datum;
  readonly rank: number;
  readonly form: Frame['form'];
  readonly characteristic = 2 as const;
  /** The full group in which centralizers and multiplicities are measured. */
  readonly target: Frame['target'];
  readonly #scalars: LaurentPolynomial;
  #order?: LaurentPolynomial;

  protected constructor(frame: Frame) {
    this.group = frame.group;
    if (frame.coset !== undefined) {
      this.coset = frame.coset;
    }
    this.specialOrthogonal = frame.specialOrthogonal;
    this.rank = frame.rank;
    this.form = frame.form;
    this.target = frame.target;
    this.#scalars = ONE;
    if (frame.target === 'GO') {
      this.#scalars = q.sub(1);
    }
  }

  /** Scalar multiplicity of each isometry family in the selected target. */
  protected get scalars(): LaurentPolynomial {
    return this.#scalars;
  }

  /** Order of the full group, including both Dickson components. */
  get groupOrder(): LaurentPolynomial {
    return (this.#order ??= orthogonalFactorOrder(this.rank, this.form).mul(2).mul(this.scalars));
  }

  /** Number of classes on the components represented by this catalog. */
  abstract get classCountFormula(): ValuePolynomial;

  /** Stream the symbolic families with rational marks and representative constraints. */
  abstract get classTypes(): Iterable<Family, void, undefined>;

  /** Resolve one family profile without enumerating its neighbours. */
  abstract classInfo(profile: Profile): Family;

  /** Count classes in the catalog at one power of two, without enumerating families. */
  classCount(fieldSize: number | bigint): bigint {
    return this.classCountFormula.evaluate(evenOrthogonalField(fieldSize)).toBigInt();
  }

  /** Number of nonzero degree-d trace orbits with the indicated splitting sign. */
  orbitCount(degree: number, sign: 1 | -1): RationalLaurentPolynomial {
    return traceOrbitCount(degree, sign, 'square', 2);
  }

  /** Stream nonempty families with exact finite counts, centralizers and class sizes. */
  specialize(fieldSize: number | bigint): Iterable<NumericEvenFamily<Family>, void, undefined> {
    return numericEvenFamilies(this.classTypes, evenOrthogonalField(fieldSize));
  }

  /** Read the normalized isometry in the correct scalar chart. */
  protected isometry<T extends Isometry>(parameter: T | { readonly orthogonal: T }): T {
    if ('orthogonal' in parameter) {
      if (this.target === 'GO') {
        return parameter.orthogonal;
      }
    } else if (this.target !== 'GO') {
      return parameter;
    }
    throw new RangeError('Only GO uses a multiplier and a normalized isometry');
  }

  /** A profile generates canonical coordinates. An explicit chart retains its names. */
  protected parameterFor(input: Profile | Family['parameter']): Family['parameter'] {
    if ('primary' in input) {
      return this.classInfo(input).parameter;
    }
    return input;
  }

  /** Both components have the same scalar fibre, centralizer scaling and specialization rules. */
  protected family<P, Label extends { readonly name: string }>(
    label: Label,
    input: RecordInput<P>,
  ): Readonly<Label & EvenFamilyData<P>> {
    const { multiplicity, conditions } = input;
    const { scalars } = this;
    const groupOrder = () => this.groupOrder;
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
        return (size ??= rationalClassSize(groupOrder(), order()));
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
}

/** Discard empty families before reading any of their centralizers or representative data. */
function* numericEvenFamilies<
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
