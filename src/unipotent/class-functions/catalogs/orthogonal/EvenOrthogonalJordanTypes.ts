import type { LaurentPolynomial } from '../../../../algebra/LaurentPolynomial.js';
import type { RationalLaurentPolynomial } from '../../../../algebra/RationalLaurentPolynomial.js';
import type {
  EvenOrthogonalLabel,
  ConstrainedDeligneLusztigExpression,
  OrthogonalPlane,
  SignedJordanCycle,
} from '../../symbolic/ConstrainedExpressionTypes.js';
import type { OrthogonalBlockOrbit } from '../../symbolic/orthogonal/OrthogonalBlockClasses.js';
import type { EvenOrthogonalClassExistenceCondition } from './EvenOrthogonalClassCatalog.js';
import type { DecoratedTraceOrbit, TraceOrbitKey } from '../TraceOrbits.js';

/** One occupied ±1 eigenspace in either even orthogonal form. */
export interface EvenOrthogonalJordanBlock {
  /** Positive half-dimension of this eigenspace. */
  readonly rank: number;
  /** Witt form over the base field. */
  readonly form: Exclude<OrthogonalPlane, 'absent'>;
  /** Native connected SO label, with identity as the default. */
  readonly unipotentLabel?: string;
}

/** Signed primary factors and the connected orthogonal data for one SO class family. */
export interface EvenOrthogonalJordanProfile {
  /** One entry per distinct trace orbit away from ±2. Its partition records the Jordan sizes. */
  readonly primary: readonly DecoratedTraceOrbit[];
  /** Omit for no +1 eigenvalue. An omitted unipotent label selects identity on this block. */
  readonly plusOne?: EvenOrthogonalJordanBlock;
  /** Omit for no −1 eigenvalue. An omitted unipotent label selects identity on this block. */
  readonly minusOne?: EvenOrthogonalJordanBlock;
  /**
   * With neither ±1 space, specify even or odd relative to the marked reciprocal pairs.
   * Otherwise the supplied connected labels determine this value. An explicit orientation
   * must agree with them. An odd Jordan part on either space gives unique.
   */
  readonly orientation?: EvenOrthogonalLabel['orientation'];
}

/** A tuple of native SO labels before the determinant-one component action. */
export interface EvenOrthogonalConnectedLabels {
  /** Connected label on the +1 space when present. */
  readonly plusOne?: string;
  /** Connected label on the −1 space when present. */
  readonly minusOne?: string;
}

/** Canonical SO profile, including an orientation for every family. */
export interface CanonicalEvenOrthogonalJordanProfile extends EvenOrthogonalJordanProfile {
  readonly orientation: EvenOrthogonalLabel['orientation'];
}

/** Formal eigenvalue and Jordan data. The signed degrees refer to traces x + 1/x. */
export interface EvenOrthogonalJordanParameter
  extends Omit<CanonicalEvenOrthogonalJordanProfile, 'primary'> {
  readonly kind: 'even-orthogonal';
  readonly stratum: 'semisimple-cycles';
  /** Two selects connected characteristic-two labels; omission selects the odd branch. */
  readonly characteristic?: 2;
  /** Marked GL and unitary blocks in canonical primary order. */
  readonly cycles: readonly SignedJordanCycle[];
}

/** Full orthogonal orbit on one even eigenspace, including its rational form. */
export interface EvenOrthogonalBlockOrbit extends OrthogonalBlockOrbit {
  readonly form: EvenOrthogonalJordanBlock['form'];
}

/** A symbolic family of rational classes in an even special orthogonal group at odd q. */
export interface EvenOrthogonalJordanInfo {
  /** Canonical SO key. The two orientations of a split orbit have distinct keys. */
  readonly name: string;
  /** Key after fusion in the full orthogonal group, retaining both Witt forms. */
  readonly orthogonalName: string;
  /** Canonical profile, suitable for classInfo. Its labels select the first connected tuple. */
  readonly profile: CanonicalEvenOrthogonalJordanProfile;
  /** True when each unipotent part is identity. */
  readonly isSemisimple: boolean;
  /** All local labels in the full isometry orbit of the +1 space. */
  readonly plusOne?: EvenOrthogonalBlockOrbit;
  /** All local labels in the full isometry orbit of the −1 space. */
  readonly minusOne?: EvenOrthogonalBlockOrbit;
  /** Exactly the connected tuples in this SO family, in representative-first order. */
  readonly connectedLabels: readonly EvenOrthogonalConnectedLabels[];
  /** Exact number of SO classes for this one orientation, as a polynomial in q. */
  readonly classMultiplicity: RationalLaurentPolynomial;
  /** Field characteristic and trace availability requirements. */
  readonly conditions: readonly EvenOrthogonalClassExistenceCondition[];
  /** Marked Jordan data and canonical SO orientation for deligneLusztigExpression. */
  readonly parameter: EvenOrthogonalJordanParameter;
  /** Additive trace keys parallel to parameter.cycles. */
  readonly traceOrbits: readonly TraceOrbitKey[];
  /** Order of the connected semisimple centralizer on rational points. */
  readonly connectedOrderPolynomial: LaurentPolynomial;
  /** Rational component group order of the semisimple centralizer. */
  readonly componentGroupOrder: 1n | 2n;
  /** Number of rational components stabilizing the connected unipotent label tuple. */
  readonly componentStabilizerOrder: 1n | 2n;
  /** Order of the full centralizer of the element su on rational points. */
  readonly centralizerOrderPolynomial: LaurentPolynomial;
}

/** A symbolic Green sum with the rational SO label used to select its component transports. */
export interface EvenOrthogonalJordanExpression
  extends ConstrainedDeligneLusztigExpression<EvenOrthogonalJordanParameter> {
  /** Catalog record with its native label tuples and exact trace-pool multiplicities. */
  readonly classInfo: EvenOrthogonalJordanInfo;
  /**
   * True if at least one class of this family exists at the given field size,
   * including when the chosen torus misses it or theta cancels the sum.
   * @throws RangeError unless fieldSize is an odd prime power.
   */
  classExists(fieldSize: number | bigint): boolean;
}

/** One realizable SO family with formal eigenvalues at the specified field size. */
export interface NumericEvenOrthogonalJordanInfo
  extends Omit<EvenOrthogonalJordanInfo, 'classMultiplicity'> {
  /** Odd prime power at which the multiplicity was evaluated. */
  readonly fieldSize: bigint;
  /** Positive count of SO classes with this profile. */
  readonly classMultiplicity: bigint;
}
