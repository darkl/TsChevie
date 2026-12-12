import type { RootDatum } from '../../../../rootdata/RootDatum.js';
import type { RootDatumCoset } from '../../../../rootdata/RootDatumCoset.js';
import { ProjectiveUnitaryBase } from './ProjectiveUnitaryBase.js';
import type {
  ProjectiveUnitaryClassProfile,
  ProjectiveUnitaryJordanInfo,
} from './ProjectiveUnitaryTypes.js';

/** All rational PGU_n Jordan families, retaining the subgroup preserving the full decorated lift. */
export class ProjectiveUnitaryJordanCatalog extends ProjectiveUnitaryBase<
  boolean,
  ProjectiveUnitaryJordanInfo
> {
  readonly scope = 'all' as const;

  /**
   * Retain the adjoint unitary lattice and enable arbitrary positive Jordan partitions.
   * @throws RangeError for another lattice, family or Frobenius action.
   */
  constructor(input: RootDatum | RootDatumCoset) {
    super(input, 'all');
    Object.freeze(this);
  }

  /**
   * Select inverse-Frobenius primaries with their Jordan-preserving norm-one scalar order.
   * Scalars may permute eigenspaces only when the attached partitions agree.
   * @throws RangeError for invalid partitions, dimension or a scalar order not dividing n.
   */
  classInfo(input: ProjectiveUnitaryClassProfile): ProjectiveUnitaryJordanInfo {
    return this.record(this.normalize(input));
  }

  protected record(profile: ProjectiveUnitaryClassProfile): ProjectiveUnitaryJordanInfo {
    return this.jordanFamily(profile);
  }
}
