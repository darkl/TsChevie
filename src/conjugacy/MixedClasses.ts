import { finiteField } from '../algebra/FiniteField.js';
import { gcd } from '../algebra/Rational.js';
import type { RootDatumCoset } from '../rootdata/RootDatumCoset.js';
import {
  RationalSemisimpleClasses,
  selectRationalSemisimpleClass,
} from '../rootdata/semisimple/rational/RationalSemisimpleClasses.js';
import type { RationalSemisimpleClass } from '../rootdata/semisimple/rational/RationalSemisimpleTypes.js';
import { unipotentClasses, type UnipotentClasses } from '../unipotent/green/UnipotentClasses.js';
import { mixedComponentActions } from './MixedClassActions.js';
import type { MixedClass, MixedComponentAction, MixedUnipotentClass } from './MixedClassTypes.js';

/**
 * Rational mixed classes with one prescribed semisimple part. Jordan
 * decomposition reduces their classification to rational unipotent classes in
 * C_G(s)^0, followed by the action of A(s)^F. Every connected label is retained
 * before fusion, including distinct rational classes with the same partition.
 * The connected datum and its full Frobenius remain in the caller's X/Y bases.
 */
export class MixedClasses {
  /** Original field-aware splitting of the geometric semisimple Weyl orbit. */
  readonly semisimple: RationalSemisimpleClasses;
  /** Selected rational semisimple cocycle, retained by identity. */
  readonly semisimpleClass: RationalSemisimpleClass;
  /** Prime-power field size from semisimple.fieldSize. */
  readonly fieldSize: bigint;
  /** Embedded connected centralizer with the selected cocycle's full Frobenius. */
  readonly connectedCentralizer: RootDatumCoset;
  /** Existing lazy class provider on the original connected datum and Frobenius. */
  readonly unipotentClasses: UnipotentClasses;
  /** Connected-centralizer rational labels before component fusion. */
  readonly connectedClasses: readonly MixedUnipotentClass[];
  /** Certified action of every rational semisimple-centralizer component. */
  readonly componentActions: readonly MixedComponentAction[];
  /** Mixed classes, one for each component orbit on connectedClasses. */
  readonly classes: readonly MixedClass[];

  /**
   * Classify mixed classes above one rational semisimple class at the splitting's
   * field size. selected is its zero-based index (default 0) or its actual record.
   * A connected rational centralizer uses its supported unipotent class provider.
   * Nontrivial component actions use certified family rules on full rational
   * labels. Ordinary odd SO uses its natural vector weight and weighted Dynkin
   * transport: odd-block rational labels are fixed and very-even supports are
   * exchanged, including triality-related D4 frames. Provider class names and
   * geometric/component indices retain their original canonical root frame.
   * A vector lattice in a chain frame keeps its individual rational labels.
   * Independent factors compose the same component action. Within a length-d
   * Frobenius cycle, a commuting component can rotate the starting factor.
   * Transport back along the cycle acts on its labels over q^d when the
   * intervening field power preserves them, as for connected-center type A
   * and odd-field orthogonal isometries on the natural vector lattice.
   * Rooted type-A tuples certify actions when each support has one rational
   * label. Singleton lists are fixed.
   * Queries construct class metadata independently of Green and ICC tables.
   * @throws RangeError for an invalid selection, unavailable connected metadata,
   * p-torsion rational components, or an uncertified rational component action.
   * @throws TypeError when semisimple is not a rational semisimple splitting.
   */
  constructor(
    semisimple: RationalSemisimpleClasses,
    selected: number | RationalSemisimpleClass = 0,
  ) {
    if (!(semisimple instanceof RationalSemisimpleClasses)) {
      throw new TypeError('Mixed classes require a rational semisimple splitting');
    }
    const rational = selectRationalSemisimpleClass(semisimple, selected);
    const field = finiteField(semisimple.fieldSize, 0);
    if (gcd(rational.componentCentralizerOrder, BigInt(field.characteristic)) !== 1n) {
      throw new RangeError(
        'Unipotents outside the connected centralizer require a p-component construction',
      );
    }

    this.semisimple = semisimple;
    this.semisimpleClass = rational;
    this.fieldSize = field.q;
    this.connectedCentralizer = rational.connectedFrobenius;
    this.unipotentClasses = unipotentClasses(this.connectedCentralizer, field.characteristic);
    const pairs = this.unipotentClasses.rationalClassesAt(field.q);
    const names = this.unipotentClasses.rationalClassNamesAt(field.q);
    this.connectedClasses = Object.freeze(
      pairs.map(([geometricIndex, componentIndex], index) =>
        Object.freeze({ index, geometricIndex, componentIndex, name: names[index] }),
      ),
    );
    this.componentActions = mixedComponentActions(
      semisimple,
      rational,
      this.unipotentClasses,
      this.connectedClasses,
    );

    const seen = new Set<number>();
    const classes: MixedClass[] = [];
    for (const row of this.connectedClasses) {
      if (seen.has(row.index)) {
        continue;
      }
      // All rational components are present, so their images give the entire
      // orbit directly. Inner connected choices preserve each rational class.
      const indices = [
        ...new Set(this.componentActions.map((action) => action.permutation[row.index])),
      ].sort((a, b) => a - b);
      for (const index of indices) {
        if (seen.has(index)) {
          throw new Error('Rational component orbits must be disjoint');
        }
        seen.add(index);
      }
      const members = Object.freeze(indices.map((i) => this.connectedClasses[i]));
      const representative = members[0];
      const orbitSize = BigInt(members.length);
      if (rational.componentCentralizerOrder % orbitSize !== 0n) {
        throw new Error('A component orbit must divide the rational component order');
      }
      classes.push(
        Object.freeze({
          index: classes.length,
          label: JSON.stringify([
            semisimple.element.toJSON(),
            rational.representative.word,
            [representative.geometricIndex, representative.componentIndex],
          ]),
          representative,
          members,
          componentStabilizerOrder: rational.componentCentralizerOrder / orbitSize,
        }),
      );
    }
    this.classes = Object.freeze(classes);
    Object.freeze(this);
  }
}

/**
 * Return rational mixed classes above selected in a rational semisimple splitting.
 * Uses the splitting's field size and embedded connected-centralizer Frobenius;
 * every connected rational unipotent label occurs in exactly one fusion orbit.
 * @throws RangeError for an invalid selection or unsupported class/component data.
 * @throws TypeError when semisimple is not a rational semisimple splitting.
 * @example
 * const W = rootdatum('pgl', 4);
 * const splitting = rationalSemisimpleClasses(W, ss(W, [0, new Rational(1, 2), 0]), 3);
 * mixedClasses(splitting).classes.length; // 3
 */
export function mixedClasses(
  semisimple: RationalSemisimpleClasses,
  selected: number | RationalSemisimpleClass = 0,
): MixedClasses {
  return new MixedClasses(semisimple, selected);
}
