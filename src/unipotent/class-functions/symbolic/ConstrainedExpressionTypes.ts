import type {
  ProjectiveSymplecticParameter,
  ProjectiveSymplecticJordanParameter,
} from '../catalogs/projective/ProjectiveSymplecticExpressions.js';
import type { ProjectiveUnitaryParameter } from '../catalogs/projective/ProjectiveUnitaryTypes.js';
import type { ProjectiveLinearParameter } from '../catalogs/projective/ProjectiveLinearTypes.js';
import type { SpecialLinearParameter } from '../catalogs/SpecialLinearClassCatalog.js';
import type { SpecialUnitaryParameter } from '../catalogs/SpecialUnitaryDomain.js';
import type { UnitaryJordanParameter } from '../catalogs/UnitaryClassCatalog.js';
import type { EvenOrthogonalJordanParameter } from '../catalogs/orthogonal/EvenOrthogonalJordanTypes.js';
import type { Matrix } from '../../../algebra/Matrix.js';
import type { RootDatum } from '../../../rootdata/RootDatum.js';
import type { RootDatumCoset } from '../../../rootdata/RootDatumCoset.js';
import type { RootDatumSubcoset } from '../../../rootdata/RootDatumSubcoset.js';
import type {
  DeligneLusztigExpressionSpecialization,
  DeligneLusztigExpressionTerm,
  EigenvalueExpression,
  SpecializedDeligneLusztigExpression,
} from './ExpressionTypes.js';
import type { SymbolicElement, SymbolicClassCondition } from './SymbolicElementTypes.js';
import type { TypeAClassParameter } from '../../UnipotentFamily.js';

/** A rational symplectic unipotent column in a fixed symbolic characteristic branch. */
export interface SymbolicUnipotentClass {
  /** Exact rational column label, including any component suffix. */
  readonly label: string;
  /** 0 selects the odd-characteristic branch; 2 selects characteristic two. */
  readonly characteristic: 0 | 2;
}

/** One rational unipotent class in an embedded symbolic connected centralizer. */
export interface SymbolicCentralizerUnipotentClass {
  /** Exact provider label, retaining component suffixes even when Green values agree. */
  readonly label: string;
  /** Zero-based geometric index in unipotentClasses(connectedCentralizer,0).classes. */
  readonly geometricClassIndex: number;
  /** Full component representative index in that provider's rationalClasses pair. */
  readonly componentRepresentative: number;
  /** Jordan partitions on the centralizer's original simple-root indices. */
  readonly factorClassParameters: readonly TypeAClassParameter[];
}

/** Two reciprocal pairs with the common symplectic multiplier. */
interface SymplecticRegularPairs {
  readonly kind: 'symplectic';
  /** Representatives a,b; class conditions exclude a=b, ab=mu, a^2=mu and b^2=mu. */
  readonly eigenvalues: readonly [SymbolicElement, SymbolicElement];
  /** A base-field multiplier; omission means one, as required in Sp4. */
  readonly multiplier?: SymbolicElement;
}

/** A nonfixed reciprocal pair together with a self-dual base-field plane. */
interface SymplecticFixedPair {
  readonly kind: 'symplectic';
  /** Nonfixed representative a; the stratum specifies its field and any prescribed norm. */
  readonly element: SymbolicElement;
  /** Base-field variable or constant b; conditions impose b^2=multiplier and a^2!=multiplier. */
  readonly fixed: SymbolicElement;
  /** Omission means one, as required in Sp4. */
  readonly multiplier?: SymbolicElement;
  /** Identity or regular unipotence in the rank-one connected-centralizer factor. */
  readonly unipotent?: 'identity' | 'regular';
}

/** Shared hyperbolic quadratic chart t(a,mu)=(a,mu/F(a)). */
interface SymplecticQuadraticParameter {
  readonly kind: 'symplectic';
  readonly stratum: 'quadratic';
  readonly element: SymbolicElement;
  readonly multiplier?: SymbolicElement;
}

/** Quartic torus data retain their intermediate norm even on shorter Frobenius orbits. */
interface SymplecticQuarticParameter {
  readonly kind: 'symplectic';
  readonly stratum: 'quartic';
  /** Nonzero a in F_(q^4) with the prescribed intermediate norm N_(4/2)(a)=multiplier. */
  readonly element: SymbolicElement;
  /** A base-field multiplier; omission means one, as required in Sp4. */
  readonly multiplier?: SymbolicElement;
}

/** Scalar class selection, common to the supported quadratic and quartic torus charts. */
interface SymplecticScalarSelection {
  /** a^2=mu and F(a)=a; the connected centralizer is the ambient group. */
  readonly relation: 'scalar';
  /** Omission selects the identity unipotent class in every characteristic. */
  readonly unipotentClass?: SymbolicUnipotentClass;
  /** Named nonidentity rational classes use unipotentClass. */
  readonly unipotent?: 'identity';
}

/** One reciprocal Frobenius orbit outside the self-dual eigenvalues. */
export interface SymplecticRegularCycle {
  /** Number of reciprocal pairs, a positive integer. */
  readonly length: number;
  /** Positive: a in F_(q^d). Negative: a in F_(q^(2d)), N_(2d/d)(a)=mu. */
  readonly sign: 1 | -1;
  /** Shared symbolic element retaining its containing field and prescribed norm. */
  readonly element: SymbolicElement;
}

/**
 * A reciprocal cycle of non-self-dual eigenvalues, with multiplier one in SO.
 * Its length counts pairs and the sign records the Frobenius return on the two roots.
 */
export type SignedEigenvalueCycle = SymplecticRegularCycle;

/** A regular ±1 eigenspace in even SO is absent, hyperbolic or anisotropic. */
export type OrthogonalPlane = 'absent' | 'split' | 'nonsplit';

/** Rational type of the possible two-dimensional minus-one eigenspace in regular odd SO. */
export type MinusOnePlane = OrthogonalPlane;

/**
 * The rational SO label over a fixed orthogonal trace profile.
 * With neither ±1 plane, choose even or odd parity of reciprocal changes
 * from the half-spectrum x, x^q, …, x^(q^(d−1)) for each marked orbit.
 * Either plane makes this orientation unique.
 */
export interface EvenOrthogonalLabel {
  /** Witt type of the +1 plane, or absent. */
  readonly plusOne: OrthogonalPlane;
  /** Witt type of the −1 plane, or absent. */
  readonly minusOne: OrthogonalPlane;
  /** Parity relative to the chosen cycle representatives and defining-weight frame. */
  readonly orientation: 'even' | 'odd' | 'unique';
}

/** A regular semisimple class of SO⁺(2n) or SO⁻(2n) in odd characteristic. */
export interface EvenOrthogonalRegularCycleParameter extends EvenOrthogonalLabel {
  readonly kind: 'even-orthogonal';
  readonly stratum: 'regular-cycles';
  /** Distinct trace orbits away from ±2, marked by a choice of root of each quadratic. */
  readonly cycles: readonly SignedEigenvalueCycle[];
}

/**
 * Regular semisimple class in split SO(2n+1) in odd characteristic.
 * The one-dimensional +1 space is forced. A −1 plane occupies one rank
 * and is specified separately from the disjoint non-self-dual cycles.
 */
export interface OddOrthogonalRegularCycleParameter {
  readonly kind: 'odd-orthogonal';
  readonly stratum: 'regular-cycles';
  /** One primitive reciprocal orbit for each distinct irreducible trace polynomial. */
  readonly cycles: readonly SignedEigenvalueCycle[];
  /** Split means a hyperbolic plane, nonsplit means an anisotropic plane. */
  readonly minusOne: MinusOnePlane;
}

/** Rank-general regular semisimple input at a fixed base-field multiplier. */
export interface SymplecticRegularCycleParameter {
  readonly kind: 'symplectic';
  readonly stratum: 'regular-cycles';
  /** Cycle lengths sum to half the defining dimension; distinctness is a separate class condition. */
  readonly cycles: readonly SymplecticRegularCycle[];
  /** Omission means one; Sp requires one. A GSp multiplier belongs to the base field. */
  readonly multiplier?: SymbolicElement;
}

/** A primitive reciprocal eigenvalue cycle with a^2 != mu, repeated with positive multiplicity. */
export interface SymplecticSemisimpleCycle extends SymplecticRegularCycle {
  /** Number of copies of every eigenvalue in this orbit; length*multiplicity contributes to rank. */
  readonly multiplicity: number;
  /**
   * Jordan block sizes in GL_m(q^d) (positive) or U_m(q^d) (negative).
   * Positive integer parts sum to multiplicity; input order is immaterial.
   * Omission means [1,...,1], the identity unipotent element. Equal orbit
   * entries combine by direct sum, concatenating and sorting their partitions.
   */
  readonly unipotentPartition?: readonly number[];
}

/** A GL or unitary primary block in a symplectic or odd orthogonal expression. */
export type SignedJordanCycle = SymplecticSemisimpleCycle;

/** One odd-dimensional +1 eigenspace of dimension 2*rank+1. */
export interface OddOrthogonalPlusBlock {
  readonly rank: number;
  /** Connected SO label in the native root frame. Omission selects identity. */
  readonly unipotentLabel?: string;
}

/** A nonempty even-dimensional −1 eigenspace, of dimension 2*rank. */
export interface OddOrthogonalMinusBlock {
  readonly rank: number;
  /** Hyperbolic or nonsplit quadratic space, including the torus in rank one. */
  readonly form: 'split' | 'nonsplit';
  /** Native SO label. Both very-even orientations give the same full orbit. */
  readonly unipotentLabel?: string;
}

/** Rational Jordan class for a split odd SO group over fields of odd characteristic. */
export interface OddOrthogonalJordanParameter {
  readonly kind: 'odd-orthogonal';
  readonly stratum: 'semisimple-cycles';
  /** Reciprocal eigenvalues outside ±1, with their Jordan partitions. */
  readonly cycles: readonly SignedJordanCycle[];
  /** The +1 space is always present, including a line in rank zero. */
  readonly plusOne: OddOrthogonalPlusBlock;
  /** Omit this field when −1 is absent. */
  readonly minusOne?: OddOrthogonalMinusBlock;
}

/** A self-dual eigenvalue orbit with symplectic connected-centralizer factors. */
export interface SymplecticSelfDualBlock {
  /** Half the dimension of each eigenspace; the factor is Sp_(2*rank). */
  readonly rank: number;
  /**
   * A root of a^2=multiplier. Degree one fixes its factor; degree two
   * exchanges a and -a, contributing 2*rank and a return field q^2.
   * The latter requires an odd-characteristic nonsquare GSp multiplier.
   */
  readonly element: SymbolicElement;
  /**
   * Exact rational label from unipotentClasses(rootdatum("sp",2*rank), characteristic),
   * measured over the return field q^degree. Omission selects identity.
   * In GSp the tuple is taken modulo one simultaneous similitude action;
   * selfDualUnipotentOrbit records its representatives in the same Sp labels.
   * Supply one complete block per eigenvalue orbit when selecting a named class.
   */
  readonly unipotentClass?: SymbolicUnipotentClass;
}

/** A rational unipotent class in the symplectic part of a symbolic connected centralizer. */
export interface SymbolicSelfDualUnipotentOrbit {
  /** All selected blocks share this odd (0) or even (2) characteristic branch. */
  readonly characteristic: 0 | 2;
  /**
   * Lexicographically ordered tuples of exact Sp labels, parallel to normalized
   * parameter.selfDualBlocks. Sp keeps one tuple. GSp has at most two, related
   * by a single common nonsquare similitude on the fixed factors. The action
   * is trivial on factors over q^2 and in characteristic two. Distinct tuples
   * in this list represent the same GSp rational class; different lists retain
   * distinct classes even when every ordinary Green coefficient agrees.
   */
  readonly representatives: readonly (readonly string[])[];
}

/**
 * Semisimple eigenvalue data and optional centralizer unipotence in split Sp/GSp.
 * Repeated positive/negative cycles give GL_m(q^d)/U_m(q^d) blocks.
 * Equal Frobenius/reciprocal orbits are merged, adding multiplicities and Jordan blocks.
 * Non-self-dual cycles are primitive and disjoint with x^2 != mu. Optional
 * selfDualBlocks retain the symplectic eigenspaces with x^2=mu, including
 * exchanged factors over q^2, with exact rational Sp unipotent labels.
 * Named symplectic labels share one characteristic branch. Omitting all
 * GL/U partitions and symplectic labels selects a semisimple class.
 */
export interface SymplecticSemisimpleCycleParameter {
  readonly kind: 'symplectic';
  readonly stratum: 'semisimple-cycles';
  /** GL/U rank contribution sum(length*multiplicity); add degree*rank for each self-dual block. */
  readonly cycles: readonly SymplecticSemisimpleCycle[];
  /** Self-dual symplectic eigenspaces, added to the rank sum; use cycles:[] when alone. */
  readonly selfDualBlocks?: readonly SymplecticSelfDualBlock[];
  /** Omission means one; GSp accepts a base-field variable and Sp requires one. */
  readonly multiplier?: SymbolicElement;
}

/** Supported symplectic classes, including arbitrary-rank reciprocal eigenvalue cycles. */
export type SymplecticExpressionParameter =
  | SymplecticRankTwoParameter
  | SymplecticRegularCycleParameter
  | SymplecticSemisimpleCycleParameter;

/** C2 strata with their established theta charts and local-system selections. */
export type SymplecticRankTwoParameter =
  | (SymplecticRegularPairs & {
      /** Two disjoint nonfixed reciprocal pairs with representatives in F_q. */
      readonly stratum: 'regular-split';
    })
  | (SymplecticRegularPairs & {
      /** Each representative lies in F_(q^2) with prescribed N_(2/1)=multiplier. */
      readonly stratum: 'regular-norm';
    })
  | (SymplecticRegularPairs & {
      /** Ordered representatives: a in F_q and b in F_(q^2) with prescribed N_(2/1)(b)=multiplier. */
      readonly stratum: 'regular-split-norm';
    })
  | {
      readonly kind: 'symplectic';
      /** Distinct self-dual eigenvalues a,-a in odd characteristic, with a^2=multiplier. */
      readonly stratum: 'self-dual-pair';
      /** A base-field variable/constant gives fixed factors; degree two imposes F(a)=-a outside F_q. */
      readonly element: SymbolicElement;
      /** Omission means one, so only the fixed-factor branch occurs in Sp4. */
      readonly multiplier?: SymbolicElement;
      /** Exact rational label in the connected centralizer; omission selects identity in both factors. */
      readonly unipotentClass?: SymbolicUnipotentClass & { readonly characteristic: 0 };
    }
  | (SymplecticFixedPair & {
      /** The nonfixed a lies in F_(q^2) with prescribed N_(2/1)(a)=multiplier. */
      readonly stratum: 'fixed-norm';
    })
  | (SymplecticFixedPair & {
      /** The nonfixed a lies in F_q, giving a split reciprocal pair separate from the fixed plane. */
      readonly stratum: 'fixed-split';
    })
  | (SymplecticQuadraticParameter & {
      /**
       * Field-degree-one inputs select the base-field A1 stratum automatically.
       * square-multiplier imposes a^2=mu and a outside F_q in odd characteristic;
       * its two A1 factors are exchanged by Frobenius. With no relation, a
       * prescribed N(a)=mu selects the split A1 stratum; otherwise a is regular.
       */
      readonly relation?: 'base-field' | 'square-multiplier';
      /** Regular unipotence is available in each verified nontrivial centralizer. */
      readonly unipotent?: 'identity' | 'regular';
    })
  | (SymplecticQuadraticParameter & SymplecticScalarSelection)
  | (SymplecticQuarticParameter & {
      /** Omission selects four pairwise-distinct Frobenius conjugates. */
      readonly relation?: undefined;
    })
  | (SymplecticQuarticParameter & SymplecticScalarSelection)
  | (SymplecticQuarticParameter & {
      /** In odd characteristic impose a^2=mu and F(a)=-a with a outside F_q. */
      readonly relation: 'square-multiplier';
      /** The exchanged rank-one factors support identity or regular unipotence. */
      readonly unipotent?: 'identity' | 'regular';
    })
  | { readonly kind: 'symplectic'; readonly stratum: 'mixed-involution' };

export type ConstrainedParameter =
  | ProjectiveSymplecticParameter
  | ProjectiveSymplecticJordanParameter
  | ProjectiveUnitaryParameter
  | ProjectiveLinearParameter
  | UnitaryJordanParameter
  | SpecialLinearParameter
  | SpecialUnitaryParameter
  | SymplecticExpressionParameter
  | EvenOrthogonalRegularCycleParameter
  | EvenOrthogonalJordanParameter
  | OddOrthogonalRegularCycleParameter
  | OddOrthogonalJordanParameter;

/**
 * A q-free expression with explicit domains and class conditions. Theta coordinates
 * are the declared torus chart; coordinateWeights translates integral character
 * exponents into the unchanged caller lattice. The supplied parameter specifies
 * one class family, with field/norm assumptions and existence conditions retained
 * separately from the terms. All data are immutable records.
 */
export interface ConstrainedDeligneLusztigExpression<
  P extends ConstrainedParameter = SymplecticExpressionParameter,
> {
  readonly group: RootDatum;
  readonly coset?: RootDatumCoset;
  readonly torus: RootDatumSubcoset;
  /** Integral defining weights, with sum zero in SL and SU and a final multiplier row in GSp. */
  readonly weightFrame: Matrix;
  /** Character weight of each theta argument, in the original ambient X basis. */
  readonly coordinateWeights: Matrix;
  /** Torus chart elements, retaining field degrees and coupled norm relations. */
  readonly coordinates: readonly SymbolicElement[];
  /** Normalized supplied class description, including its chosen unipotent partitions or labels. */
  readonly parameter: P;
  /** Embedded A1 x A1 centralizer for self-dual-pair, including a possible Frobenius exchange. */
  readonly connectedCentralizer?: RootDatumSubcoset;
  /** Exact rational column and rooted factor partitions selected in that centralizer. */
  readonly centralizerUnipotentClass?: SymbolicCentralizerUnipotentClass;
  /** Joint rational class of named self-dual blocks, retaining the common GSp similitude action. */
  readonly selfDualUnipotentOrbit?: SymbolicSelfDualUnipotentOrbit;
  /** Original class parameter elements, with their field/norm assumptions preserved. */
  readonly elements: readonly SymbolicElement[];
  /** Class equalities, inequalities and characteristic conditions; no finite q is selected. */
  readonly conditions: readonly SymbolicClassCondition[];
  /** Formal determinant in the original eigenvalue parameters, including the GSp multiplier. */
  readonly determinant: EigenvalueExpression;
  /** Ordered point contributions. Empty terms record torus nonintersection under conditions; specialization can cancel nonempty terms. */
  readonly terms: readonly DeligneLusztigExpressionTerm[];
  /**
   * Choose a prime-power q and exact multiplicative phases after constructing the formula.
   * Validates every declared field, prescribed norm and separate class condition.
   * Character exponents are parallel to coordinateWeights; omitted exponents are zero.
   * @throws RangeError for missing variables, invalid fields/norms, failed class conditions,
   * incompatible character length or a scalar conductor beyond exact implementation bounds.
   */
  specialize(options: DeligneLusztigExpressionSpecialization): SpecializedDeligneLusztigExpression;
}

/** A self-dual C2 class formula with its required embedded centralizer and rational selection. */
export interface SelfDualDeligneLusztigExpression extends ConstrainedDeligneLusztigExpression {
  /** Original class input, with any supplied rational label retained. */
  readonly parameter: Extract<
    SymplecticExpressionParameter,
    { readonly stratum: 'self-dual-pair' }
  >;
  /** Two-long-root subcoset in the original lattices, including its full Frobenius. */
  readonly connectedCentralizer: RootDatumSubcoset;
  /** Selected rational class and rooted factor partitions, including full component indices. */
  readonly centralizerUnipotentClass: SymbolicCentralizerUnipotentClass;
}

/** Provider data; an optional operation handles additional rational conditions before exact specialization. */
export type ConstrainedExpressionData<
  P extends ConstrainedParameter = SymplecticExpressionParameter,
> = Omit<ConstrainedDeligneLusztigExpression<P>, 'specialize'> & {
  /** Optional provider operation for rational conditions beyond the shared field/norm validator. */
  specialize?(options: DeligneLusztigExpressionSpecialization): SpecializedDeligneLusztigExpression;
};
