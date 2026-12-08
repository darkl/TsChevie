import type { SemisimpleComponent } from '../rootdata/semisimple/geometric/SemisimpleTypes.js';

/** One rational unipotent class in the connected semisimple centralizer. */
export interface MixedUnipotentClass {
  /** Position in MixedClasses.connectedClasses, parallel to rationalClassesAt(q). */
  readonly index: number;
  /** Original geometric index in MixedClasses.unipotentClasses.classes. */
  readonly geometricIndex: number;
  /** Full geometric component representative index, with field descent retained. */
  readonly componentIndex: number;
  /** Field-aware unipotent label in the connected centralizer. */
  readonly name: string;
}

/** Action of one rational semisimple-centralizer component on connected rational classes. */
export interface MixedComponentAction {
  /** Index in the semisimple centralizer's full geometric component complement. */
  readonly componentIndex: number;
  /** Original ambient Weyl word and full lattice action. */
  readonly representative: SemisimpleComponent;
  /** Forward permutation of MixedClasses.connectedClasses indices. */
  readonly permutation: readonly number[];
}

/** One rational mixed conjugacy class with the selected semisimple part. */
export interface MixedClass {
  /** Position in MixedClasses.classes, ordered by the first connected member. */
  readonly index: number;
  /** Exact label containing the semisimple point, rational cocycle and unipotent indices. */
  readonly label: string;
  /** First connected-centralizer rational class in this component orbit. */
  readonly representative: MixedUnipotentClass;
  /** Distinct connected rational classes fused by the rational component group. */
  readonly members: readonly MixedUnipotentClass[];
  /** Stabilizer order in A(s)^F; this is not the full mixed centralizer order. */
  readonly componentStabilizerOrder: bigint;
}
