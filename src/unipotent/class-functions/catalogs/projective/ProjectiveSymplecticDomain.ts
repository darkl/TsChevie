import { q, type LaurentPolynomial } from '../../../../algebra/LaurentPolynomial.js';
import type { Matrix } from '../../../../algebra/Matrix.js';
import { rootdatum } from '../../../../rootdata/RootDatumConstructors.js';
import type { RootDatum } from '../../../../rootdata/RootDatum.js';
import type { RootDatumCoset } from '../../../../rootdata/RootDatumCoset.js';
import { SymplecticClassCatalog } from '../SymplecticClassCatalog.js';
import type { MultiplierSquareClass } from '../SymplecticClassTypes.js';
import { projectiveSymplecticFrame } from './ProjectiveSymplecticFrame.js';
import type { ProjectiveSymplecticCatalogOptions } from './ProjectiveSymplecticTypes.js';

/** Shared adjoint lattice, field branch and lazy fixed-multiplier covering catalogs. */
export abstract class ProjectiveSymplecticDomain {
  readonly group: RootDatum;
  readonly coset: RootDatumCoset;
  readonly rank: number;
  readonly characteristic: 0 | 2;
  /** Original X characters in ordered natural covering weights and the shared multiplier. */
  readonly coveringWeights: Matrix;
  /** Standard GSp datum used for the explicitly named lift metadata. */
  readonly coveringGroup: RootDatum;
  /** Full rational adjoint group order, equal to the Sp order. */
  readonly groupOrder: LaurentPolynomial;
  protected readonly frame: ReturnType<typeof projectiveSymplecticFrame>;
  readonly #lifts = new Map<MultiplierSquareClass, SymplecticClassCatalog>();

  /** Certify an adjoint C lattice and identity Frobenius, without constructing class functions. */
  protected constructor(
    input: RootDatum | RootDatumCoset,
    options: ProjectiveSymplecticCatalogOptions,
  ) {
    const frame = projectiveSymplecticFrame(input);
    const characteristic = options.characteristic ?? 0;
    if (characteristic !== 0 && characteristic !== 2) {
      throw new RangeError('Choose characteristic 0 (odd) or 2');
    }
    this.frame = frame;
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
  }

  /** Reuse one covering catalog per multiplier square class. */
  protected liftCatalog(branch: MultiplierSquareClass): SymplecticClassCatalog {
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
}
