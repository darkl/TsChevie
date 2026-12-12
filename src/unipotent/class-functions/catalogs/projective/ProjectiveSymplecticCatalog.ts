import { q, ONE } from '../../../../algebra/LaurentPolynomial.js';
import { RationalLaurentPolynomial } from '../../../../algebra/RationalLaurentPolynomial.js';
import type { RootDatum } from '../../../../rootdata/RootDatum.js';
import type { RootDatumCoset } from '../../../../rootdata/RootDatumCoset.js';
import type { MultiplierSquareClass, SymplecticClassInfo } from '../SymplecticClassTypes.js';
import { primaryProfiles, normalizedPrimary } from '../PrimaryProfiles.js';
import { traceOrbitMultiplicity } from '../TraceOrbits.js';
import { traceOrbitCount } from '../TraceOrbitCounts.js';
import { realizableProfiles, totalMultiplicity } from '../PrimaryCounting.js';
import {
  projectiveSymplecticTorusFormula,
  type ProjectiveSymplecticExpression,
  type ProjectiveSymplecticParameter,
} from './ProjectiveSymplecticExpressions.js';
import { ProjectiveSymplecticDomain } from './ProjectiveSymplecticDomain.js';
import { ProjectiveSymplecticJordanCatalog } from './ProjectiveSymplecticJordanCatalog.js';
import type { ProjectiveSymplecticJordanCatalogOptions } from './ProjectiveSymplecticJordanTypes.js';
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
export class ProjectiveSymplecticClassCatalog extends ProjectiveSymplecticDomain {
  #count?: ProjectiveSymplecticCount;

  /**
   * Certify the caller's adjoint paired C lattice and identity Frobenius.
   * rootdatum('psp',2*n) supplies this datum; at rank one it is PGL2.
   * @throws RangeError for another isogeny, nonidentity Frobenius or characteristic other than 0/2.
   */
  constructor(input: RootDatum | RootDatumCoset, options: ProjectiveSymplecticCatalogOptions = {}) {
    super(input, options);
    Object.freeze(this);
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
    const characteristic = this.characteristic;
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
    const cover = this.liftCatalog(branch);
    let lift: SymplecticClassInfo | undefined;
    let parameter: ProjectiveSymplecticParameter | undefined;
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
      get parameter(): ProjectiveSymplecticParameter {
        if (parameter !== undefined) {
          return parameter;
        }
        lift ??= cover.classInfo({ primary, selfDual: [] });
        const multiplier = lift.parameter.multiplier;
        if (multiplier === undefined) {
          throw new Error('A GSp class retains its multiplier');
        }
        parameter = Object.freeze({
          kind: 'projective-symplectic',
          cycles: Object.freeze(
            lift.parameter.cycles.map(({ length, sign, element }) =>
              Object.freeze({ length, sign, element }),
            ),
          ),
          multiplier,
          multiplierSquareClass: branch,
          scalarOrder,
          characteristic,
        });
        return parameter;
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
        representative ??= projectiveSymplecticRepresentativeFactory(this.frame, this.coset, info);
        return representative(options);
      },
    });
    return info;
  }

  /**
   * Construct the regular PGSp torus formula in the original adjoint X basis.
   * GSp matches project to distinct formal points; equal projected contributions
   * are added once. Class existence and rational scalar strata remain separate.
   * @throws RangeError for an invalid family, torus word or exceeded lifted point budget.
   * @example
   * const catalog = projectiveSymplecticClassTypes(rootdatum('psp',2));
   * catalog.expression([],{primary:[{degree:1,sign:1}],multiplierSquareClass:'nonsquare',scalarOrder:2}).terms.length; // 2
   */
  expression(
    word: readonly number[],
    profile: ProjectiveSymplecticClassProfile,
    maximumTerms: number = 100_000,
  ): ProjectiveSymplecticExpression {
    return projectiveSymplecticTorusFormula(
      this.coset,
      word,
      this.classInfo(profile),
      maximumTerms,
    );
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
        get parameter(): ProjectiveSymplecticParameter {
          return info.parameter;
        },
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
 * Construct the q-free catalog for split PGSp_(2n), the full rational adjoint
 * group. The regular default retains signed trace cycles and marked rational
 * representatives. Select scope: 'all' for arbitrary Jordan partitions and
 * self-dual Sp labels, modulo one common scalar and similitude action.
 * info.lift always names the covering GSp metadata explicitly; mixed families
 * expose exact counts, rational-label orbits and full centralizer orders.
 * @throws RangeError for an incompatible root datum or characteristic branch.
 * @example projectiveSymplecticClassTypes(rootdatum('psp',2),{scope:'all'}).classCount(3); // 5n
 */
export function projectiveSymplecticClassTypes(
  input: RootDatum | RootDatumCoset,
  options: ProjectiveSymplecticJordanCatalogOptions,
): ProjectiveSymplecticJordanCatalog;
/** Construct the regular catalog with its original profile and representative types. */
export function projectiveSymplecticClassTypes(
  input: RootDatum | RootDatumCoset,
  options?: ProjectiveSymplecticCatalogOptions & { readonly scope?: 'regular' },
): ProjectiveSymplecticClassCatalog;
/** Select regular or all Jordan families; omitting scope preserves the regular default. */
export function projectiveSymplecticClassTypes(
  input: RootDatum | RootDatumCoset,
  options: ProjectiveSymplecticCatalogOptions & { readonly scope?: 'regular' | 'all' },
): ProjectiveSymplecticClassCatalog | ProjectiveSymplecticJordanCatalog;
/** Construct the requested adjoint symplectic class scope. */
export function projectiveSymplecticClassTypes(
  input: RootDatum | RootDatumCoset,
  options: ProjectiveSymplecticCatalogOptions & { readonly scope?: 'regular' | 'all' } = {},
): ProjectiveSymplecticClassCatalog | ProjectiveSymplecticJordanCatalog {
  if (options.scope === 'all') {
    return new ProjectiveSymplecticJordanCatalog(input, options);
  }
  if (options.scope !== undefined && options.scope !== 'regular') {
    throw new RangeError('Choose regular or all projective symplectic classes');
  }
  return new ProjectiveSymplecticClassCatalog(input, options);
}
