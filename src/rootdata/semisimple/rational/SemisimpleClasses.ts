import { finiteField } from '../../../algebra/FiniteField.js';
import { RootDatum } from '../../RootDatum.js';
import { RootDatumCoset } from '../../RootDatumCoset.js';
import { twistings } from '../../Twistings.js';
import {
  rationalSemisimpleClasses,
  type RationalSemisimpleClasses,
} from './RationalSemisimpleClasses.js';
import { fixedTorusLattice, fixedTorusPoints } from '../tori/RationalTorusPoints.js';
import type {
  SemisimpleClass,
  SemisimpleClassesOptions,
  RationalSemisimpleTorus,
} from './SemisimpleClassesTypes.js';
import type { SemisimpleElement } from '../geometric/SemisimpleElement.js';
import { orbit } from '../geometric/SemisimpleOrbit.js';
import { enumerationBudget } from '../geometric/TorsionCoordinates.js';

function pointKey(point: SemisimpleElement): string {
  return JSON.stringify(point.toJSON());
}

/**
 * Identify exact W-orbits, including scalar and coupled-isogeny identifications
 * already encoded in the ambient integral datum. Keep only rational-torus
 * points in the remaining map; a temporary orbit costs at most |W| points.
 */
function geometricRepresentatives(
  points: Map<string, SemisimpleElement>,
  maximumElements: number,
): readonly SemisimpleElement[] {
  const representatives: SemisimpleElement[] = [];
  for (const point of points.values()) {
    let representative = point;
    let minimum = pointKey(point);
    for (const member of orbit(point.W, point, { maximumElements })) {
      const key = pointKey(member);
      points.delete(key);
      if (key < minimum) {
        representative = member;
        minimum = key;
      }
    }
    representatives.push(representative);
  }
  return representatives.sort((left, right) => {
    const a = pointKey(left);
    const b = pointKey(right);
    if (a < b) {
      return -1;
    }
    if (a > b) {
      return 1;
    }
    return 0;
  });
}

/**
 * Complete semisimple conjugacy classes at one finite field size for an ordinary
 * finite crystallographic root datum. Rational torus points cover every stable
 * geometric orbit; exact Weyl identity removes overlap before component descent.
 * Representatives and labels use the caller's integral lattice and root frame.
 */
export class SemisimpleClasses {
  /** Original ordinary Frobenius coset; a split datum receives the identity action. */
  readonly ambient: RootDatumCoset;
  /** Original ambient datum, including every central direction and coupled isogeny. */
  readonly W: RootDatum;
  /** Prime-power field size retained as bigint in the established safe-integer field range. */
  readonly fieldSize: bigint;
  /** Rational maximal tori in twistings' ambient-word shortlex order, with finite Smith structures. */
  readonly tori: readonly RationalSemisimpleTorus[];
  /** Stable geometric orbits, ordered by the least serialized exact coordinates in each W-orbit. */
  readonly geometricClasses: readonly RationalSemisimpleClasses[];
  /** Every rational component label once, with geometric order first and component shortlex order second. */
  readonly classes: readonly SemisimpleClass[];

  /**
   * Enumerate rational semisimple classes from all rational maximal-torus lattices.
   * The complete torus-point count is checked before any point is generated.
   * @throws RangeError for an invalid field, unsupported ordinary input, invalid limits,
   * or a Weyl/torus/alcove/component enumeration exceeding its explicit budget.
   */
  constructor(
    input: RootDatum | RootDatumCoset,
    fieldSize: number | bigint,
    options: SemisimpleClassesOptions = {},
  ) {
    if (input instanceof RootDatum) {
      this.ambient = new RootDatumCoset(input);
    } else if (input instanceof RootDatumCoset) {
      this.ambient = input;
    } else {
      throw new RangeError('Semisimple enumeration requires an ordinary root-datum coset');
    }
    this.W = this.ambient.W;
    const field = finiteField(fieldSize, 0);
    this.fieldSize = field.q;
    const maximumElements = enumerationBudget(
      options.maximumElements ?? 100_000,
      'maximumElements',
    );
    const maximumPoints = enumerationBudget(options.maximumPoints ?? 100_000, 'maximumPoints');
    const maximumCandidates = enumerationBudget(
      options.maximumCandidates ?? 100_000,
      'maximumCandidates',
    );
    const tori = twistings(this.ambient, [], { maximumElements });
    const lattices = tori.map((torus) => fixedTorusLattice(torus.F, field.q));
    const pointCount = lattices.reduce((sum, lattice) => sum + lattice.order, 0n);
    if (pointCount > BigInt(maximumPoints)) {
      throw new RangeError('Semisimple tori exceed the torus point enumeration limit');
    }
    this.tori = Object.freeze(
      tori.map((coset, i) =>
        Object.freeze({
          coset,
          order: lattices[i].order,
          invariants: Object.freeze(lattices[i].diagonal.filter((d) => d > 1n)),
        }),
      ),
    );

    // Different torus forms often contain the same point. Deduplicate those
    // coordinates first, then remove entire geometric W-orbits, never just
    // equal centralizer types or finite-field orders.
    const points = new Map<string, SemisimpleElement>();
    for (const lattice of lattices) {
      for (const point of fixedTorusPoints(this.W, lattice)) {
        points.set(pointKey(point), point);
      }
    }
    this.geometricClasses = Object.freeze(
      geometricRepresentatives(points, maximumElements).map((point) =>
        rationalSemisimpleClasses(this.ambient, point, field.q, { maximumCandidates }),
      ),
    );
    const classes: SemisimpleClass[] = [];
    for (const [geometricIndex, geometric] of this.geometricClasses.entries()) {
      for (const rationalClass of geometric.classes) {
        classes.push(
          Object.freeze({
            index: classes.length,
            geometricIndex,
            label: JSON.stringify([geometric.element.toJSON(), rationalClass.representative.word]),
            element: geometric.element,
            rationalClass,
          }),
        );
      }
    }
    this.classes = Object.freeze(classes);
    Object.freeze(this);
  }
}

/**
 * Enumerate every rational semisimple class at a prime-power field size q.
 * Supply an ordinary split/twisted datum; the result separates geometric points
 * from their component-cocycle labels and connected-centralizer Frobenius forms.
 * Limits bound the Weyl group, the sum of rational torus orders and the finite
 * alcove/component groups. An exceeded limit raises RangeError, with no partial catalog.
 * @example semisimpleClasses(rootdatum('pgl',2),3).classes.length; // 4
 */
export function semisimpleClasses(
  input: RootDatum | RootDatumCoset,
  fieldSize: number | bigint,
  options: SemisimpleClassesOptions = {},
): SemisimpleClasses {
  return new SemisimpleClasses(input, fieldSize, options);
}
