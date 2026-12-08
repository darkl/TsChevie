import type { RootDatumSubcoset } from '../../RootDatumSubcoset.js';
import type { SemisimpleElement } from '../geometric/SemisimpleElement.js';
import type { RationalSemisimpleClass } from './RationalSemisimpleTypes.js';

/** Explicit finite bounds for complete enumeration; exceeding one raises RangeError. */
export interface SemisimpleClassesOptions {
  /** Maximum ambient Weyl-group order, also bounding each point orbit; defaults to 100,000. */
  readonly maximumElements?: number;
  /** Maximum sum of rational maximal-torus orders before point enumeration; defaults to 100,000. */
  readonly maximumPoints?: number;
  /** Maximum alcove/component candidates in each rational splitting; defaults to 100,000. */
  readonly maximumCandidates?: number;
}

/** One rational maximal torus in the ambient root frame at the catalog's field size. */
export interface RationalSemisimpleTorus {
  /** Embedded full-rank, root-free subcoset with its complete wF action. */
  readonly coset: RootDatumSubcoset;
  /** Number of rational points, the absolute determinant of qF-I. */
  readonly order: bigint;
  /** Nontrivial positive Smith factors, giving the finite torus as a product of cyclic groups. */
  readonly invariants: readonly bigint[];
}

/** One rational class, keeping its geometric representative and component cocycle distinct. */
export interface SemisimpleClass {
  /** Zero-based position in the catalog's complete rational list. */
  readonly index: number;
  /** Index in the catalog's geometricClasses array. */
  readonly geometricIndex: number;
  /** JSON pair of canonical exact geometric coordinates and the component-representative word. */
  readonly label: string;
  /** Common geometric torus point; the rational class is specified by rationalClass's Frobenius. */
  readonly element: SemisimpleElement;
  /** Component label, connected-centralizer Frobenius and exact connected/full orders. */
  readonly rationalClass: RationalSemisimpleClass;
}
