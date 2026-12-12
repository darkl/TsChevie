import type { RootDatum } from '../../../../rootdata/RootDatum.js';
import type { RootDatumCoset } from '../../../../rootdata/RootDatumCoset.js';
import { ProjectiveCatalogBase } from './ProjectiveCatalogBase.js';
import { ProjectiveLinearJordanCatalog } from './ProjectiveLinearJordanCatalog.js';
import type {
  ProjectiveLinearClassInfo,
  ProjectiveLinearClassProfile,
} from './ProjectiveLinearTypes.js';

/**
 * Lazy regular semisimple classes of split PGL_n, retaining geometric and rational scalar symmetries.
 * The common F_q-scalar quotient is taken once over all primary factors.
 */
export class ProjectiveLinearClassCatalog extends ProjectiveCatalogBase<
  true,
  ProjectiveLinearClassInfo
> {
  readonly scope = 'regular' as const;
  /**
   * Certify the split adjoint type-A lattice in the original frame.
   * @throws RangeError for another isogeny, family, central torus or nonidentity Frobenius.
   */
  constructor(input: RootDatum | RootDatumCoset) {
    super(input, 'regular');
    Object.freeze(this);
  }
  /**
   * Select a regular primary profile and its exact base-field scalar stabilizer order.
   * @throws RangeError for nonregular partitions, wrong dimension or a scalar order not dividing n.
   */
  classInfo(input: ProjectiveLinearClassProfile): ProjectiveLinearClassInfo {
    return this.record(this.normalize(input));
  }
  protected record(profile: ProjectiveLinearClassProfile): ProjectiveLinearClassInfo {
    return this.regularFamily(profile);
  }
}

/**
 * Build the q-free regular semisimple catalog in the original split PGL_n lattice.
 * @throws RangeError for an incompatible lattice, Frobenius or scope.
 * @example projectiveLinearClassTypes(rootdatum('pgl', 3)).classCount(4); // 15n
 */
export function projectiveLinearClassTypes(
  input: RootDatum | RootDatumCoset,
  options?: { readonly scope: 'regular' },
): ProjectiveLinearClassCatalog;
/**
 * Include arbitrary Jordan partitions, counting scalar orbits with their decoration-preserving stabilizers.
 * @throws RangeError for an incompatible lattice, Frobenius or scope.
 * @example projectiveLinearClassTypes(rootdatum('pgl', 2),{scope:'all'}).classCount(3); // 5n
 */
export function projectiveLinearClassTypes(
  input: RootDatum | RootDatumCoset,
  options: { readonly scope: 'all' },
): ProjectiveLinearJordanCatalog;
export function projectiveLinearClassTypes(
  input: RootDatum | RootDatumCoset,
  options?: { readonly scope: 'regular' | 'all' },
): ProjectiveLinearClassCatalog | ProjectiveLinearJordanCatalog {
  if (options?.scope === 'all') {
    return new ProjectiveLinearJordanCatalog(input);
  }
  if (options !== undefined && options.scope !== 'regular') {
    throw new RangeError('Expected regular or all PGL class scope');
  }
  return new ProjectiveLinearClassCatalog(input);
}
