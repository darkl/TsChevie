import type { RootDatum } from '../../../../rootdata/RootDatum.js';
import type { RootDatumCoset } from '../../../../rootdata/RootDatumCoset.js';
import { ProjectiveCatalogBase } from './ProjectiveCatalogBase.js';
import type {
  ProjectiveLinearJordanInfo,
  ProjectiveLinearClassProfile,
} from './ProjectiveLinearTypes.js';

/** All rational split PGL_n Jordan families, using the stabilizer of the full decorated lift. */
export class ProjectiveLinearJordanCatalog extends ProjectiveCatalogBase<
  boolean,
  ProjectiveLinearJordanInfo
> {
  readonly scope = 'all' as const;
  /**
   * Retain the projective frame and enable all positive Jordan partitions.
   * @throws RangeError for another isogeny, family, central torus or nonidentity Frobenius.
   */
  constructor(input: RootDatum | RootDatumCoset) {
    super(input, 'all');
    Object.freeze(this);
  }
  /**
   * Select a GL primary profile and its full Jordan-preserving rational scalar order.
   * A semisimple symmetry can move unequal unipotent partitions and leave this stabilizer.
   * @throws RangeError for invalid partitions, dimension or a scalar order not dividing n.
   */
  classInfo(input: ProjectiveLinearClassProfile): ProjectiveLinearJordanInfo {
    return this.record(this.normalize(input));
  }
  protected record(profile: ProjectiveLinearClassProfile): ProjectiveLinearJordanInfo {
    return this.jordanFamily(profile);
  }
}
