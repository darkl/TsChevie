import type { SemisimpleComponent } from '../rootdata/semisimple/geometric/SemisimpleTypes.js';

/** One rational unipotent class in the connected semisimple centralizer. */
export interface MixedUnipotentClass {
  /** Position in MixedClasses.connectedClasses, parallel to rationalClassesAt(q). */
  readonly index: number;
  /** Original geometric index in MixedClasses.unipotentClasses.classes. */
  readonly geometricIndex: number;
  /** Index of the unipotent component representative on this support, before fusion. */
  readonly componentIndex: number;
  /** Field-aware unipotent label in the connected centralizer. */
  readonly name: string;
}

/** Action of one rational semisimple-centralizer component on connected rational classes. */
export interface MixedComponentAction {
  /** Index in A(s) of the acting semisimple-centralizer component. */
  readonly componentIndex: number;
  /** Original ambient Weyl word and full lattice action. */
  readonly representative: SemisimpleComponent;
  /** Forward action on connectedClasses. Input index i maps to permutation[i]. */
  readonly permutation: readonly number[];
}

/** One rational mixed conjugacy class with the selected semisimple part. */
export interface MixedClass {
  /** Position in MixedClasses.classes, ordered by the first connected member. */
  readonly index: number;
  /** Exact label containing the semisimple point, rational cocycle and unipotent indices. */
  readonly label: string;
  /** Member with the least connectedClasses index, used in the mixed label. */
  readonly representative: MixedUnipotentClass;
  /** Distinct connected rational classes fused by the rational component group. */
  readonly members: readonly MixedUnipotentClass[];
  /** Order of the representative’s stabilizer in A(s)^F, equal to |A(s)^F| / members.length. */
  readonly componentStabilizerOrder: bigint;
}
