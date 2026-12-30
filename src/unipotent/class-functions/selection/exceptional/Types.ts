import type { ReeF4Type, ReeF4Factor } from '../../irreducible/ree-f4/Strata.js';
import type { OddE7Transports } from '../transport/E7Inputs.js';
import type { OddE7TripleFactor } from '../transport/E7Triples.js';
import type { OddE7LangTransport } from './ComponentTransport.js';
import type { OddE7Character, OddE7Form } from '../../irreducible/e7/odd/Catalog.js';
import type { OddE7Column } from '../../irreducible/e7/odd/Columns.js';
import type { OddE7Field } from '../../irreducible/e7/odd/Green.js';
import type { E6InvolutionMark } from '../../irreducible/e6/Jordan.js';
import type { CubicE6Group, E6Third } from '../../irreducible/e6/cubic/Fibres.js';
import type {
  OrdinaryPolynomial,
  OrdinaryCentreDomain,
  OrdinaryChart,
  OrdinaryRationalMatrix,
} from '../Types.js';

/** Split or twisted E₆, with 0 denoting odd characteristic. In characteristic three use qMod3 = 0. */
export type OrdinaryE6Group = {
  readonly kind: 'e6';
  readonly form: 'split' | 'twisted';
  readonly isogeny: 'adjoint' | CubicE6Group;
} & (
  | { readonly characteristic: 2; readonly qMod3: 1 | 2 }
  | { readonly characteristic: 0; readonly qMod3: E6Third }
);

/** Both E₇ lattices, their common simple group and the split regular embedding at q = 2^f. */
export interface OrdinaryEvenE7Group {
  readonly kind: 'e7';
  readonly isogeny: OddE7Form;
  readonly characteristic: 2;
  readonly qMod3: 1 | 2;
}

/** Four central forms of odd E₇. Residues 3 and 9 select characteristic three. */
export interface OrdinaryOddE7Group extends OddE7Field {
  readonly kind: 'e7';
  readonly characteristic: 0;
  readonly isogeny: OddE7Form;
}

/** Field branch and lattice of an E₇ catalog. */
export type OrdinaryE7Group = OrdinaryEvenE7Group | OrdinaryOddE7Group;

/** Leading exponent b or m, modulo 2(q−1), followed by the projected chart digits.
 * Its parity is defectRow times the projected point in turns, modulo two. */
export interface OrdinaryE7Scalar {
  readonly name: 'b' | 'm';
  readonly defectRow: readonly OrdinaryPolynomial[];
  /** Require defect zero on the central quotient or lifting locus. */
  readonly liftOnly: boolean;
  /** Require the exponent to be divisible by q−1. */
  readonly trivialSimilitude: boolean;
  /** The class representative interval, in multiples of q−1, for the cover or regular embedding. */
  readonly scalarPeriod?: 1 | 2;
  /** On derived restrictions scalar twists add two to b. On a quotient class forget the scalar lift. */
  readonly identify?: 'twists' | 'scalar';
}

/** A connected Jordan return. Triple positions are in the local simple frame. */
export type OrdinaryE7Return = Pick<
  OddE7Column,
  | 'label'
  | 'columns'
  | 'split'
  | 'regularSix'
  | 'triples'
  | 'quadratic'
  | 'tripleComparison'
  | 'primitiveSector'
  | 'primitiveSigns'
  | 'coxeter'
  | 'cubic'
> & {
  readonly halfSpin?: NonNullable<OddE7Column['halfSpin']>;
  /** Active components in each of the two positions, in local transport order. */
  readonly tripleFactors?: readonly (readonly OddE7TripleFactor[])[];
  /** Node orbits for rank-one projections in the corresponding positions. */
  readonly tripleCycles?: readonly (readonly (readonly number[])[])[];
};

/** The component may transport a row or a class independently of the diagonal lift. */
export type OrdinaryE7Mark =
  | ({ readonly kind: 'e7-row' } & Pick<OddE7Character, 'indices' | 'transported' | 'constituent'>)
  | {
      readonly kind: 'e7-column';
      readonly lift: 0 | 1;
      readonly reference: OrdinaryE7Return;
      /** The computed central action at the shared origin. The reference is already resolved. */
      readonly translation?: {
        readonly origin: OrdinaryE7Return;
        readonly bit: 0 | 1;
      };
    };

/** A missing part of an optional transport check. Answer the ID on this selection only. */
export interface OrdinaryE7ComparisonRequest {
  readonly id: `lifting.${'positive' | 'spinor' | 'lift'}` | `nonlifting.${'spinor' | 'lift'}`;
  readonly kind: 'e7-lifting' | 'e7-nonlifting';
  readonly position: OrdinaryE7Return;
  readonly choices: readonly number[];
}

/** Gauss orientation (positive by default) and the comparisons requested by nextComparison. */
export interface OrdinaryE7Choices {
  /** Check the comparison of two triples or the D₆ primitive positions. */
  readonly transports?: OddE7Transports;
  /** Compute the simple-image translation on the two actual Lang classes. */
  readonly lang?: OddE7LangTransport;
  readonly gaussSign?: 1 | -1;
  readonly answers?: Readonly<Record<string, number>>;
}

/** Affine ambient torus columns for E₆ or E₇. Normalizer actions are paged separately.
 * On a disconnected locus remove points fixed modulo the lattice by any excluded stabilizer. */
export interface OrdinaryExceptionalCentre extends OrdinaryCentreDomain {
  readonly kind: 'exceptional-centre';
  readonly armOrder: 1 | 2 | 3;
  readonly componentOrder: 1 | 2 | 3;
  readonly quadratic?: OrdinaryE7Scalar;
  /** Final independent scalar digit on the even E₇ regular embedding, modulo q−1. */
  readonly splitScalar?: 'kCentre' | 'jCentre';
  readonly component?: OrdinaryRationalMatrix;
  readonly excludedStabilizers: readonly OrdinaryRationalMatrix[];
  readonly charts: readonly (OrdinaryChart & { readonly isolatedCoset?: E6Third })[];
  /** One congruence on (1,k) per chart, before the optional final central digit. */
  readonly cubic?: {
    readonly residue: E6Third;
    readonly congruences: readonly (readonly E6Third[])[];
    readonly defaultChart: number;
  };
}

/** Determinant origin, central lift and rational translation are independent marks. */
export type OrdinaryE6Mark =
  | {
      readonly kind: 'e6-row';
      readonly indices: readonly number[];
      readonly centralExponent?: E6Third;
      readonly constituent?: E6Third;
    }
  | {
      readonly kind: 'e6-column';
      readonly columns: readonly number[];
      readonly orbitSize: number;
      readonly determinant?: E6Third;
      readonly regular?: E6Third;
      readonly involution?: E6InvolutionMark;
      readonly lift?: E6Third;
      readonly translation?: E6Third;
    };

/** Parent orbit in the full Ree group, with its intrinsic cyclic starts in decimal. */
export interface OrdinaryTitsDomain {
  readonly kind: 'tits';
  /** Full-group semisimple parameter of a class at Q=2. */
  readonly ree?: {
    readonly type: ReeF4Type;
    readonly factor: ReeF4Factor;
    readonly turns: readonly string[];
  };
  readonly parents: readonly {
    readonly type: number;
    readonly label: string;
    readonly residues: readonly string[];
  }[];
}
