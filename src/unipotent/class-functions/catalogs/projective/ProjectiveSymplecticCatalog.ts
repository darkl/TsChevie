import { q, ONE, type LaurentPolynomial } from '../../../../algebra/LaurentPolynomial.js';
import { RationalLaurentPolynomial } from '../../../../algebra/RationalLaurentPolynomial.js';
import type { Matrix } from '../../../../algebra/Matrix.js';
import { rootdatum } from '../../../../rootdata/RootDatumConstructors.js';
import type { RootDatum } from '../../../../rootdata/RootDatum.js';
import type { RootDatumCoset } from '../../../../rootdata/RootDatumCoset.js';
import { SymplecticClassCatalog } from '../SymplecticClassCatalog.js';
import type { MultiplierSquareClass, SymplecticClassInfo } from '../SymplecticClassTypes.js';
import { primaryProfiles, normalizedPrimary } from '../PrimaryProfiles.js';
import { traceOrbitMultiplicity } from '../TraceOrbits.js';
import { traceOrbitCount } from '../TraceOrbitCounts.js';
import { realizableProfiles, totalMultiplicity } from '../PrimaryCounting.js';
import { projectiveSymplecticFrame } from './ProjectiveSymplecticFrame.js';
import {
  projectiveSymplecticField,
  projectiveSymplecticMultiplicity,
  sumProjectiveSymplecticCounts,
} from './ProjectiveSymplecticCounts.js';
import { projectiveSymplecticRepresentativeFactory } from './ProjectiveSymplecticRepresentatives.js';
import type {
  ProjectiveSymplecticCatalogOptions,
  ProjectiveSymplecticClassInfo,
  ProjectiveSymplecticClassProfile,
  ProjectiveSymplecticCount,
  ProjectiveSymplecticSpecialization,
  ProjectiveSymplecticRepresentative,
  NumericProjectiveSymplecticClassInfo,
} from './ProjectiveSymplecticTypes.js';

/**
 * Lazy regular semisimple families in the full split adjoint group PGSp_(2n)(q).
 * Rational points are GSp_(2n)(q)/F_q×. Odd characteristic retains both
 * multiplier square classes, unlike the image of Sp. Within either branch,
 * one common negation acts on every trace primary; its stabilizer determines
 * the rational component group and full centralizer. Characteristic two has
 * one multiplier class and no residual negation.
 */
export class ProjectiveSymplecticClassCatalog {
  readonly group: RootDatum;
  readonly coset: RootDatumCoset;
  readonly rank: number;
  readonly characteristic: 0 | 2;
  /** Original X characters in ordered natural covering weights and the shared multiplier. */
  readonly coveringWeights: Matrix;
  /** Standard GSp datum used solely for the explicitly named lift metadata. */
  readonly coveringGroup: RootDatum;
  /** Order of the full rational adjoint group, equal to the Sp order, not its central image order. */
  readonly groupOrder: LaurentPolynomial;
  readonly #frame: ReturnType<typeof projectiveSymplecticFrame>;
  readonly #lifts = new Map<MultiplierSquareClass, SymplecticClassCatalog>();
  #count?: ProjectiveSymplecticCount;

  /**
   * Certify the caller's adjoint paired C lattice and identity Frobenius.
   * rootdatum('psp',2*n) supplies this datum; at rank one it is PGL2.
   * @throws RangeError for another isogeny, nonidentity Frobenius or characteristic other than 0/2.
   */
  constructor(input: RootDatum | RootDatumCoset, options: ProjectiveSymplecticCatalogOptions = {}) {
    const frame = projectiveSymplecticFrame(input);
    const characteristic = options.characteristic ?? 0;
    if (characteristic !== 0 && characteristic !== 2) {
      throw new RangeError('Choose characteristic 0 (odd) or 2');
    }
    this.#frame = frame;
    this.group = frame.group;
    this.coset = frame.coset;
    this.rank = frame.group.rank;
    this.characteristic = characteristic;
    this.coveringWeights = frame.coveringWeights;
    this.coveringGroup = rootdatum('csp', 2 * this.rank);
    let order = q.pow(this.rank * this.rank);
    for (let i = 1; i <= this.rank; i++) {
      order = order.mul(q.pow(2 * i).sub(1));
    }
    this.groupOrder = order;
    Object.freeze(this);
  }

  #lift(branch: MultiplierSquareClass): SymplecticClassCatalog {
    let catalog = this.#lifts.get(branch);
    if (catalog === undefined) {
      catalog = new SymplecticClassCatalog(this.coveringGroup, {
        characteristic: this.characteristic,
        multiplierSquareClass: branch,
      });
      this.#lifts.set(branch, catalog);
    }
    return catalog;
  }

  /** Reiterable regular profiles and rational scalar strata; no Green or ICC data is constructed. */
  get classTypes(): Iterable<ProjectiveSymplecticClassInfo, void, undefined> {
    return this.#entries();
  }

  *#entries(): Generator<ProjectiveSymplecticClassInfo, void, undefined> {
    const branches: MultiplierSquareClass[] = ['square'];
    const orders: (1 | 2)[] = [1];
    if (this.characteristic === 0) {
      branches.push('nonsquare');
      orders.push(2);
    }
    for (const primary of primaryProfiles(this.rank, 'regular')) {
      for (const branch of branches) {
        for (const scalarOrder of orders) {
          yield this.classInfo({
            primary: primary.map(({ degree, sign }) => ({ degree, sign })),
            multiplierSquareClass: branch,
            scalarOrder,
          });
        }
      }
    }
  }

  /**
   * Snapshot a regular signed primary profile and its rational lift/scalar label.
   * classMultiplicity exposes exact q mod 4 branches; classExists tests their positivity.
   * lift.parameter belongs to the covering GSp datum and remains separate from the adjoint class.
   * @throws RangeError for nonregular primaries, the wrong rank, an invalid multiplier or scalar branch.
   */
  classInfo(input: ProjectiveSymplecticClassProfile): ProjectiveSymplecticClassInfo {
    if (
      !Array.isArray(input.primary) ||
      input.primary.some(
        (block) =>
          block === null ||
          typeof block !== 'object' ||
          'partition' in block ||
          'multiplicity' in block,
      )
    ) {
      throw new RangeError('A regular projective profile has one copy of each trace primary');
    }
    const primary = normalizedPrimary(
      input.primary.map(({ degree, sign }) => ({ degree, sign, partition: [1] })),
    );
    if (primary.reduce((rank, p) => rank + p.degree, 0) !== this.rank) {
      throw new RangeError('The trace degrees must fill the adjoint symplectic rank');
    }
    const branch = input.multiplierSquareClass;
    if (
      (branch !== 'square' && branch !== 'nonsquare') ||
      (this.characteristic === 2 && branch !== 'square')
    ) {
      throw new RangeError('Choose a compatible multiplier square class');
    }
    const scalarOrder = input.scalarOrder;
    if (
      (scalarOrder !== 1 && scalarOrder !== 2) ||
      (this.characteristic === 2 && scalarOrder !== 1)
    ) {
      throw new RangeError('Choose a compatible rational scalar order 1 or 2');
    }
    const profile = Object.freeze({
      primary: Object.freeze(primary.map(({ degree, sign }) => Object.freeze({ degree, sign }))),
      multiplierSquareClass: branch,
      scalarOrder,
    });
    const supply = traceOrbitMultiplicity(primary, (degree, sign) =>
      traceOrbitCount(degree, sign, branch, this.characteristic),
    );
    const multiplicity = projectiveSymplecticMultiplicity(
      supply.multiplicity,
      supply.conditions,
      branch,
      scalarOrder,
      this.characteristic,
    );
    const cover = this.#lift(branch);
    let lift: SymplecticClassInfo | undefined;
    let connected = ONE;
    for (const p of primary) {
      connected = connected.mul(q.pow(p.degree).sub(p.sign));
    }
    let characteristicKind: 'characteristic-not' | 'characteristic-is' = 'characteristic-not';
    if (this.characteristic === 2) {
      characteristicKind = 'characteristic-is';
    }
    let representative: ReturnType<typeof projectiveSymplecticRepresentativeFactory> | undefined;
    const info: ProjectiveSymplecticClassInfo = Object.freeze({
      name: JSON.stringify(profile),
      profile,
      classMultiplicity: multiplicity,
      conditions: Object.freeze([
        Object.freeze({ kind: characteristicKind, prime: 2 as const }),
        Object.freeze({
          kind: 'multiplier-square-class' as const,
          squareClass: branch,
          multiplier: cover.multiplier,
          squareRoot: cover.squareRoot,
        }),
        ...supply.conditions,
        Object.freeze({ kind: 'rational-scalar-order' as const, order: scalarOrder }),
      ]),
      get lift(): SymplecticClassInfo {
        lift ??= cover.classInfo({ primary, selfDual: [] });
        return lift;
      },
      connectedOrderPolynomial: connected,
      centralizerOrder: connected.mul(scalarOrder),
      classSize: new RationalLaurentPolynomial(this.groupOrder.divExact(connected), scalarOrder),
      classExists(fieldSize: number | bigint): boolean {
        return multiplicity.evaluate(fieldSize).toBigInt() > 0n;
      },
      rationalRepresentative: (
        options: ProjectiveSymplecticSpecialization,
      ): ProjectiveSymplecticRepresentative => {
        representative ??= projectiveSymplecticRepresentativeFactory(this.#frame, this.coset, info);
        return representative(options);
      },
    });
    return info;
  }

  /** Exact total for this regular catalog, retaining congruence branches without selecting q. */
  get classCountFormula(): ProjectiveSymplecticCount {
    this.#count ??= sumProjectiveSymplecticCounts(this.#multiplicities(), this.characteristic);
    return this.#count;
  }

  *#multiplicities(): Generator<ProjectiveSymplecticCount, void, undefined> {
    for (const info of this.classTypes) {
      yield info.classMultiplicity;
    }
  }

  /** Stream nonempty families at a compatible prime power; marks remain formal. @throws RangeError for another field branch. */
  specialize(
    fieldSize: number | bigint,
  ): Iterable<NumericProjectiveSymplecticClassInfo, void, undefined> {
    return this.#numeric(projectiveSymplecticField(fieldSize, this.characteristic));
  }

  *#numeric(size: bigint): Generator<NumericProjectiveSymplecticClassInfo, void, undefined> {
    for (const [info, count] of realizableProfiles(this.classTypes, size)) {
      yield Object.freeze({
        name: info.name,
        profile: info.profile,
        conditions: info.conditions,
        connectedOrderPolynomial: info.connectedOrderPolynomial,
        centralizerOrder: info.centralizerOrder,
        classSize: info.classSize,
        fieldSize: size,
        classMultiplicity: count,
        rationalRepresentative: info.rationalRepresentative,
        classExists: info.classExists,
        get lift(): SymplecticClassInfo {
          return info.lift;
        },
      });
    }
  }

  /** Count all regular rational classes, including both odd-characteristic multiplier branches. @throws RangeError for an incompatible field. */
  classCount(fieldSize: number | bigint): bigint {
    return totalMultiplicity(this.specialize(fieldSize));
  }
}

/**
 * Construct the q-free regular catalog for split PGSp_(2n), the full rational
 * adjoint group. Profiles retain multiplier square class, signed trace cycles
 * and a simultaneous scalar stabilizer; connected and full centralizer orders
 * are separate. Use info.lift for existing GSp parameters and info.rationalRepresentative
 * for a marked class in the original adjoint lattice.
 * @throws RangeError for an incompatible root datum or characteristic branch.
 * @example projectiveSymplecticClassTypes(rootdatum('psp',2)).classCount(3); // 3n
 */
export function projectiveSymplecticClassTypes(
  input: RootDatum | RootDatumCoset,
  options: ProjectiveSymplecticCatalogOptions = {},
): ProjectiveSymplecticClassCatalog {
  return new ProjectiveSymplecticClassCatalog(input, options);
}
