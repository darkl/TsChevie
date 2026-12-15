import type { OrthogonalJordanCharacter } from '../../irreducible/orthogonal/OrthogonalCharacterTypes.js';
import type { LaurentPolynomial } from '../../../../algebra/LaurentPolynomial.js';
import type { RationalLaurentPolynomial } from '../../../../algebra/RationalLaurentPolynomial.js';
import type {
  EvenOrthogonalJordanBlock,
  EvenOrthogonalConnectedLabels,
  EvenOrthogonalJordanParameter,
} from '../EvenOrthogonalJordanTypes.js';
import type { DecoratedTraceOrbit, TraceOrbitKey, TraceOrbitCapacity } from '../TraceOrbits.js';
import type { ConstrainedDeligneLusztigExpression } from '../../symbolic/ConstrainedExpressionTypes.js';

/** A connected even SO class at even q; the only fixed eigenvalue is one. */
export interface EvenOrthogonalCharacteristicTwoProfile {
  readonly primary: readonly DecoratedTraceOrbit[];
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
  readonly epsilonZeroParts: readonly number[];
  readonly geometricClassIndex: number;
  readonly componentRepresentative: number;
  /** The one or two connected labels in the full-isometry orbit, in the marked order. */
  readonly orthogonalLabels: readonly string[];
}

/** Complete metadata for a single connected SO family in characteristic two. */
export interface EvenOrthogonalCharacteristicTwoInfo {
  readonly name: string;
  readonly orthogonalName: string;
  readonly profile: EvenOrthogonalCharacteristicTwoProfile & {
    readonly orientation: 'even' | 'odd' | 'unique';
  };
  readonly isSemisimple: boolean;
  readonly plusOne?: EvenOrthogonalCharacteristicTwoBlock;
  readonly connectedLabels: readonly EvenOrthogonalConnectedLabels[];
  readonly componentGroupOrder: 1n;
  readonly componentStabilizerOrder: 1n;
  readonly classMultiplicity: RationalLaurentPolynomial;
  readonly conditions: readonly (
    | { readonly kind: 'characteristic-is'; readonly prime: 2 }
    | TraceOrbitCapacity
  )[];
  readonly parameter: EvenOrthogonalCharacteristicTwoParameter;
  readonly traceOrbits: readonly TraceOrbitKey[];
  readonly connectedOrderPolynomial: LaurentPolynomial;
  readonly centralizerOrderPolynomial: LaurentPolynomial;
}

/** A Green sum retaining the individual connected class and independent field availability. */
export interface EvenOrthogonalCharacteristicTwoExpression
  extends ConstrainedDeligneLusztigExpression<EvenOrthogonalCharacteristicTwoParameter> {
  readonly classInfo: EvenOrthogonalCharacteristicTwoInfo;
  /** Check availability without assigning eigenvalues or a torus character.
   * @throws RangeError unless fieldSize is a power of two. */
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
