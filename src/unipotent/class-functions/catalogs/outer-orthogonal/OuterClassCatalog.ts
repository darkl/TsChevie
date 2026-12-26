import { ONE, q, type LaurentPolynomial } from '../../../../algebra/LaurentPolynomial.js';
import { RationalLaurentPolynomial } from '../../../../algebra/RationalLaurentPolynomial.js';
import type { RootDatum } from '../../../../rootdata/RootDatum.js';
import type { RootDatumCoset } from '../../../../rootdata/RootDatumCoset.js';
import type { DeligneLusztigExpressionSpecialization } from '../../symbolic/ExpressionTypes.js';
import { validatedEigenvalues } from '../../symbolic/ConstrainedSpecialization.js';
import { orthogonalFactorOrder } from '../../symbolic/orthogonal/OrthogonalBlockClasses.js';
import { symbolicConstant, symbolicElement } from '../../symbolic/SymbolicElements.js';
import {
  orthogonalCharacterDomain,
  type OrthogonalCharacterDomain,
} from '../../irreducible/orthogonal/OrthogonalCharacterDomain.js';
import { projectiveOrthogonalDomain } from '../../irreducible/gso/projective/ProjectiveOrthogonalDomain.js';
import { outerClassData } from '../../irreducible/full-orthogonal/OuterClasses.js';
import {
  evenOrthogonalOuterCharacterExpression,
  type EvenOrthogonalOuterCharacterExpression,
} from '../../irreducible/full-orthogonal/OuterExpression.js';
import type {
  EvenFieldData,
  EvenFieldOrthogonalOuterClass,
  OrthogonalExtension,
} from '../../irreducible/full-orthogonal/OuterTypes.js';
import {
  evenOrthogonalSimilitudeCharacterExpression,
  orthogonalScalarData,
  type EvenOrthogonalSimilitudeCharacterExpression,
} from '../../irreducible/orthogonal-variants/OrthogonalSimilitudeExpression.js';
import { evenOrthogonalField } from '../orthogonal/CharacteristicTwoCatalog.js';
import type { EvenOrthogonalCharacteristicTwoCharacter } from '../orthogonal/CharacteristicTwoTypes.js';
import { orthogonalCentralizerOrder } from '../orthogonal/OrthogonalJordanData.js';
import { rationalClassSize, realizableProfiles } from '../PrimaryCounting.js';
import { traceOrbitCount } from '../TraceOrbitCounts.js';
import { jordanCycles, traceOrbitKeys, traceOrbitMultiplicity } from '../TraceOrbits.js';
import {
  outerFamilyLabel,
  outerRefinements,
  OuterLocalLabels,
  type OuterFamilyLabel,
} from './OuterClassLabels.js';
import { outerClassCount, outerFixedCentralizer } from './OuterClassOrders.js';
import type {
  EvenGOOuterCharacter,
  EvenGOOuterParameter,
  EvenOrthogonalOuterClassInfo,
  EvenOrthogonalOuterProfile,
  EvenOrthogonalOuterShape,
  NumericEvenOrthogonalOuterClassInfo,
} from './OuterClassTypes.js';

type Datum = RootDatum | RootDatumCoset;
type OuterParameter = EvenFieldOrthogonalOuterClass | EvenGOOuterParameter;
interface Chart<P> extends Pick<EvenFieldData, 'elements' | 'conditions'> {
  readonly isometry: EvenFieldOrthogonalOuterClass;
  readonly parameter: P;
}

function outerData(domain: OrthogonalCharacterDomain, parameter: OuterParameter): EvenFieldData {
  let isometry: EvenFieldOrthogonalOuterClass;
  if ('orthogonal' in parameter) {
    isometry = parameter.orthogonal;
  } else {
    isometry = parameter;
  }
  const data = outerClassData(domain, isometry);
  if (!('fixedRank' in data)) {
    throw new RangeError('Select a Dickson-odd class in characteristic two');
  }
  return data;
}

/** Common outer class families in the unique rational isometry frame at even q. */
abstract class OuterFamilies<P extends OuterParameter> {
  readonly group: RootDatum;
  readonly coset?: RootDatumCoset;
  /** Vector datum used for local marks and ordinary values, including for PGO. */
  readonly specialOrthogonal: Datum;
  readonly rank: number;
  readonly form: EvenFieldData['fixedForm'];
  readonly characteristic = 2 as const;
  /** Full group whose centralizers and family multiplicities are returned. */
  readonly target: 'O' | 'GO' | 'PGO';
  readonly #domain: OrthogonalCharacterDomain;
  readonly #locals = new OuterLocalLabels();
  readonly #scalars: LaurentPolynomial;
  #count?: LaurentPolynomial;
  #order?: LaurentPolynomial;

  protected constructor(input: Datum, target: 'O' | 'GO' | 'PGO') {
    let projective;
    if (target === 'PGO') {
      projective = projectiveOrthogonalDomain(input);
    }
    this.specialOrthogonal = projective?.specialOrthogonal ?? input;
    const domain = orthogonalCharacterDomain(this.specialOrthogonal, { kind: 'even-orthogonal' });
    this.#domain = domain;
    const { group, coset } = projective ?? domain;
    this.group = group;
    if (coset !== undefined) {
      this.coset = coset;
    }
    this.rank = domain.rank;
    this.form = domain.form;
    this.target = target;
    this.#scalars = ONE;
    if (target === 'GO') {
      this.#scalars = q.sub(1);
    }
  }

  /** Order of the full group, including both Dickson components. */
  get groupOrder(): LaurentPolynomial {
    return (this.#order ??= orthogonalFactorOrder(this.rank, this.form).mul(2).mul(this.#scalars));
  }

  /** Total number of outer rational classes, computed by generating series. */
  get classCountFormula(): LaurentPolynomial {
    return (this.#count ??= outerClassCount(this.rank).mul(this.#scalars));
  }

  /** Count the Dickson-odd classes over one power of two. */
  classCount(fieldSize: number | bigint): bigint {
    return this.classCountFormula.evaluate(evenOrthogonalField(fieldSize)).toBigInt();
  }

  /** Number of nonzero degree-d trace orbits with the specified splitting sign. */
  orbitCount(degree: number, sign: 1 | -1): RationalLaurentPolynomial {
    return traceOrbitCount(degree, sign, 'square', 2);
  }

  /** Stream the symbolic families with every rational mark in the complementary Witt form. */
  get classTypes(): Iterable<EvenOrthogonalOuterClassInfo<P>, void, undefined> {
    return this.#families();
  }

  *#families(): Generator<EvenOrthogonalOuterClassInfo<P>, void, undefined> {
    for (const label of this.#locals.labels(this.#domain)) {
      yield this.#family(label);
    }
  }

  /** Resolve one marked profile directly, with formal eigenvalues x1, x2, ... .
   * @throws RangeError for incompatible dimensions, Dickson parity, Witt form or coordinates.
   */
  classInfo(profile: EvenOrthogonalOuterProfile): EvenOrthogonalOuterClassInfo<P> {
    return this.#family(outerFamilyLabel(this.#domain, profile));
  }

  /** Stream rational choices over a fixed partition. Supply epsilonZeroParts
   * to fix the geometric support. Each result has its own marked ordinary input.
   * @example
   * const families = evenOrthogonalOuterClassTypes(rootdatum('so', 8));
   * const pair = [...families.refinements({primary: [], fixed: {partition: [6, 1, 1]}})];
   */
  *refinements(
    shape: EvenOrthogonalOuterShape,
  ): Generator<EvenOrthogonalOuterClassInfo<P>, void, undefined> {
    for (const label of outerRefinements(this.#domain, shape)) {
      yield this.#family(label);
    }
  }

  /** Recover the family of supplied Jordan data while retaining its eigenvalue variables.
   * Equal symbolic reciprocal or Frobenius orbits combine before partition sorting.
   * @returns The family profile and the normalized chart for this representative.
   * @throws RangeError for an invalid isometry chart or incompatible scalar data.
   */
  recognize(parameter: P): EvenOrthogonalOuterClassInfo<P> {
    const hasMultiplier = 'orthogonal' in parameter;
    if (hasMultiplier !== (this.target === 'GO')) {
      throw new RangeError('Only GO uses a multiplier and a normalized isometry');
    }
    const data = outerData(this.#domain, parameter);
    const primary = data.parameter.cycles.map((c) => {
      if (c.unipotentPartition === undefined) {
        throw new Error('Missing normalized primary partition');
      }
      return { degree: c.length, sign: c.sign, partition: c.unipotentPartition };
    });
    const label = outerFamilyLabel(this.#domain, { primary, fixed: data.parameter.fixed });
    return this.#family(label, this.chart(data, parameter));
  }

  /** Leave explicitly named coordinates untouched when evaluating a supplied chart. */
  protected parameterFor(input: EvenOrthogonalOuterProfile | P): P {
    if ('primary' in input) {
      return this.classInfo(input).parameter;
    }
    return input;
  }

  /** Include the scalar relation precisely in the similitude chart. */
  protected abstract chart(data: EvenFieldData, parameter?: P): Chart<P>;

  #family(label: OuterFamilyLabel, supplied?: Chart<P>): EvenOrthogonalOuterClassInfo<P> {
    const { primary, fixed, fixedRank, fixedForm, blocks, summands } = label;
    const profile = Object.freeze({ primary, fixed });
    const supply = traceOrbitMultiplicity(primary, (d, s) => this.orbitCount(d, s));
    const scalars = this.#scalars;
    const { numerator, denominator } = supply.multiplicity;
    const classMultiplicity = new RationalLaurentPolynomial(numerator.mul(scalars), denominator);

    const unit = symbolicConstant(1);
    const fixedClass = { kind: 'even-field', cycles: [], fixed: summands } as const;
    const local = () => this.#locals.springer(fixedRank, fixedForm).classInfo(fixedClass);
    let source = supplied;
    const chart = (): Chart<P> =>
      (source ??= this.chart(
        outerData(this.#domain, {
          ...fixedClass,
          cycles: jordanCycles(primary, unit),
        }),
      ));

    let centralizer: LaurentPolynomial | undefined;
    const order = (): LaurentPolynomial =>
      (centralizer ??= outerFixedCentralizer(fixed, blocks, summands)
        .mul(orthogonalCentralizerOrder(primary, undefined, undefined, 1n, false))
        .mul(scalars));
    const size = () => rationalClassSize(this.groupOrder, order());

    return Object.freeze({
      name: JSON.stringify({ form: this.form, primary, fixed }),
      profile,
      fixedRank,
      fixedForm,
      componentBlocks: blocks,
      get localClass() {
        return local();
      },
      get parameter() {
        return chart().parameter;
      },
      get traceOrbits() {
        return traceOrbitKeys(chart().isometry.cycles, unit);
      },
      conditions: Object.freeze([
        { kind: 'characteristic-is', prime: 2 } as const,
        ...supply.conditions,
      ]),
      get representativeConditions() {
        return chart().conditions;
      },
      classMultiplicity,
      scalarFiber: q.sub(1),
      get centralizerOrderPolynomial() {
        return order();
      },
      get classSizePolynomial() {
        return size();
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
    });
  }

  /** Stream only nonempty families at the selected power of two. */
  specialize(
    fieldSize: number | bigint,
  ): Iterable<NumericEvenOrthogonalOuterClassInfo<P>, void, undefined> {
    return this.#numeric(evenOrthogonalField(fieldSize));
  }

  *#numeric(fieldSize: bigint): Generator<NumericEvenOrthogonalOuterClassInfo<P>, void, undefined> {
    for (const [family, count] of realizableProfiles(this.classTypes, fieldSize)) {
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
}

/** Outer classes of O or of its canonical copy in PGO at even q. */
export class EvenOrthogonalOuterClassCatalog extends OuterFamilies<EvenFieldOrthogonalOuterClass> {
  /** Use the SO vector frame for O, or the adjoint frame with its vector fork for PGO. */
  constructor(input: Datum, target: 'O' | 'PGO' = 'O') {
    if (target !== 'O' && target !== 'PGO') {
      throw new RangeError('Select O or PGO for normalized isometries');
    }
    super(input, target);
    Object.freeze(this);
  }

  protected chart(data: EvenFieldData): Chart<EvenFieldOrthogonalOuterClass> {
    return {
      parameter: data.parameter,
      isometry: data.parameter,
      elements: data.elements,
      conditions: data.conditions,
    };
  }

  /** Evaluate either ordered extension or an induced row on a profile or marked isometry.
   * @param extension Use the sign returned by evenOrthogonalOuterExtensionData for induction order.
   * Choose 'induced' for a noninvariant SO character.
   */
  expression(
    character: EvenOrthogonalCharacteristicTwoCharacter,
    input: EvenOrthogonalOuterProfile | EvenFieldOrthogonalOuterClass,
    extension: OrthogonalExtension,
    maximumTerms?: number,
  ): EvenOrthogonalOuterCharacterExpression {
    return evenOrthogonalOuterCharacterExpression(
      this.specialOrthogonal,
      character,
      this.parameterFor(input),
      extension,
      maximumTerms,
    );
  }
}

/** Outer GO classes in characteristic two with all multipliers. */
export class EvenGOOuterClassCatalog extends OuterFamilies<EvenGOOuterParameter> {
  /** Use the vector datum of SO in either Witt form. */
  constructor(input: Datum) {
    super(input, 'GO');
    Object.freeze(this);
  }

  protected chart(
    data: EvenFieldData,
    supplied?: EvenGOOuterParameter,
  ): Chart<EvenGOOuterParameter> {
    const scalar = supplied ?? { multiplier: symbolicElement('mu', { fieldDegree: 1 }) };
    const { multiplier, root, condition } = orthogonalScalarData(scalar, true);
    return {
      parameter: Object.freeze({ orthogonal: data.parameter, multiplier, scalarRoot: root }),
      isometry: data.parameter,
      elements: Object.freeze([...data.elements, multiplier, root]),
      conditions: Object.freeze([...data.conditions, condition]),
    };
  }

  /** Evaluate an O row tensored with a character of the unique scalar square root.
   * A profile introduces a multiplier named mu. A supplied chart retains its own names.
   */
  expression(
    character: EvenGOOuterCharacter,
    input: EvenOrthogonalOuterProfile | EvenGOOuterParameter,
    maximumTerms?: number,
  ): EvenOrthogonalSimilitudeCharacterExpression {
    return evenOrthogonalSimilitudeCharacterExpression(
      { kind: 'go', specialOrthogonal: this.specialOrthogonal },
      character,
      this.parameterFor(input),
      maximumTerms,
    );
  }
}

/** Catalog Dickson-odd rational classes at even q, independently of a field size.
 * @param input The SO vector datum, or the adjoint PSO datum for PGO.
 * @param target Full group. GO uses an additional scalar coordinate.
 * @example
 * const classes = evenOrthogonalOuterClassTypes(rootdatum('so-', 8));
 * const symmetry = classes.classInfo({ primary: [], fixed: 'reflection' });
 */
export function evenOrthogonalOuterClassTypes(
  input: Datum,
  target?: 'O' | 'PGO',
): EvenOrthogonalOuterClassCatalog;
/** Select all multipliers in GO with the same marked isometry families. */
export function evenOrthogonalOuterClassTypes(input: Datum, target: 'GO'): EvenGOOuterClassCatalog;
export function evenOrthogonalOuterClassTypes(
  input: Datum,
  target: 'O' | 'PGO' | 'GO' = 'O',
): EvenOrthogonalOuterClassCatalog | EvenGOOuterClassCatalog {
  if (target === 'GO') {
    return new EvenGOOuterClassCatalog(input);
  }
  return new EvenOrthogonalOuterClassCatalog(input, target);
}
