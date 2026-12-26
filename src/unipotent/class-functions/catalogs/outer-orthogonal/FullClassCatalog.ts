import { ONE, q, type LaurentPolynomial } from '../../../../algebra/LaurentPolynomial.js';
import { RationalLaurentPolynomial } from '../../../../algebra/RationalLaurentPolynomial.js';
import type { RootDatum } from '../../../../rootdata/RootDatum.js';
import type { RootDatumCoset } from '../../../../rootdata/RootDatumCoset.js';
import type {
  EvenFieldOrthogonalOuterClass,
  OrthogonalExtension,
} from '../../irreducible/full-orthogonal/OuterTypes.js';
import { EvenOrthogonalFullCharacterExpression } from '../../irreducible/orthogonal-variants/FullOrthogonalExpression.js';
import {
  evenOrthogonalSimilitudeCharacterExpression,
  type EvenOrthogonalSimilitudeCharacterExpression,
} from '../../irreducible/orthogonal-variants/OrthogonalSimilitudeExpression.js';
import {
  characteristicTwoClassData,
  type CharacteristicTwoClassData,
} from '../../symbolic/orthogonal/CharacteristicTwoExpressions.js';
import {
  EvenOrthogonalCharacteristicTwoCatalog,
  evenOrthogonalField,
} from '../orthogonal/CharacteristicTwoCatalog.js';
import type {
  EvenOrthogonalCharacteristicTwoCharacter,
  EvenOrthogonalCharacteristicTwoInfo,
  EvenOrthogonalCharacteristicTwoParameter,
} from '../orthogonal/CharacteristicTwoTypes.js';
import {
  evenFamily,
  isometryChart,
  numericEvenFamilies,
  primaryFromCycles,
  similitudeChart,
  type EvenClassChart,
} from './ClassFamilies.js';
import { connectedFibre, selectConnected } from './ConnectedFusion.js';
import { twiceSplitCount } from './OuterClassOrders.js';
import {
  EvenGOOuterClassCatalog,
  EvenOrthogonalOuterClassCatalog,
  type OuterFamilies,
} from './OuterClassCatalog.js';
import type {
  EvenGOOuterParameter,
  EvenOrthogonalOuterClassInfo,
  EvenOrthogonalOuterProfile,
  NumericEvenFamily,
} from './OuterClassTypes.js';
import type {
  EvenGOConnectedParameter,
  EvenGOFullCharacter,
  EvenGOFullParameter,
  EvenOrthogonalConnectedProfile,
  EvenOrthogonalFullParameter,
  EvenOrthogonalFullProfile,
  EvenOrthogonalFusion,
} from './FullClassTypes.js';

type Datum = RootDatum | RootDatumCoset;
type Connected = EvenOrthogonalCharacteristicTwoParameter | EvenGOConnectedParameter;
type Outer = EvenFieldOrthogonalOuterClass | EvenGOOuterParameter;
type ClassInfo<C, O> = EvenOrthogonalFusion<C> | EvenOrthogonalOuterClassInfo<O>;

function isometry(parameter: Connected): EvenOrthogonalCharacteristicTwoParameter {
  if ('orthogonal' in parameter) {
    return parameter.orthogonal;
  }
  return parameter;
}

/** Shared class selection for the three full groups over fields of characteristic two. */
abstract class FullFamilies<C extends Connected, O extends Outer> {
  /** Original vector or adjoint frame. */
  readonly group: RootDatum;
  readonly coset?: RootDatumCoset;
  readonly specialOrthogonal: Datum;
  readonly rank: number;
  readonly form: 'split' | 'nonsplit';
  readonly characteristic = 2 as const;
  readonly target: 'O' | 'PGO' | 'GO';
  /** Connected SO catalog before fusion. */
  readonly connected: EvenOrthogonalCharacteristicTwoCatalog;
  /** Dickson-odd families, including rational refinements of an unmarked partition. */
  readonly outer: OuterFamilies<O>;
  readonly #scalars: LaurentPolynomial;
  #count?: RationalLaurentPolynomial;

  protected constructor(outer: OuterFamilies<O>) {
    this.outer = outer;
    this.group = outer.group;
    if (outer.coset !== undefined) {
      this.coset = outer.coset;
    }
    this.specialOrthogonal = outer.specialOrthogonal;
    this.connected = new EvenOrthogonalCharacteristicTwoCatalog(outer.specialOrthogonal);
    this.rank = outer.rank;
    this.form = outer.form;
    this.target = outer.target;
    this.#scalars = ONE;
    if (this.target === 'GO') {
      this.#scalars = q.sub(1);
    }
  }

  /** Exact order of the selected full group. */
  get groupOrder(): LaurentPolynomial {
    return this.outer.groupOrder;
  }

  /** Total number of rational classes in both components. The fractional
   * coefficients account for reciprocal pairs over all even fields. */
  get classCountFormula(): RationalLaurentPolynomial {
    if (this.#count === undefined) {
      const twice = twiceSplitCount(this.rank, this.form).mul(this.#scalars);
      this.#count = new RationalLaurentPolynomial(
        this.outer.classCountFormula.mul(4).add(twice),
        2,
      );
    }
    return this.#count;
  }

  /** Count every class without listing unipotent labels or assigning eigenvalues. */
  classCount(fieldSize: number | bigint): bigint {
    return this.classCountFormula.evaluate(evenOrthogonalField(fieldSize)).toBigInt();
  }

  /** Signed supply of primitive nonzero trace orbits over a formal field. */
  orbitCount(degree: number, sign: 1 | -1): RationalLaurentPolynomial {
    return this.outer.orbitCount(degree, sign);
  }

  /** Stream each full-isometry orbit once, followed by all Dickson-odd families. */
  get classTypes(): Iterable<ClassInfo<C, O>, void, undefined> {
    return this.#families();
  }

  *#families(): Generator<ClassInfo<C, O>, void, undefined> {
    for (const selected of this.connected.classTypes) {
      if (selected.profile.orientation !== 'odd') {
        yield this.#fusion(selected);
      }
    }
    yield* this.outer.classTypes;
  }

  /** Resolve a Dickson-odd profile, with its intrinsic or explicit fixed-primary mark. */
  classInfo(profile: EvenOrthogonalOuterProfile): EvenOrthogonalOuterClassInfo<O>;
  /** Resolve an SO profile and retain both labels whenever its O class splits.
   * With no fixed primary, omitted orientation selects the even representative. */
  classInfo(profile: EvenOrthogonalConnectedProfile): EvenOrthogonalFusion<C>;
  /** Resolve a profile on either Dickson component. */
  classInfo(profile: EvenOrthogonalFullProfile): ClassInfo<C, O>;
  classInfo(profile: EvenOrthogonalFullProfile): ClassInfo<C, O> {
    if (profile.fixed !== undefined) {
      if ('plusOne' in profile || 'orientation' in profile) {
        throw new RangeError('Use fixed for an outer class or an SO profile for a connected class');
      }
      return this.outer.classInfo(profile);
    }
    return this.#fusion(selectConnected(this.connected, profile));
  }

  /** Recover the family from a connected Jordan representative while preserving its orientation. */
  recognize(parameter: C): EvenOrthogonalFusion<C>;
  /** Recover the family from a marked Dickson-odd representative. */
  recognize(parameter: O): EvenOrthogonalOuterClassInfo<O>;
  /** Recover the family from marked Jordan data, retaining the supplied eigenvalue names. */
  recognize(parameter: C | O): ClassInfo<C, O>;
  recognize(parameter: C | O): ClassInfo<C, O> {
    const hasMultiplier = 'orthogonal' in parameter;
    if (hasMultiplier !== (this.target === 'GO')) {
      throw new RangeError('Only GO uses a multiplier and a normalized isometry');
    }
    if (this.isOuter(parameter)) {
      return this.outer.recognize(parameter);
    }
    return this.#recognizeConnected(parameter);
  }

  #recognizeConnected(parameter: C): EvenOrthogonalFusion<C> {
    const data = characteristicTwoClassData(isometry(parameter), this.rank, this.form);
    const selected = this.connected.classInfo({
      ...data.parameter,
      primary: primaryFromCycles(data.parameter),
    });
    return this.#fusion(selected, this.chart(data, parameter));
  }

  protected abstract isOuter(parameter: C | O): parameter is O;
  protected abstract chart(data: CharacteristicTwoClassData, supplied?: C): EvenClassChart<C>;

  #fusion(
    selected: EvenOrthogonalCharacteristicTwoInfo,
    supplied?: EvenClassChart<C>,
  ): EvenOrthogonalFusion<C> {
    const connectedClasses = connectedFibre(this.connected, selected);
    let centralizerIndex: 1 | 2 = 1;
    if (connectedClasses.length === 1) {
      centralizerIndex = 2;
    }
    return evenFamily(
      {
        component: 'connected' as const,
        name: this.form + ':' + selected.orthogonalName,
        profile: selected.profile,
        connectedClasses,
        centralizerIndex,
        isSemisimple: selected.isSemisimple,
      },
      {
        groupOrder: () => this.groupOrder,
        scalars: this.#scalars,
        multiplicity: selected.classMultiplicity,
        conditions: selected.conditions,
        centralizer: () => selected.centralizerOrderPolynomial.mul(centralizerIndex),
        chart: () =>
          supplied ??
          this.chart(characteristicTwoClassData(selected.parameter, this.rank, this.form)),
      },
    );
  }

  /** Stream nonempty class families at a power of two with their finite sizes and multiplicities. */
  specialize(
    fieldSize: number | bigint,
  ): Iterable<NumericEvenFamily<ClassInfo<C, O>>, void, undefined> {
    return numericEvenFamilies(this.classTypes, evenOrthogonalField(fieldSize));
  }

  /** Turn a profile into an evaluator input while keeping explicit charts unchanged. */
  protected parameterFor(input: EvenOrthogonalFullProfile | C | O): C | O {
    if ('primary' in input) {
      return this.classInfo(input).parameter;
    }
    return input;
  }
}

/** Full O or PGO class families over all even fields in the chosen vector frame. */
export class EvenOrthogonalFullClassCatalog extends FullFamilies<
  EvenOrthogonalCharacteristicTwoParameter,
  EvenFieldOrthogonalOuterClass
> {
  /** Use the vector datum for O or the adjoint datum with vector fork for PGO. */
  constructor(input: Datum, target: 'O' | 'PGO' = 'O') {
    super(new EvenOrthogonalOuterClassCatalog(input, target));
    Object.freeze(this);
  }

  protected isOuter(
    parameter: EvenOrthogonalFullParameter,
  ): parameter is EvenFieldOrthogonalOuterClass {
    return parameter.kind === 'even-field';
  }

  protected chart(
    data: CharacteristicTwoClassData,
  ): EvenClassChart<EvenOrthogonalCharacteristicTwoParameter> {
    return isometryChart(data);
  }

  /** Evaluate the same ordered O row on either component. An induced pair restricts
   * to the sum of the two SO rows and vanishes on the outer component. */
  expression(
    character: EvenOrthogonalCharacteristicTwoCharacter,
    input: EvenOrthogonalFullProfile | EvenOrthogonalFullParameter,
    extension: OrthogonalExtension,
    maximumTerms?: number,
  ): EvenOrthogonalFullCharacterExpression {
    return new EvenOrthogonalFullCharacterExpression(
      this.specialOrthogonal,
      character,
      this.parameterFor(input),
      extension,
      maximumTerms,
    );
  }
}

/** Full GO class families in characteristic two, with independent scalar coordinate. */
export class EvenGOFullClassCatalog extends FullFamilies<
  EvenGOConnectedParameter,
  EvenGOOuterParameter
> {
  /** Use the vector datum of SO in either Witt form. */
  constructor(input: Datum) {
    super(new EvenGOOuterClassCatalog(input));
    Object.freeze(this);
  }

  protected isOuter(parameter: EvenGOFullParameter): parameter is EvenGOOuterParameter {
    return parameter.orthogonal.kind === 'even-field';
  }

  protected chart(
    data: CharacteristicTwoClassData,
    supplied?: EvenGOConnectedParameter,
  ): EvenClassChart<EvenGOConnectedParameter> {
    return similitudeChart(data, supplied);
  }

  /** Evaluate an O character tensored with a character of the unique scalar root on either component. */
  expression(
    character: EvenGOFullCharacter,
    input: EvenOrthogonalFullProfile | EvenGOFullParameter,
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

/** Catalog all classes of O or PGO in characteristic two.
 * @param input SO vector datum for O, adjoint PSO datum for PGO.
 * @example
 * const classes = evenOrthogonalFullClassTypes(rootdatum('so', 4));
 * const axis = classes.classInfo({primary: [], plusOne: {rank: 2, form: 'split', unipotentLabel: '11,2'}});
 * axis.connectedClasses.length; // 2
 */
export function evenOrthogonalFullClassTypes(
  input: Datum,
  target?: 'O' | 'PGO',
): EvenOrthogonalFullClassCatalog;
/** Catalog both components of GO with normalized isometry and multiplier coordinates. */
export function evenOrthogonalFullClassTypes(input: Datum, target: 'GO'): EvenGOFullClassCatalog;
export function evenOrthogonalFullClassTypes(
  input: Datum,
  target: 'O' | 'GO' | 'PGO' = 'O',
): EvenOrthogonalFullClassCatalog | EvenGOFullClassCatalog {
  if (target === 'GO') {
    return new EvenGOFullClassCatalog(input);
  }
  return new EvenOrthogonalFullClassCatalog(input, target);
}
