import { finiteField } from '../algebra/FiniteField.js';
import { gcd } from '../algebra/Rational.js';
import type { RootDatumCoset } from '../rootdata/RootDatumCoset.js';
import { RationalSemisimpleClasses } from '../rootdata/semisimple/RationalSemisimpleClasses.js';
import type { RationalSemisimpleClass } from '../rootdata/semisimple/RationalSemisimpleTypes.js';
import { unipotentClasses, type UnipotentClasses } from '../unipotent/green/UnipotentClasses.js';
import { mixedComponentActions } from './MixedClassActions.js';
import type { MixedClass, MixedComponentAction, MixedUnipotentClass } from './MixedClassTypes.js';

function selectClass(
  owner: RationalSemisimpleClasses,
  selected: number | RationalSemisimpleClass,
): RationalSemisimpleClass {
  if (typeof selected === 'number') {
    if (!Number.isSafeInteger(selected) || selected < 0 || selected >= owner.classes.length) {
      throw new RangeError('The rational semisimple class index is out of range');
    }
    return owner.classes[selected];
  }
  if (!owner.classes.includes(selected)) {
    throw new RangeError('The selected rational class must belong to the supplied splitting');
  }
  return selected;
}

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
   * Nontrivial component actions use complete rooted type-A tuples when each
   * stable geometric support has one rational class; singleton lists are fixed.
   * Queries construct class metadata independently of Green and ICC tables.
   * @throws RangeError for an invalid selection, unavailable connected metadata,
   * p-torsion rational components, or an uncertified rational component action.
   */
  constructor(
    semisimple: RationalSemisimpleClasses,
    selected: number | RationalSemisimpleClass = 0,
  ) {
    if (!(semisimple instanceof RationalSemisimpleClasses)) {
      throw new TypeError('Mixed classes require a rational semisimple splitting');
    }
    const rational = selectClass(semisimple, selected);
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
