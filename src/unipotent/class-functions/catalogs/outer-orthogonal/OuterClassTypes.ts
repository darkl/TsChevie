import type { LaurentPolynomial } from '../../../../algebra/LaurentPolynomial.js';
import type { RationalLaurentPolynomial } from '../../../../algebra/RationalLaurentPolynomial.js';
import type { DeligneLusztigExpressionSpecialization } from '../../symbolic/ExpressionTypes.js';
import type { SymbolicClassCondition } from '../../symbolic/SymbolicElementTypes.js';
import type { EvenOrthogonalOuterRationalClass } from '../../irreducible/full-orthogonal/OuterSpringer.js';
import type {
  EvenFieldOrthogonalOuterClass,
  OrthogonalExtension,
  OrthogonalOuterSummand,
} from '../../irreducible/full-orthogonal/OuterTypes.js';
import type { EvenOrthogonalSimilitudeParameter } from '../../irreducible/orthogonal-variants/OrthogonalSimilitudeTypes.js';
import type { EvenOrthogonalCharacteristicTwoCharacter } from '../orthogonal/CharacteristicTwoTypes.js';
import type { DecoratedTraceOrbit, TraceOrbitCapacity, TraceOrbitKey } from '../TraceOrbits.js';

/** Intrinsic label on the Dickson-odd 1-primary, in the common split frame. */
export interface EvenOrthogonalOuterMark {
  /** Jordan sizes with repetition. The number of parts is odd. */
  readonly partition: readonly number[];
  /** Distinct even sizes supported entirely on paired summands. */
  readonly epsilonZeroParts: readonly number[];
  /** Coordinates in the ordered basis s_i+s_last of the even-sum subgroup. */
  readonly componentCoordinates: readonly boolean[];
}

/** Nonfixed primaries and the fixed Jordan shape before choosing a rational mark. */
export interface EvenOrthogonalOuterShape {
  readonly primary: readonly DecoratedTraceOrbit[];
  readonly fixed: {
    readonly partition: readonly number[];
    /** Omit to list every admissible epsilon function. An empty list sets all even sizes active. */
    readonly epsilonZeroParts?: readonly number[];
  };
}

/** A family of Dickson-odd classes at all powers of two. */
export interface EvenOrthogonalOuterProfile {
  /** One partition per distinct nonzero trace polynomial of h. */
  readonly primary: readonly DecoratedTraceOrbit[];
  /** Either intrinsic coordinates or actual summands in the complementary Witt form. */
  readonly fixed: EvenOrthogonalOuterMark | EvenFieldOrthogonalOuterClass['fixed'];
}

/** Similitude chart in characteristic two. The isometry h=g/c uses normalized eigenvalues. */
export interface EvenGOOuterParameter extends EvenOrthogonalSimilitudeParameter {
  readonly orthogonal: EvenFieldOrthogonalOuterClass;
}

/** An ordered O character and the independent character of the unique scalar c. */
export interface EvenGOOuterCharacter {
  readonly orthogonal: EvenOrthogonalCharacteristicTwoCharacter;
  readonly scalarCharacter: string;
  readonly extension: OrthogonalExtension;
}

/** Shared isometry and scalar data on either Dickson component. */
export interface EvenFamilyData<Parameter> {
  /** Marked input accepted by the ordinary character evaluator. */
  readonly parameter: Parameter;
  /** Additive traces in the order of the normalized parameter's cycles. */
  readonly traceOrbits: readonly TraceOrbitKey[];
  /** Exact field and signed-pool requirements for the family. */
  readonly conditions: readonly (
    | { readonly kind: 'characteristic-is'; readonly prime: 2 }
    | TraceOrbitCapacity
  )[];
  /** Extra constraints on the particular eigenvalue chart, including any scalar root. */
  readonly representativeConditions: readonly SymbolicClassCondition[];
  /** Number of rational classes of this type, before imposing extra chart conditions. */
  readonly classMultiplicity: RationalLaurentPolynomial;
  /** Number of GO lifts of a PGO class. */
  readonly scalarFiber: LaurentPolynomial;
  readonly centralizerOrderPolynomial: LaurentPolynomial;
  readonly classSizePolynomial: RationalLaurentPolynomial;
  /** Test family existence over a power of two without choosing a representative. */
  classExists(fieldSize: number | bigint): boolean;
  /** Check field, exact orbit lengths, separation, norms and scalar relations for one point. */
  validateRepresentative(
    options: Pick<DeligneLusztigExpressionSpecialization, 'fieldSize' | 'eigenvalues'>,
  ): void;
}

/** A symbolic Dickson-odd family with orders in the selected full group. */
export interface EvenOrthogonalOuterClassInfo<Parameter = EvenFieldOrthogonalOuterClass>
  extends EvenFamilyData<Parameter> {
  readonly component: 'outer';
  /** An outer representative itself belongs to the nonidentity centralizer coset. */
  readonly centralizerIndex: 2;
  /** Canonical family key in the given form, independent of eigenvalue names and scalar lift. */
  readonly name: string;
  readonly profile: {
    readonly primary: readonly DecoratedTraceOrbit[];
    readonly fixed: EvenOrthogonalOuterMark;
  };
  readonly fixedRank: number;
  readonly fixedForm: OrthogonalOuterSummand['form'];
  /** Ordered full component generators, including the one eliminated by Witt parity. */
  readonly componentBlocks: readonly (readonly number[])[];
  /** Native rational Springer label of the fixed primary alone, computed on demand. */
  readonly localClass: EvenOrthogonalOuterRationalClass;
}

/** One nonempty family at a specified field size, with exact finite orders. */
export interface NumericEvenFamily<Family> {
  readonly family: Family;
  readonly fieldSize: bigint;
  readonly classMultiplicity: bigint;
  readonly centralizerOrder: bigint;
  readonly classSize: bigint;
}

/** One nonempty outer family over a particular finite field. */
export interface NumericEvenOrthogonalOuterClassInfo<Parameter = EvenFieldOrthogonalOuterClass>
  extends NumericEvenFamily<EvenOrthogonalOuterClassInfo<Parameter>> {}
