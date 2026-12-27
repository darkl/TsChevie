import type { E6InvolutionMark } from '../../irreducible/e6/Jordan.js';
import type { CubicE6Group, E6Third } from '../../irreducible/e6/cubic/Fibres.js';
import type { OrdinaryCentreDomain, OrdinaryChart, OrdinaryRationalMatrix } from '../Types.js';

/** Split or twisted E₆, with 0 denoting odd characteristic. In characteristic three use qMod3 = 0. */
export type OrdinaryE6Group = {
  readonly kind: 'e6';
  readonly form: 'split' | 'twisted';
  readonly isogeny: 'adjoint' | CubicE6Group;
} & (
  | { readonly characteristic: 2; readonly qMod3: 1 | 2 }
  | { readonly characteristic: 0; readonly qMod3: E6Third }
);

/** The two E₇ lattices at q = 2^f. */
export interface OrdinaryE7Group {
  readonly kind: 'e7';
  readonly isogeny: 'adjoint' | 'simply-connected';
  readonly characteristic: 2;
  readonly qMod3: 1 | 2;
}

/** Affine ambient torus columns for E₆ or E₇. Normalizer actions are paged separately.
 * In E₆ remove points fixed modulo the lattice by any excluded stabilizer. */
export interface OrdinaryExceptionalCentre extends OrdinaryCentreDomain {
  readonly kind: 'exceptional-centre';
  readonly armOrder: 1 | 2 | 3;
  readonly componentOrder: 1 | 3;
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
  readonly parents: readonly {
    readonly type: number;
    readonly label: string;
    readonly residues: readonly string[];
  }[];
}
