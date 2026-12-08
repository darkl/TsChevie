import { equalMatrices } from '../../../algebra/Matrix.js';
import type { RootDatum } from '../../RootDatum.js';
import { RootDatumSubcoset } from '../../RootDatumSubcoset.js';
import {
  RationalSemisimpleClasses,
  selectRationalSemisimpleClass,
} from '../rational/RationalSemisimpleClasses.js';
import type { RationalSemisimpleClass } from '../rational/RationalSemisimpleTypes.js';
import { fixedTorusLattice, fixedTorusPoints } from './RationalTorusPoints.js';
import { semisimplePointKey } from '../geometric/SemisimpleElement.js';
import { orbitEntries } from '../geometric/SemisimpleOrbit.js';
import { enumerationBudget } from '../geometric/TorsionCoordinates.js';
import { CentralizerTorusTransports } from './TorusIntersectionTransports.js';
import type {
  SemisimpleTorusIntersectionOptions,
  SemisimpleTorusPoint,
} from './TorusIntersectionTypes.js';

function requireAmbient(semisimple: RationalSemisimpleClasses, torus: RootDatumSubcoset): void {
  if (!(torus instanceof RootDatumSubcoset) || torus.W.semisimpleRank !== 0) {
    throw new RangeError('An embedded root-free maximal torus is required');
  }
  if (torus.parent.W !== semisimple.W) {
    throw new RangeError('The torus parent must be the original ambient root-datum owner');
  }
  if (!equalMatrices(torus.parent.F, semisimple.ambient.F)) {
    throw new RangeError('The torus and semisimple splitting need the same full ambient Frobenius');
  }
}

/**
 * Exact intersection of one rational semisimple class with an embedded T^F.
 * Distinct torus points and component-corrected centralizer tori are separate
 * records. Root-free and disconnected centralizers retain their full ambient
 * action. This supplies torus transports for subsequent Green-value evaluation.
 */
export class SemisimpleTorusIntersection {
  /** Original field-aware geometric orbit and rational component descent. */
  readonly semisimple: RationalSemisimpleClasses;
  /** Selected rational class, retained by identity. */
  readonly semisimpleClass: RationalSemisimpleClass;
  /** Original embedded torus; its immediate parent is the supplied ambient datum/coset. */
  readonly torus: RootDatumSubcoset;
  /** Original ambient paired root datum, including its isogeny and central lattice. */
  readonly W: RootDatum;
  /** Prime-power field size from semisimple.fieldSize. */
  readonly fieldSize: bigint;
  /** Exact number of rational torus points, the absolute determinant of q*F_T-I. */
  readonly torusOrder: bigint;
  /** Nontrivial Smith factors of the finite torus, in divisibility order. */
  readonly torusInvariants: readonly bigint[];
  /** Complete distinct matching T^F points, each with all component transports. */
  readonly points: readonly SemisimpleTorusPoint[];

  /**
   * Match a directly embedded root-free subspets against selected (index or owned
   * rational record, default 0). Smith residues enumerate T^F in the original
   * lattice; one geometric point orbit supplies transporters. Component descent
   * then keeps exactly the requested rational class and every connected-torus
   * transport. No Green or unipotent tables are constructed.
   * @throws RangeError for a different owner/Frobenius, a non-torus subcoset,
   * invalid selection/limits, or an enumeration exceeding a supplied bound.
   * @throws TypeError when semisimple is not a rational semisimple splitting.
   */
  constructor(
    semisimple: RationalSemisimpleClasses,
    torus: RootDatumSubcoset,
    selected: number | RationalSemisimpleClass = 0,
    options: SemisimpleTorusIntersectionOptions = {},
  ) {
    if (!(semisimple instanceof RationalSemisimpleClasses)) {
      throw new TypeError('A torus intersection requires a rational semisimple splitting');
    }
    const rational = selectRationalSemisimpleClass(semisimple, selected);
    requireAmbient(semisimple, torus);
    const maximumPoints = enumerationBudget(options.maximumPoints ?? 100_000, 'maximumPoints');
    const maximumElements = enumerationBudget(
      options.maximumElements ?? 100_000,
      'maximumElements',
    );
    this.semisimple = semisimple;
    this.semisimpleClass = rational;
    this.W = semisimple.W;
    this.torus = torus;
    this.fieldSize = semisimple.fieldSize;
    const lattice = fixedTorusLattice(torus.F, this.fieldSize);
    this.torusOrder = lattice.order;
    this.torusInvariants = Object.freeze(lattice.diagonal.filter((d) => d > 1n));
    if (lattice.order > BigInt(maximumPoints)) {
      throw new RangeError('The rational torus exceeds the point enumeration limit');
    }

    const points: Omit<SemisimpleTorusPoint, 'index'>[] = [];
    if (lattice.order % semisimple.element.order === 0n) {
      const orbit = new Map(
        [...orbitEntries(this.W, semisimple.element, maximumElements)].map((entry) => [
          semisimplePointKey(entry.point),
          entry.word,
        ]),
      );
      const frame = new CentralizerTorusTransports(semisimple, rational, torus);
      for (const point of fixedTorusPoints(this.W, lattice)) {
        const label = semisimplePointKey(point);
        const outward = orbit.get(label);
        if (outward === undefined) {
          continue;
        }
        const geometricTransporter = Object.freeze([...outward].reverse());
        const transports = frame.forPoint(geometricTransporter);
        if (transports.length !== 0) {
          points.push({ label, point, geometricTransporter, transports });
        }
      }
    }
    points.sort((a, b) => {
      if (a.label < b.label) {
        return -1;
      }
      if (a.label > b.label) {
        return 1;
      }
      return 0;
    });
    this.points = Object.freeze(points.map((point, index) => Object.freeze({ index, ...point })));
    Object.freeze(this);
  }
}

/**
 * Return the distinct T^F points in a selected rational semisimple class and
 * every component-corrected torus transport in its embedded connected centralizer.
 * Pass a root-free subspets of the same ambient datum and full Frobenius.
 * Equal centralizer-torus matrices retain their separate component records.
 * @throws RangeError for incompatible embeddings, invalid selection/limits or exceeded budgets.
 * @throws TypeError when semisimple is not a rational semisimple splitting.
 * @example
 * const G = rootdatum('pgl',4);
 * const splitting = rationalSemisimpleClasses(G, ss(G,[0,new Rational(1,2),0]),3);
 * semisimpleTorusIntersection(splitting,subspets(G,[],[0])).points[0].transports.length; // 2
 */
export function semisimpleTorusIntersection(
  semisimple: RationalSemisimpleClasses,
  torus: RootDatumSubcoset,
  selected: number | RationalSemisimpleClass = 0,
  options: SemisimpleTorusIntersectionOptions = {},
): SemisimpleTorusIntersection {
  return new SemisimpleTorusIntersection(semisimple, torus, selected, options);
}
