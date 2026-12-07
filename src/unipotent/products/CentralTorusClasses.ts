import { identity, multiply } from '../../algebra/Matrix.js';
import { RootDatum } from '../../rootdata/RootDatum.js';
import { RootDatumCoset } from '../../rootdata/RootDatumCoset.js';
import type { FiniteField } from '../FiniteField.js';
import type {
  RootedTypeAClassParameters,
  UnipotentClass,
  UnipotentClassMetadata,
  UnipotentFamily,
} from '../UnipotentFamily.js';
import { familyClassMetadata } from '../green/ClassProviders.js';
import { unipotentClasses, type UnipotentClasses } from '../green/UnipotentClasses.js';

/**
 * Class metadata through the connected central-torus quotient. Saturated root
 * characters are an integral basis for X(G/Z(G)^0), giving the adjoint datum.
 * Unipotent elements lift uniquely and Lang's theorem makes G^F -> (G/Z^0)^F
 * surjective. Consequently rational unipotent classes and component indices
 * agree. The public UnipotentClasses record keeps the original group and F.
 */
export class CentralTorusClassFamily implements UnipotentFamily {
  readonly geometricClasses: readonly UnipotentClass[];
  private readonly model: UnipotentClasses;

  /** Construct a class model after the original integral product certificate failed. */
  constructor(group: RootDatum, characteristic: number, coset?: RootDatumCoset) {
    if (group.rank <= group.semisimpleRank || group.rootLattice.quotient.torsion.length !== 0) {
      throw new RangeError(
        'The class quotient requires a connected central torus and saturated root characters',
      );
    }
    const quotient = new RootDatum(identity(group.semisimpleRank), group.cartan);
    let input: RootDatum | RootDatumCoset = quotient;
    if (coset !== undefined) {
      const positions = new Map(group.simpleroots.map((root, i) => [root.join(','), i]));
      const rootAction = multiply(group.simpleroots, coset.F).map((root) => {
        const index = positions.get(root.join(','));
        if (index === undefined) {
          throw new Error('A normalized central quotient must preserve its simple-root base');
        }
        return index;
      });
      input = new RootDatumCoset(
        quotient,
        rootAction.map((image) => rootAction.map((_, j) => Number(j === image))),
      );
    }
    this.model = unipotentClasses(input, characteristic);
    this.geometricClasses = this.model.classes;
  }

  /** Root indices in the quotient basis equal the original simple-root indices. */
  get typeAClassParameters(): RootedTypeAClassParameters | undefined {
    return this.model.typeAClassParameters;
  }

  /** Reuse the quotient's pure Springer, closure and rational-index correspondences. */
  get classMetadata(): UnipotentClassMetadata {
    const metadata = familyClassMetadata(this.model);
    if (metadata === undefined) {
      throw new RangeError('Class metadata is unavailable for the connected central quotient');
    }
    return metadata;
  }

  /** Field descent uses the induced full root action; the caller retains the central action. */
  classMetadataAt(field: FiniteField): UnipotentClassMetadata {
    const metadata = familyClassMetadata(this.model, field);
    if (metadata === undefined) {
      throw new RangeError(
        'Field-aware classes are unavailable for the connected central quotient',
      );
    }
    return metadata;
  }

  /** Count rational classes with the original geometric indexing. */
  rationalClassCounts(field: FiniteField): readonly number[] {
    return this.model.rationalClassCounts(field.q);
  }

  /** Class-only normalization leaves unverified table capabilities explicit. */
  valueProvider(): never {
    throw new RangeError('Value tables for this coupled central-torus datum are not certified');
  }
}
