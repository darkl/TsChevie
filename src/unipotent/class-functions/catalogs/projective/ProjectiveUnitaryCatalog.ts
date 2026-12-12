import type { RootDatum } from '../../../../rootdata/RootDatum.js';
import type { RootDatumCoset } from '../../../../rootdata/RootDatumCoset.js';
import { ProjectiveUnitaryBase } from './ProjectiveUnitaryBase.js';
import { ProjectiveUnitaryJordanCatalog } from './ProjectiveUnitaryJordanCatalog.js';
import type {
  ProjectiveUnitaryClassProfile,
  ProjectiveUnitaryClassInfo,
} from './ProjectiveUnitaryTypes.js';

/**
 * Lazy regular semisimple classes of PGU_n(q), the full fixed-point group
 * of the adjoint unitary datum. The native constructor is rootdatum('psu',n).
 * Spectra are quotiented by one common norm-one scalar, preserving rational labels.
 */
export class ProjectiveUnitaryClassCatalog extends ProjectiveUnitaryBase<
  true,
  ProjectiveUnitaryClassInfo
> {
  readonly scope = 'regular' as const;

  /**
   * Certify the adjoint lattice and negative reversal modulo common scalars.
   * PGU1 is trivial; native psu(2) retains its unitary marking conventions.
   * @throws RangeError for another lattice, family or Frobenius action.
   */
  constructor(input: RootDatum | RootDatumCoset) {
    super(input, 'regular');
    Object.freeze(this);
  }

  /**
   * Select distinct inverse-Frobenius orbits and their exact norm-one scalar stabilizer.
   * Regular semisimple profiles require partition [1] on every primary.
   * @throws RangeError for invalid periods, nonregular partitions, wrong dimension or scalar order.
   */
  classInfo(input: ProjectiveUnitaryClassProfile): ProjectiveUnitaryClassInfo {
    return this.record(this.normalize(input));
  }

  protected record(profile: ProjectiveUnitaryClassProfile): ProjectiveUnitaryClassInfo {
    return this.regularFamily(profile);
  }
}

/**
 * Build the q-free regular class catalog in the original adjoint unitary lattice.
 * The native psu datum has full fixed-point group PGU, preserving its diagonal quotient.
 * @throws RangeError for an incompatible root datum, Frobenius or scope.
 * @example projectiveUnitaryClassTypes(rootdatum('psu',3)).classCount(2); // 3n
 */
export function projectiveUnitaryClassTypes(
  input: RootDatum | RootDatumCoset,
  options?: { readonly scope: 'regular' },
): ProjectiveUnitaryClassCatalog;
/**
 * Include all Jordan partitions and their decoration-preserving norm-one scalar strata.
 * @throws RangeError for an incompatible root datum, Frobenius or scope.
 * @example projectiveUnitaryClassTypes(rootdatum('psu',3),{scope:'all'}).classCount(2); // 10n
 */
export function projectiveUnitaryClassTypes(
  input: RootDatum | RootDatumCoset,
  options: { readonly scope: 'all' },
): ProjectiveUnitaryJordanCatalog;
export function projectiveUnitaryClassTypes(
  input: RootDatum | RootDatumCoset,
  options?: { readonly scope: 'regular' | 'all' },
): ProjectiveUnitaryClassCatalog | ProjectiveUnitaryJordanCatalog {
  if (options?.scope === 'all') {
    return new ProjectiveUnitaryJordanCatalog(input);
  }
  if (options !== undefined && options.scope !== 'regular') {
    throw new RangeError('Expected regular or all PGU class scope');
  }
  return new ProjectiveUnitaryClassCatalog(input);
}
