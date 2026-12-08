import { identity, multiply } from '../../algebra/Matrix.js';
import { RootDatum } from '../../rootdata/RootDatum.js';
import { RootDatumCoset } from '../../rootdata/RootDatumCoset.js';
import type { FiniteField } from '../FiniteField.js';
import type {
  RootedTypeAClassParameters,
  UnipotentClass,
  UnipotentClassMetadata,
  UnipotentFamily,
  UnipotentValueProvider,
} from '../UnipotentFamily.js';
import {
  familyClassMetadata,
  familyValueProvider,
  familyOrdinaryGreenRow,
  type ScalarPolynomial,
} from '../green/ClassProviders.js';
import { unipotentClasses, type UnipotentClasses } from '../green/UnipotentClasses.js';

/**
 * Class metadata through the connected central-torus quotient. Saturated root
 * characters are an integral basis for X(G/Z(G)^0), giving the adjoint datum.
 * Unipotent elements lift uniquely and Lang's theorem makes G^F -> (G/Z^0)^F
 * surjective. Consequently rational unipotent classes and component indices
 * agree. The public UnipotentClasses record keeps the original group and F.
 */
export class CentralTorusClassFamily implements UnipotentFamily<ScalarPolynomial> {
  readonly geometricClasses: readonly UnipotentClass[];
  private readonly model: UnipotentClasses;
  private readonly splitOnRoots: boolean;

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
    this.splitOnRoots =
      coset === undefined ||
      coset.phi.slice(0, group.semisimpleRank).every((image, i) => image === i);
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

  private requireSplitRootAction(): void {
    if (!this.splitOnRoots) {
      throw new RangeError(
        'Value tables for coupled central-torus data require split root Frobenius',
      );
    }
  }

  /** Root indices are unchanged by the adjoint quotient, including its ordinary torus classes. */
  ordinaryGreenRow(word: readonly number[], field: FiniteField): number {
    this.requireSplitRootAction();
    return familyOrdinaryGreenRow(this.model, word, field);
  }

  /**
   * Reuse split quotient Green and actual values, with their original factor labels.
   * Quotienting by a connected central torus preserves the unipotent varieties,
   * local systems and rational classes. Lang surjectivity cancels the same torus
   * factor in group and centralizer orders, so rational class sizes also agree.
   * The saturated root lattice makes this quotient adjoint; its existing product
   * provider supplies the factor ordering and shared Green computation lazily.
   * A central Frobenius action stays on the caller's datum and affects neither
   * these values nor class sizes when the normalized action fixes every root.
   * @throws RangeError for a nontrivial diagram action or unsupported quotient values.
   */
  valueProvider(field?: FiniteField): UnipotentValueProvider<ScalarPolynomial> {
    this.requireSplitRootAction();

    return familyValueProvider(this.model, field?.q);
  }
}
