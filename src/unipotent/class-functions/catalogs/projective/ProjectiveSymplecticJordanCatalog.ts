import { projectiveSymplecticMixedRepresentativeFactory } from './ProjectiveSymplecticMixedRepresentatives.js';
import {
  projectiveSymplecticJordanTorusFormula,
  type ProjectiveSymplecticJordanParameter,
  type ProjectiveSymplecticJordanExpression,
} from './ProjectiveSymplecticExpressions.js';
import type { LaurentPolynomial } from '../../../../algebra/LaurentPolynomial.js';
import type { RationalLaurentPolynomial } from '../../../../algebra/RationalLaurentPolynomial.js';
import type { RootDatum } from '../../../../rootdata/RootDatum.js';
import type { RootDatumCoset } from '../../../../rootdata/RootDatumCoset.js';
import type { MultiplierSquareClass, SymplecticClassInfo } from '../SymplecticClassTypes.js';
import { realizableProfiles, totalMultiplicity } from '../PrimaryCounting.js';
import { traceOrbitMultiplicity } from '../TraceOrbits.js';
import type {
  ProjectiveSymplecticCatalogOptions,
  ProjectiveSymplecticSpecialization,
  ProjectiveSymplecticCount,
} from './ProjectiveSymplecticTypes.js';
import { ProjectiveSymplecticDomain } from './ProjectiveSymplecticDomain.js';
import {
  projectiveSymplecticField,
  projectiveSymplecticMultiplicity,
  sumProjectiveSymplecticCounts,
} from './ProjectiveSymplecticCounts.js';
import {
  projectiveSymplecticJordanLift,
  projectiveSymplecticJordanCentralizer,
  projectiveSymplecticJordanSize,
} from './ProjectiveSymplecticJordanData.js';
import type {
  NumericProjectiveSymplecticJordanInfo,
  ProjectiveSymplecticJordanInfo,
  ProjectiveSymplecticJordanProfile,
  ProjectiveSymplecticJordanRepresentative,
} from './ProjectiveSymplecticJordanTypes.js';

/**
 * Lazy mixed Jordan families of the full split adjoint symplectic group.
 * One common scalar quotient acts on trace primaries and the rational labels
 * of the self-dual factors. The original projective lattice remains attached.
 */
export class ProjectiveSymplecticJordanCatalog extends ProjectiveSymplecticDomain {
  readonly scope = 'all' as const;
  #count?: ProjectiveSymplecticCount;

  /** Enable all Jordan partitions in the chosen characteristic. @throws RangeError for an incompatible adjoint lattice or Frobenius. */
  constructor(input: RootDatum | RootDatumCoset, options: ProjectiveSymplecticCatalogOptions = {}) {
    super(input, options);
    Object.freeze(this);
  }

  /** Reiterable profiles; counting constructs no Green or ICC factors. */
  get classTypes(): Iterable<ProjectiveSymplecticJordanInfo, void, undefined> {
    return this.#entries();
  }

  *#entries(): Generator<ProjectiveSymplecticJordanInfo, void, undefined> {
    const branches: MultiplierSquareClass[] = ['square'];
    const orders: (1 | 2)[] = [1];
    if (this.characteristic === 0) {
      branches.push('nonsquare');
      orders.push(2);
    }
    for (const branch of branches) {
      const cover = this.liftCatalog(branch);
      for (const entry of cover.classTypes) {
        for (const scalarOrder of orders) {
          const input = { ...entry.profile, multiplierSquareClass: branch, scalarOrder };
          const normalized = projectiveSymplecticJordanLift(cover, input);
          if (normalized.canonical) {
            yield this.#record(input, normalized);
          }
        }
      }
    }
  }

  /**
   * Normalize all partitions and rational labels before taking the common scalar
   * orbit. Scalar order refers to the full mixed decoration, not its spectrum.
   * @throws RangeError for invalid rooted labels, total rank, field or scalar branches.
   */
  classInfo(input: ProjectiveSymplecticJordanProfile): ProjectiveSymplecticJordanInfo {
    const branch = input.multiplierSquareClass;
    if (
      (branch !== 'square' && branch !== 'nonsquare') ||
      (this.characteristic === 2 && branch !== 'square')
    ) {
      throw new RangeError('Choose a compatible multiplier square class');
    }
    if (
      (input.scalarOrder !== 1 && input.scalarOrder !== 2) ||
      (this.characteristic === 2 && input.scalarOrder !== 1)
    ) {
      throw new RangeError('Choose a compatible rational scalar order 1 or 2');
    }
    return this.#record(input, projectiveSymplecticJordanLift(this.liftCatalog(branch), input));
  }

  #record(
    input: ProjectiveSymplecticJordanProfile,
    normalized: ReturnType<typeof projectiveSymplecticJordanLift>,
  ): ProjectiveSymplecticJordanInfo {
    const { lift, action } = normalized;
    const branch = input.multiplierSquareClass;
    const scalarOrder = input.scalarOrder;
    const profile = Object.freeze({ ...lift.profile, multiplierSquareClass: branch, scalarOrder });
    const cover = this.liftCatalog(branch);
    const supply = traceOrbitMultiplicity(lift.profile.primary, (degree, sign) =>
      cover.orbitCount(degree, sign),
    );
    const multiplicity = projectiveSymplecticMultiplicity(
      supply.multiplicity,
      supply.conditions,
      branch,
      scalarOrder,
      this.characteristic,
      { primary: lift.profile.primary, selfDualFixed: action.selfDualFixed },
    );
    const isSemisimple =
      lift.profile.primary.every((block) => block.partition.every((part) => part === 1)) &&
      lift.selfDualClasses.every((block) => block.partition.every((part) => part === 1));
    const groupOrder = this.groupOrder;
    let centralizer: LaurentPolynomial | undefined;
    let size: RationalLaurentPolynomial | undefined;
    let parameter: ProjectiveSymplecticJordanParameter | undefined;
    let representative:
      | ReturnType<typeof projectiveSymplecticMixedRepresentativeFactory>
      | undefined;
    const frame = this.frame;
    const coset = this.coset;
    const order = (): LaurentPolynomial => {
      centralizer ??= projectiveSymplecticJordanCentralizer(
        lift,
        this.characteristic,
        scalarOrder,
        action.similitudeOrbitSize,
      );
      return centralizer;
    };
    const info: ProjectiveSymplecticJordanInfo = Object.freeze({
      name: JSON.stringify(profile),
      isSemisimple,
      profile,
      classMultiplicity: multiplicity,
      conditions: Object.freeze([
        ...lift.conditions,
        Object.freeze({ kind: 'rational-scalar-order' as const, order: scalarOrder }),
      ]),
      lift,
      rationalScalarAction: action,
      get parameter(): ProjectiveSymplecticJordanParameter {
        parameter ??= Object.freeze({
          kind: 'projective-symplectic',
          stratum: 'semisimple-cycles',
          profile,
          characteristic: cover.characteristic,
          lift: lift.parameter,
        });
        return parameter;
      },
      get centralizerOrder(): LaurentPolynomial {
        return order();
      },
      get classSize(): RationalLaurentPolynomial {
        size ??= projectiveSymplecticJordanSize(groupOrder, order());
        return size;
      },
      classExists(fieldSize: number | bigint): boolean {
        return multiplicity.evaluate(fieldSize).toBigInt() > 0n;
      },
      rationalRepresentative(
        options: ProjectiveSymplecticSpecialization,
      ): ProjectiveSymplecticJordanRepresentative {
        representative ??= projectiveSymplecticMixedRepresentativeFactory(frame, coset, info);
        return representative(options);
      },
    });
    return info;
  }

  /**
   * Compute a mixed PGSp torus formula in the original adjoint lattice. The GSp
   * matcher supplies the GL/U and symplectic Green factors, including return
   * fields and joint rational-label orbits. Equal projected contributions add
   * once; class availability remains separate from an empty torus intersection.
   * @throws RangeError for invalid decorations, torus words or an exceeded match budget.
   */
  expression(
    word: readonly number[],
    profile: ProjectiveSymplecticJordanProfile,
    maximumTerms: number = 100_000,
  ): ProjectiveSymplecticJordanExpression {
    return projectiveSymplecticJordanTorusFormula(
      this.coset,
      word,
      this.classInfo(profile),
      maximumTerms,
    );
  }

  /** Total exact count, retaining field congruence branches and rational labels. */
  get classCountFormula(): ProjectiveSymplecticCount {
    this.#count ??= sumProjectiveSymplecticCounts(this.#multiplicities(), this.characteristic);
    return this.#count;
  }

  *#multiplicities(): Generator<ProjectiveSymplecticCount, void, undefined> {
    for (const info of this.classTypes) {
      yield info.classMultiplicity;
    }
  }

  /** Stream realizable families without evaluating lazy centralizer or parameter getters. @throws RangeError for an incompatible field. */
  specialize(
    fieldSize: number | bigint,
  ): Iterable<NumericProjectiveSymplecticJordanInfo, void, undefined> {
    return this.#numeric(projectiveSymplecticField(fieldSize, this.characteristic));
  }

  *#numeric(size: bigint): Generator<NumericProjectiveSymplecticJordanInfo, void, undefined> {
    for (const [info, count] of realizableProfiles(this.classTypes, size)) {
      yield Object.freeze({
        name: info.name,
        isSemisimple: info.isSemisimple,
        profile: info.profile,
        conditions: info.conditions,
        fieldSize: size,
        classMultiplicity: count,
        rationalScalarAction: info.rationalScalarAction,
        get parameter(): ProjectiveSymplecticJordanParameter {
          return info.parameter;
        },
        get lift(): SymplecticClassInfo {
          return info.lift;
        },
        get centralizerOrder(): LaurentPolynomial {
          return info.centralizerOrder;
        },
        get classSize(): RationalLaurentPolynomial {
          return info.classSize;
        },
        classExists: info.classExists,
        rationalRepresentative: info.rationalRepresentative,
      });
    }
  }

  /** Count all rational classes in both odd multiplier branches, or the unique even branch. @throws RangeError for an incompatible field. */
  classCount(fieldSize: number | bigint): bigint {
    return totalMultiplicity(this.specialize(fieldSize));
  }
}
