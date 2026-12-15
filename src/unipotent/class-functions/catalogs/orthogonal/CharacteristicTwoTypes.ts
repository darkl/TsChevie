import type { OrthogonalJordanCharacter } from '../../irreducible/orthogonal/OrthogonalCharacterTypes.js';
import type { LaurentPolynomial } from '../../../../algebra/LaurentPolynomial.js';
import type { RationalLaurentPolynomial } from '../../../../algebra/RationalLaurentPolynomial.js';
import type {
  EvenOrthogonalJordanBlock,
  EvenOrthogonalConnectedLabels,
  EvenOrthogonalJordanParameter,
} from './EvenOrthogonalJordanTypes.js';
import type { DecoratedTraceOrbit, TraceOrbitKey, TraceOrbitCapacity } from '../TraceOrbits.js';
import type { ConstrainedDeligneLusztigExpression } from '../../symbolic/ConstrainedExpressionTypes.js';

/** A connected even SO class at even q; the only fixed eigenvalue is one. */
export interface EvenOrthogonalCharacteristicTwoProfile {
  /** Signed trace orbits with the Jordan partition on each nonfixed primary. */
  readonly primary: readonly DecoratedTraceOrbit[];
  /** Fixed space with a connected unipotent label. Omit for a class with no fixed space. */
  readonly plusOne?: EvenOrthogonalJordanBlock;
  /** Required without a fixed space; otherwise determined by the connected local label. */
  readonly orientation?: 'even' | 'odd' | 'unique';
}

/** A marked spectrum with characteristic-two connected SO labels. */
export interface EvenOrthogonalCharacteristicTwoParameter extends EvenOrthogonalJordanParameter {
  readonly characteristic: 2;
  readonly minusOne?: never;
}

/** The exact local characteristic-two class, including its paired-block invariant. */
export interface EvenOrthogonalCharacteristicTwoBlock extends EvenOrthogonalJordanBlock {
  readonly unipotentLabel: string;
  readonly partition: readonly number[];
  /** Even block sizes with vanishing paired-block invariant. */
  readonly epsilonZeroParts: readonly number[];
  /** Zero-based index in the native connected unipotent class list. */
  readonly geometricClassIndex: number;
  /** Rational component index on that geometric support. */
  readonly componentRepresentative: number;
  /** The one or two connected labels in the full-isometry orbit, in the marked order. */
  readonly orthogonalLabels: readonly string[];
}

/** Complete metadata for a single connected SO family in characteristic two. */
export interface EvenOrthogonalCharacteristicTwoInfo {
  /** Connected SO key, including the selected orientation. */
  readonly name: string;
  /** Full-isometry key shared by both orientations when a class splits. */
  readonly orthogonalName: string;
  readonly profile: EvenOrthogonalCharacteristicTwoProfile & {
    readonly orientation: 'even' | 'odd' | 'unique';
  };
  readonly isSemisimple: boolean;
  readonly plusOne?: EvenOrthogonalCharacteristicTwoBlock;
  /** One connected label tuple, even when the full isometry orbit splits. */
  readonly connectedLabels: readonly EvenOrthogonalConnectedLabels[];
  readonly componentGroupOrder: 1n;
  readonly componentStabilizerOrder: 1n;
  /** Number of classes with this profile, before choosing specific eigenvalues. */
  readonly classMultiplicity: RationalLaurentPolynomial;
  /** Field characteristic and trace availability, independent of any torus intersection. */
  readonly conditions: readonly (
    | { readonly kind: 'characteristic-is'; readonly prime: 2 }
    | TraceOrbitCapacity
  )[];
  /** Marked Jordan input for deligneLusztigExpression or orthogonalCharacterExpression. */
  readonly parameter: EvenOrthogonalCharacteristicTwoParameter;
  /** Trace keys x + 1/x in the same order as parameter.cycles. */
  readonly traceOrbits: readonly TraceOrbitKey[];
  /** Order of the connected centralizer of the semisimple part. */
  readonly connectedOrderPolynomial: LaurentPolynomial;
  /** Order of the centralizer of the complete Jordan element. */
  readonly centralizerOrderPolynomial: LaurentPolynomial;
}

/** A Green sum retaining the individual connected class and independent field availability. */
export interface EvenOrthogonalCharacteristicTwoExpression
  extends ConstrainedDeligneLusztigExpression<EvenOrthogonalCharacteristicTwoParameter> {
  readonly classInfo: EvenOrthogonalCharacteristicTwoInfo;
  /**
   * Check availability without assigning eigenvalues or a torus character.
   * @throws RangeError unless fieldSize is a power of two.
   */
  classExists(fieldSize: number | bigint): boolean;
}

/** A realizable connected SO class family at one even field size. */
export interface NumericEvenOrthogonalCharacteristicTwoInfo
  extends Omit<EvenOrthogonalCharacteristicTwoInfo, 'classMultiplicity'> {
  readonly fieldSize: bigint;
  readonly classMultiplicity: bigint;
}

/** Characteristic-two ordinary SO series with type-A primaries and one positive fixed dual space. */
export interface EvenOrthogonalCharacteristicTwoCharacter
  extends Pick<OrthogonalJordanCharacter, 'factors' | 'residual' | 'orientation'> {
  readonly characteristic: 2;
}
