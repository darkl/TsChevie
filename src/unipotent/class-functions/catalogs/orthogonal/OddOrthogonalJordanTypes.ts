import type { LaurentPolynomial } from '../../../../algebra/LaurentPolynomial.js';
import type { RationalLaurentPolynomial } from '../../../../algebra/RationalLaurentPolynomial.js';
import type {
  ConstrainedDeligneLusztigExpression,
  OddOrthogonalJordanParameter,
  OddOrthogonalPlusBlock,
  OddOrthogonalMinusBlock,
} from '../../symbolic/ConstrainedExpressionTypes.js';
import type { OrthogonalBlockOrbit } from '../../symbolic/orthogonal/OrthogonalBlockClasses.js';
import type { OddOrthogonalClassExistenceCondition } from './OddOrthogonalClassCatalog.js';
import type { DecoratedTraceOrbit, TraceOrbitKey } from '../TraceOrbits.js';

/** Jordan profiles for odd-dimensional split SO at odd q. */
export interface OddOrthogonalJordanProfile {
  /** One entry per distinct irreducible trace y=x+1/x, away from ±2. */
  readonly primary: readonly DecoratedTraceOrbit[];
  /** The orthogonal +1 space has dimension 2r+1, including the forced line at r=0. */
  readonly plusOne: OddOrthogonalPlusBlock;
  /** A nonempty −1 space of dimension 2s with its rational Witt form. */
  readonly minusOne?: OddOrthogonalMinusBlock;
}

/** Complete rational class information for one Jordan family, before choosing a field. */
export interface OddOrthogonalJordanInfo {
  /** Stable key of the canonical profile, with both very-even labels represented by one orbit. */
  readonly name: string;
  /** Canonical trace order and connected label representatives for classInfo or expression. */
  readonly profile: OddOrthogonalJordanProfile;
  /** True exactly when all unipotent parts are identity. */
  readonly isSemisimple: boolean;
  /**
   * The +1 class and the square sign of its anisotropic line relative to the
   * ambient odd form after removing hyperbolic planes. The total form fixes it.
   */
  readonly plusOne: OrthogonalBlockOrbit & { readonly discriminantSign: 1 | -1 };
  /** The −1 class with its rational form and all connected SO labels in its orbit. */
  readonly minusOne?: OrthogonalBlockOrbit & { readonly form: 'split' | 'nonsplit' };
  /** Number of actual rational classes in this family, as an exact polynomial in q. */
  readonly classMultiplicity: RationalLaurentPolynomial;
  /** Odd characteristic and finite trace-pool capacities, independent of torus matching. */
  readonly conditions: readonly OddOrthogonalClassExistenceCondition[];
  /** Additive keys x + x⁻¹ in primary order. */
  readonly traceOrbits: readonly TraceOrbitKey[];
  /** Formal mixed class accepted by deligneLusztigExpression. */
  readonly parameter: OddOrthogonalJordanParameter;
  /** Order of the identity component of the semisimple centralizer on rational points. */
  readonly connectedOrderPolynomial: LaurentPolynomial;
  /** Size of the rational component group of the semisimple centralizer. */
  readonly componentGroupOrder: 1n | 2n;
  /** Number of those components stabilizing the chosen connected unipotent class. */
  readonly componentStabilizerOrder: 1n | 2n;
  /** Order of the rational centralizer of the whole element su, computed on demand. */
  readonly centralizerOrderPolynomial: LaurentPolynomial;
}

/**
 * A signed Deligne–Lusztig sum attached to one rational orthogonal family.
 * The catalog conditions describe how many trace orbits are available. The
 * formula conditions test a particular assignment of the eigenvalues.
 */
export interface OddOrthogonalJordanExpression
  extends ConstrainedDeligneLusztigExpression<OddOrthogonalJordanParameter> {
  /** Canonical profile, Witt forms and connected labels, even for an empty torus intersection. */
  readonly classInfo: OddOrthogonalJordanInfo;
  /**
   * Whether at least one class in this family exists over the given field,
   * independently of the torus, the eigenvalue assignment and the character.
   * @throws RangeError unless the field size is an odd prime power.
   */
  classExists(fieldSize: number | bigint): boolean;
}

/** A realizable family with its positive integer multiplicity at an odd prime power. */
export interface NumericOddOrthogonalJordanInfo
  extends Omit<OddOrthogonalJordanInfo, 'classMultiplicity'> {
  /** Odd prime power used to check the trace pools. */
  readonly fieldSize: bigint;
  /** Number of rational classes represented after component fusion at fieldSize. */
  readonly classMultiplicity: bigint;
}
