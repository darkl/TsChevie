import type {
  OrdinaryFamilyPoint,
  OrdinaryParameterValues,
  OrdinaryPoint,
  OrdinaryTypeAMark,
} from '../index.js';
import type { OrdinaryMatrixField } from './Field.js';
import type { Matrix } from './Matrix.js';

interface InducingSigns {
  /** Four active simple roots, their half-sum and the transported
   * sign on the D₄ projection. Multiply by comparison for the column. */
  readonly quartet?: {
    readonly nodes: readonly number[];
    readonly theta: number;
    readonly sign: number;
    readonly comparison: number;
  };
  /** Diagonal signs in local triple order. Each coefficient is
   * already transported. Multiply sign by comparison for the lift. */
  readonly triples?: readonly {
    readonly nodes: readonly number[];
    readonly sign: number;
    readonly comparison: number;
  }[];
}

/** Optional bound on work to distinguish a marked rational class. */
export interface OrdinaryRepresentativeLimits {
  /** Maximum fixed chambers when an E₇ diagonal comparison needs traversal.
   * Prime-field descent and proper-Levi comparisons avoid traversal.
   * Defaults to 100000. */
  readonly maxFixedBorels?: number;
}

/** Choose a point by exactly one of these methods. Omit the request for the first canonical point. */
export type OrdinaryRepresentativeRequest =
  | { readonly point: OrdinaryPoint }
  | { readonly key: string }
  | { readonly parameters: OrdinaryParameterValues };

/** One positive root element in the divided-power G₂ pinning.
 * The long simple root is beta, gamma_i = beta + i alpha and
 * theta = 2 beta + 3 alpha. */
export interface OrdinaryG2Root {
  readonly root: 'alpha' | 'beta' | 'gamma1' | 'gamma2' | 'gamma3' | 'theta';
  readonly parameter: number;
}

/** Root product for a rational G₂ packet. The conjugator, when
 * present, carries the product over the quadratic field to the
 * returned rational matrix. */
export interface OrdinaryG2Chart {
  readonly field: OrdinaryMatrixField;
  readonly roots: readonly OrdinaryG2Root[];
  readonly conjugator?: Matrix;
}

/** One factor of a product in the integral F₄ pinning. */
export interface OrdinaryF4Root {
  /** Zero-based positive-root index in the F4 root datum. */
  readonly root: number;
  readonly parameter: number;
  readonly sign: 1 | -1;
}

/** The conjugator acts in the integral string basis, on both the
 * torus diagonal and the indicated root product, before CGZ transport. */
export interface OrdinaryF4Chart {
  readonly field: OrdinaryMatrixField;
  readonly conjugator?: Matrix;
  readonly word: readonly OrdinaryF4Root[];
  /** Local unipotent on the standard vector module of a B or C factor. */
  readonly classical?: Matrix;
}

/** One signed orbit of a class lift, in compatible multiplicative turns. */
export interface OrdinaryPrimaryBlock {
  /** On a reciprocal pair this is the return sign of the trace orbit.
   * Fixed eigenvalues have no return sign here. */
  readonly sign?: 1 | -1;
  readonly degree: number;
  readonly partition: readonly number[];
  readonly turn: string;
}

/** A rational type A quotient point is [t,xi^-1 g]. The matrix is g,
 * scalar is the turn of xi and torus lists the turns of t. */
export type OrdinaryRepresentativeLift = Extract<
  OrdinaryTypeAMark,
  { kind: 'determinant-class' }
> & {
  readonly scalar: string;
  readonly torus: readonly string[];
  readonly kernelOrder: number;
};

/** An even product of nonsingular vectors, multiplied by a field
 * scalar. The square of v is v^t gram v. The vector rows occur in
 * product order, with the rightmost reflection acting first. */
export interface OrdinaryCliffordLift {
  readonly vectors: Matrix;
  readonly scalar: number;
  readonly norm: number;
  readonly nonsplit: boolean;
  /** Index of the volume killed by the half-spin representation. */
  readonly volumeIndex?: 0 | 1;
  /** In a twisted frame read the vectors, scalar and norm over this
   * quadratic field. Multiply the reflection product by projectionScale
   * for the rational vector matrix, and the odd exterior part by oddScale
   * for the second central character of the regular embedding. */
  readonly descent?: {
    readonly field: OrdinaryMatrixField;
    readonly projectionScale: number;
    readonly oddScale: number;
  };
  /** Group represented by the lift and any descent data. */
  readonly target:
    | 'spin'
    | 'omega'
    | 'pomega'
    | 'gspin'
    | 'half-spin-image'
    | 'half-spin'
    | 'regular-spin';
}

/** A simple rational matrix in the stated field basis. All matrices act on columns. */
export interface OrdinaryMatrixRepresentative {
  readonly kind: 'matrix';
  readonly field: OrdinaryMatrixField;
  readonly point: OrdinaryFamilyPoint;
  readonly matrix: Matrix;
  readonly semisimple: Matrix;
  readonly unipotent: Matrix;
  readonly determinant: number;
  /** Similitude factor, as an element of the entry field. */
  readonly multiplier?: number;
  /** The matrix is a lift through the indicated rational scalar kernel. */
  readonly quotient?: { readonly kernel: 'sign' | 'scalars'; readonly stabilizer: 1 | 2 };
  /** In characteristic-two orthogonal models this is the polar form. */
  readonly gram?: Matrix;
  /** Upper triangular Q with value x^T Q x, including the radical line. */
  readonly quadratic?: Matrix;
  readonly primary: readonly OrdinaryPrimaryBlock[];
  /** Coordinate turns and leading coordinate of each ambient weight orbit. */
  readonly torus?: {
    readonly turns: readonly string[];
    readonly orbits: readonly { readonly slot: number; readonly degree: number }[];
  };
  /** CGZ fundamental module. Read the action modulo scalars for
   * adjoint and simple forms. The order is that of the displayed
   * semisimple lift, before taking this quotient. */
  readonly minuscule?: {
    readonly model: 'e6' | 'e7';
    readonly isogeny: 'adjoint' | 'simple' | 'simply-connected' | 'regular';
    readonly weights: Matrix;
    /** Add this turn to each weight evaluated on torus. */
    readonly scalar: string;
    readonly torus: readonly string[];
    readonly order: string;
    readonly splitting: OrdinaryMatrixField;
    /** Positive roots in the ambient datum. Apply the Lang conjugator
     * and then the indicated regular-embedding conjugation Δ. */
    readonly roots?: InducingSigns & {
      readonly word: readonly { readonly root: number; readonly parameter: number }[];
      readonly translation: number;
      /** Cocycle s^j z^(δk) already applied in this root word. */
      readonly cubic?: { readonly determinant: number; readonly translation: number };
      /** Optional field and conjugator for the word. In a mixed chart apply the same conjugator to the torus diagonal. */
      readonly rotation?: { readonly field: OrdinaryMatrixField; readonly conjugator: Matrix };
      readonly descent?: {
        readonly field: OrdinaryMatrixField;
        readonly degree: number;
        readonly power: number;
        /** Positive-root coordinates in the degree-p Artin–Schreier tower. */
        readonly word: readonly { readonly root: number; readonly parameter: readonly number[] }[];
      };
    };
    /** Local D factor in hyperbolic coordinates. Apply the
     * conjugator to the torus and the full ambient root word. */
    readonly orthogonal?: InducingSigns & {
      readonly label: string;
      readonly nodes: readonly number[];
      readonly armOrder: 1 | 2 | 3;
      readonly degree: number;
      readonly field: OrdinaryMatrixField;
      readonly vector: Matrix;
      readonly partition: readonly number[];
      readonly word: readonly {
        readonly root: number;
        readonly parameter: number;
        readonly negative: boolean;
      }[];
      readonly conjugator: Matrix;
    };
    /** Restriction of the 56 to an E₆ Levi. The two summands of
     * dimension 27 are in the indicated pinning and its dual. */
    readonly levi?: {
      readonly twisted: boolean;
      readonly field: OrdinaryMatrixField;
      readonly matrix: Matrix;
      readonly nodes: readonly number[];
      readonly scales: readonly number[];
      readonly conjugator: Matrix;
    };
    /** Multiply x_i(digits[i])n_i in node order, then the diagonal. */
    readonly section?: {
      /** Raise the scaled section to this power before diagonal
       * translation. For the Coxeter packet this gives the semisimple
       * reference before any primitive line correction. The unipotent
       * factor uses the indicated Lang twist. */
      readonly exponent: string;
      /** On (3A₁)″ compare the moving-space determinant before
       * applying the indicated adjoint diagonal to both factors. */
      readonly wallSign?: number;
      /** A₃²A₁ origin, local paths in the rational Cartan, their
       * Frobenius permutation and the twisted simple coefficients. */
      readonly coxeter?: {
        readonly exponent: number;
        readonly translation: number;
        /** Use the regular packet as reference but omit the A1 root group. */
        readonly omitA1?: boolean;
        /** Right multiply the semisimple reference by change.
         * On the regular A₇ class append step to the unipotent pair. */
        readonly primitive?: {
          readonly position: 'lifting' | 'nonlifting' | 'both';
          readonly turn: string;
          readonly returnSign: 1 | -1;
          readonly change: Matrix;
          readonly step?: Matrix;
        };
        readonly centre: readonly number[];
        readonly paths: readonly (readonly number[])[];
        readonly image: readonly number[];
        readonly field: OrdinaryMatrixField;
        readonly parameters: readonly number[];
        readonly signs?: readonly number[];
      };
      readonly translation?: number;
      readonly nodes: readonly number[];
      readonly digits: readonly number[];
      readonly diagonal: readonly number[];
    };
  };
  /** Natural model in fundamental weight coordinates. The word lists zero-based
   * simple roots for the positive root elements x_i(1), in product order. */
  readonly natural?: {
    readonly model: 'G2' | 'F4';
    readonly weights: Matrix;
    readonly word: readonly number[];
    /** Positive root coordinates when a simple word at one is insufficient. */
    readonly g2?: OrdinaryG2Chart;
    readonly f4?: OrdinaryF4Chart;
    /** A rational product for the semisimple factor on ²F₄ and its derived subgroup at two.
     * The unipotent factor is recorded independently in f4. */
    readonly reeSemisimple?: readonly OrdinaryF4Root[];
    /** Small Ree word J^j A(t) B(u) Z(v) w^k in the pinned G₂ model. */
    readonly ree?: {
      readonly involution: boolean;
      readonly t: number;
      readonly u: number;
      readonly v: number;
      readonly longest: boolean;
    };
    /** Parameters of the whole Steinberg product x_i(a_i)n_i in
     * increasing node order when the matrix is in this chart. */
    readonly steinberg?: readonly number[];
    /** Power of the Steinberg product giving the actual representative. */
    readonly exponent?: string;
  };
  /** In a direct product the orthogonal operator acts on the vector
   * factor. This additional faithful matrix gives the central factor
   * over the same field. Both matrices are required for the group element. */
  readonly centralFactor?: {
    readonly field: OrdinaryMatrixField;
    readonly matrix: Matrix;
    readonly turns: readonly string[];
    readonly orbits: readonly { readonly slot: number; readonly degree: number }[];
  };
  /** In odd characteristic the vector matrix is the product of
   * reflections times descent.projectionScale when present. */
  readonly clifford?: OrdinaryCliffordLift;
  /** Natural triality module on the first fork, with zero-based
   * simple-root elements in product order over the cubic field. */
  readonly triality?: {
    readonly phi: readonly number[];
    readonly turns: readonly string[];
    /** Section in arm-first order for twisted tori. Parameters are
     * indexed by node. The exponent gives the semisimple part.
     * A transvection coefficient selects the unitary 21 class. */
    readonly steinberg?: {
      readonly parameters: readonly number[];
      readonly exponent: string;
      readonly transvection?: number;
    };
    readonly word: readonly {
      readonly node: number;
      readonly negative: boolean;
      readonly parameter: number;
    }[];
  };
  readonly lift?: OrdinaryRepresentativeLift;
}
