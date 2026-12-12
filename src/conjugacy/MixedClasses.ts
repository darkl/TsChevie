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
   * Classify the rational unipotent labels of the connected centralizer
   * under its rational components. A component may rotate or exchange
   * Frobenius cycles. Its permutation acts on labels over the return field
   * of each cycle, keeping the original geometric and component indices.
   * This uses class metadata independently of Green and ICC tables.
   * @param semisimple Splitting of a geometric orbit at the desired field size.
   * @param selected Zero-based index (default 0) or a record from semisimple.classes.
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
 * Enumerate the mixed conjugacy classes with a given rational semisimple part.
 * Each result groups the connected unipotent labels fused by rational components.
 * @param semisimple Rational splitting at the desired field size.
 * @param selected Index (default 0) or the corresponding record from semisimple.classes.
 * @returns The connected labels, component permutations and resulting orbits.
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
