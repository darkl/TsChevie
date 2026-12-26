import { q, type LaurentPolynomial } from '../../../../algebra/LaurentPolynomial.js';
import type { RootDatum } from '../../../../rootdata/RootDatum.js';
import type { RootDatumCoset } from '../../../../rootdata/RootDatumCoset.js';
import { projectiveOrthogonalDomain } from '../../irreducible/gso/projective/ProjectiveOrthogonalDomain.js';
import type { GOClass } from '../../irreducible/gso/GSOTypes.js';
import { orthogonalFactorOrder } from '../../symbolic/orthogonal/OrthogonalBlockClasses.js';
import { evenOrthogonalDomain } from '../../symbolic/orthogonal/EvenOrthogonalCycles.js';
import { realizableProfiles, totalMultiplicity } from '../PrimaryCounting.js';
import { sumTraceClassCounts, type TraceClassCount } from '../projective/ProjectiveTraceCounts.js';
import type { MultiplierSquareClass } from '../SymplecticClassTypes.js';
import type { TraceOrbitKey } from '../TraceOrbits.js';
import { goMarkSelection, goMarkSelections } from './GOClassMarks.js';
import { goClassRecord } from './GOClassRecords.js';
import type {
  GOClassCatalogOptions,
  GOClassInfo,
  GOClassProfile,
  NumericGOClassInfo,
} from './GOClassTypes.js';
import { orthogonalFieldSize } from './RegularOrthogonalClasses.js';

/** Lazy rational Jordan families for full GO or full rational PGO in even dimension at odd q.
 * Both groups share marked lifts and differ in multiplicity and centralizer order.
 * @see goClassTypes
 * @see pgoClassTypes */
export class GOClassCatalog {
  /** The caller's original vector (GO) or adjoint (PGO) datum. */
  readonly group: RootDatum;
  /** The original Frobenius coset, when supplied. */
  readonly coset?: RootDatumCoset;
  /** SO vector frame for the marked GO lifts. */
  readonly specialOrthogonal: RootDatum | RootDatumCoset;
  readonly rank: number;
  readonly form: 'split' | 'nonsplit';
  /** True when the multiplicities and centralizer orders refer to full rational PGO. */
  readonly projective: boolean;
  readonly scope: 'semisimple' | 'all';
  readonly multiplierSquareClass?: MultiplierSquareClass;
  readonly determinantSign?: 1 | -1;
  #count?: TraceClassCount;
  #order?: LaurentPolynomial;

  /** Certify the supplied lattice and Frobenius without enumerating classes.
   * @throws RangeError for an incompatible frame, component or scope. */
  constructor(
    input: RootDatum | RootDatumCoset,
    target: 'GO' | 'PGO',
    options: GOClassCatalogOptions = {},
  ) {
    this.projective = target === 'PGO';
    if (target === 'PGO') {
      const domain = projectiveOrthogonalDomain(input);
      this.specialOrthogonal = domain.specialOrthogonal;
      this.group = domain.group;
      this.form = domain.form;
      if (domain.coset) {
        this.coset = domain.coset;
      }
    } else if (target === 'GO') {
      const domain = evenOrthogonalDomain(input);
      this.specialOrthogonal = input;
      this.group = domain.group;
      this.form = domain.form;
      if (domain.coset) {
        this.coset = domain.coset;
      }
    } else {
      throw new RangeError('Choose GO or full rational PGO');
    }
    this.rank = this.group.rank;
    this.scope = options.scope ?? 'all';
    if (this.scope !== 'semisimple' && this.scope !== 'all') {
      throw new RangeError('Select a semisimple or all-class GO catalog');
    }
    const { multiplierSquareClass, determinantSign } = options;
    if (multiplierSquareClass !== undefined) {
      if (multiplierSquareClass !== 'square' && multiplierSquareClass !== 'nonsquare') {
        throw new RangeError('Choose a square or nonsquare multiplier');
      }
      this.multiplierSquareClass = multiplierSquareClass;
    }
    if (determinantSign !== undefined) {
      if (determinantSign !== 1 && determinantSign !== -1) {
        throw new RangeError('Choose a relative determinant sign +1 or −1');
      }
      this.determinantSign = determinantSign;
    }
    Object.freeze(this);
  }

  /** Order of the full finite group, independent of any catalog filters. */
  get groupOrder(): LaurentPolynomial {
    if (!this.#order) {
      this.#order = orthogonalFactorOrder(this.rank, this.form).mul(2);
      if (!this.projective) {
        this.#order = this.#order.mul(q.sub(1));
      }
    }
    return this.#order;
  }

  /** Stream each family once, omitting scalar orders impossible on every odd field. */
  get classTypes(): Iterable<GOClassInfo, void, undefined> {
    return this.#entries();
  }

  *#entries(): Generator<GOClassInfo, void, undefined> {
    for (const marked of goMarkSelections(this)) {
      for (const order of [1, 2] as const) {
        if (order === 2 && !marked.selfDualFixed) {
          continue;
        }
        const info = goClassRecord(this, marked, order);
        if (info.classMultiplicity.branches.some((b) => !b.polynomial.isZero)) {
          yield info;
        }
      }
    }
  }

  /** Normalize a single supplied profile without enumeration. Either scalar root and
   * any isometry mark give the same family. An impossible scalar order has zero count.
   * @throws RangeError for incompatible dimensions, field branch, marks or scope. */
  classInfo(profile: GOClassProfile): GOClassInfo {
    if (profile.scalarOrder !== 1 && profile.scalarOrder !== 2) {
      throw new RangeError('Choose rational scalar order one or two');
    }
    const marked = goMarkSelection(this, profile);
    const info = goClassRecord(this, marked, profile.scalarOrder);
    if (
      (this.scope === 'semisimple' && !info.isSemisimple) ||
      (this.multiplierSquareClass !== undefined &&
        info.multiplierSquareClass !== this.multiplierSquareClass) ||
      (this.determinantSign !== undefined && info.determinantSign !== this.determinantSign)
    ) {
      throw new RangeError('The GO class lies outside the selected catalog scope');
    }
    return info;
  }

  /** Total symbolic count on the two odd residues modulo four. */
  get classCountFormula(): TraceClassCount {
    return (this.#count ??= sumTraceClassCounts(this.#multiplicities(), 0));
  }

  *#multiplicities(): Generator<TraceClassCount, void, undefined> {
    for (const info of this.classTypes) {
      yield info.classMultiplicity;
    }
  }

  /** Stream the nonempty families, retaining formal eigenvalues and lazy centralizer orders.
   * @throws RangeError unless fieldSize is an odd prime power. */
  specialize(fieldSize: number | bigint): Iterable<NumericGOClassInfo, void, undefined> {
    return this.#numeric(orthogonalFieldSize(fieldSize));
  }

  *#numeric(fieldSize: bigint): Generator<NumericGOClassInfo, void, undefined> {
    for (const [info, classMultiplicity] of realizableProfiles(this.classTypes, fieldSize)) {
      yield Object.freeze({
        name: info.name,
        profile: info.profile,
        fieldSize,
        classMultiplicity,
        determinantSign: info.determinantSign,
        multiplierSquareClass: info.multiplierSquareClass,
        rationalMarks: info.rationalMarks,
        selfDualFixed: info.selfDualFixed,
        isSemisimple: info.isSemisimple,
        scalarFiber: info.scalarFiber,
        conditions: info.conditions,
        classExists: info.classExists,
        validateRepresentative: info.validateRepresentative,
        get classSize(): GOClassInfo['classSize'] {
          return info.classSize;
        },
        get parameter(): GOClass {
          return info.parameter;
        },
        get traceOrbits(): readonly TraceOrbitKey[] {
          return info.traceOrbits;
        },
        get centralizerOrderPolynomial(): LaurentPolynomial {
          return info.centralizerOrderPolynomial;
        },
      });
    }
  }

  /** Count classes in the selected scope, including all allowed GO multipliers.
   * @throws RangeError unless fieldSize is an odd prime power. */
  classCount(fieldSize: number | bigint): bigint {
    if (this.#count) {
      return this.#count.evaluate(fieldSize).toBigInt();
    }
    return totalMultiplicity(this.specialize(fieldSize));
  }
}

/** Construct the even-dimensional GO catalog at odd q in the SO vector frame.
 * The rank-one vector forms are the GL₁ and U₁ tori.
 * Omit filters to include all Jordan forms on both determinants and multiplier classes.
 * @throws RangeError for an incompatible SO datum, Frobenius or scope.
 * @example goClassTypes(rootdatum('so', 4)).classCount(3); // 29n */
export function goClassTypes(
  input: RootDatum | RootDatumCoset,
  options?: GOClassCatalogOptions,
): GOClassCatalog {
  return new GOClassCatalog(input, 'GO', options);
}

/** Construct the catalog for full rational PGO at odd q on an adjoint datum.
 * The parameter of each family is a GO lift for pgoCharacterExpression.
 * @throws RangeError for an incompatible adjoint datum, Frobenius or scope.
 * @example pgoClassTypes(rootdatum('pso', 4)).classCount(3); // 20n */
export function pgoClassTypes(
  input: RootDatum | RootDatumCoset,
  options?: GOClassCatalogOptions,
): GOClassCatalog {
  return new GOClassCatalog(input, 'PGO', options);
}
