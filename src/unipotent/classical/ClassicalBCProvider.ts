// Jean Michel & Goetz Pfeiffer (C) 1994-2012 (upstream weylbc notice).
// B/C data follow MIT Chevie.jl. Copyright (c) 2025 Jean Michel and contributors.
import { ordinaryOrthogonalAmbient } from '../type-d/OrthogonalClassActions.js';
import { classicalICCSeries } from './springer/ClassicalICC.js';
import type { ICCSeriesData } from '../green/ICCTypes.js';
import type { FiniteField } from '../FiniteField.js';
import { centralTorusQuotient } from '../green/CentralTorusQuotient.js';
import type { RootDatumCoset } from '../../rootdata/RootDatumCoset.js';
import { spinIsogeny } from './isogeny/OrthogonalIsogeny.js';
import { SpinUnipotentFamily } from './isogeny/SpinProvider.js';
import type { UnipotentClassMetadata, UnipotentFamily } from '../UnipotentFamily.js';
import { cartanmat } from '../../coxeter/CartanFamilies.js';
import { classicalMetadata } from './ClassicalMetadata.js';
import type { RootDatum } from '../../rootdata/RootDatum.js';
import { ClassicalUnipotentFamily } from './ClassicalFamily.js';
import { classicalBCFamilyData } from './ClassicalBCData.js';
import { classicalSpringerData } from './springer/ClassicalSpringer.js';
import { bipartitions } from './characters/ClassicalSymbols.js';
import { signedImageCycles, signedRootFrame, signedWordImage } from './characters/SignedWords.js';

/**
 * Rank-general split B/C metadata and values with characteristic-specific Springer inputs.
 * B and C share signed Weyl characters and odd-defect unipotent symbols; their Jordan
 * partitions and Springer correspondences differ. Relative Weyl groups are signed groups.
 */
export class ClassicalBCUnipotentFamily extends ClassicalUnipotentFamily {
  readonly #ordinaryFrame: readonly number[];
  readonly #adjoint: boolean;

  /**
   * Supply B/C-specific Springer data and signed-cycle row labels to the common provider.
   * The component's orientation distinguishes the two rank-two Cartan conventions.
   * cartanType selects C1 explicitly when adapting an accidental type-A1 datum.
   */
  constructor(group: RootDatum, characteristic: number, cartanType?: 'B' | 'C') {
    const rank = group.semisimpleRank,
      component = group.components[0];
    // Rank-two C is represented by the B component with reversed simple roots.
    let type: 'B' | 'C' = cartanType ?? 'B';

    if (
      cartanType === undefined &&
      (component.type === 'C' || (rank === 2 && component.indices[0] === 1))
    ) {
      type = 'C';
    }

    super(
      group,
      characteristic,
      'B/C',
      () =>
        classicalSpringerData(
          type,
          rank,
          group.rootLattice.quotient.torsion.length === 0,
          characteristic,
        ),
      (springer) => classicalBCFamilyData(type, rank, characteristic, springer),
      (data) =>
        classicalMetadata(
          group,
          characteristic,
          data,
          (ss) => (ss.relativeRank === 0 ? [] : cartanmat('C', ss.relativeRank)),
          (ss) => {
            if (characteristic !== 2 && type === 'C' && (rank - ss.relativeRank) % 2 !== 0) {
              return [{ order: 2, exponent: 1 }];
            } else {
              return [{ order: 1, exponent: 0 }];
            }
          },
        ),
      { allowDisconnectedClasses: type === 'C', allowDisconnectedValues: type === 'C' },
    );
    // Private slots retain the caller's frame on the frozen provider.
    this.#ordinaryFrame = signedRootFrame(group, type);
    this.#adjoint = group.rootLattice.quotient.torsion.length === 0;
  }

  /**
   * Index a validated ordinary torus word in the principal signed-cycle block.
   * The canonical family Cartan frame distinguishes the two rank-two reflection
   * classes. Principal rows retain the existing bipartition order in every rank;
   * this lookup leaves Weyl character matrices and Green factors unevaluated.
   * @throws RangeError for a characteristic mismatch.
   */
  ordinaryGreenRow(word: readonly number[], field: FiniteField): number {
    this.validateField(field);
    return this.symbolicOrdinaryGreenRow(word);
  }

  /**
   * Locate a torus word in the characteristic branch's fixed signed-cycle row basis.
   * This pure lookup chooses no finite field and constructs no Green matrix.
   */
  symbolicOrdinaryGreenRow(word: readonly number[]): number {
    const rank = this.#ordinaryFrame.length;
    if (this.classMetadata.springerSeries?.[0]?.relativeRank !== rank) {
      throw new Error('The first B/C Springer block must be the principal series');
    }
    const cycles = signedImageCycles(signedWordImage(this.#ordinaryFrame, word)).partitions;
    const key = JSON.stringify(cycles);
    const row = bipartitions(rank).findIndex((pair) => JSON.stringify(pair) === key);
    if (row < 0) {
      throw new Error('A signed Weyl word must determine a principal Green row');
    }
    return row;
  }

  /**
   * Certify a component fixing the simple roots of an odd orthogonal factor.
   * Its action on the derived group is inner over the algebraic closure.
   * On the adjoint quotient the conjugating element is unique, hence rational.
   * This includes a reversed B2 frame recognized as adjoint C2. A nontrivial
   * centre would require a separate certificate for the diagonal action.
   */
  rationalClassPermutation(
    rootPermutation: readonly number[],
    field: FiniteField,
    ambient: RootDatum,
  ): readonly number[] | undefined {
    if (
      !this.#adjoint ||
      field.characteristic === 2 ||
      !ordinaryOrthogonalAmbient(ambient) ||
      rootPermutation.some((image, i) => image !== i)
    ) {
      return undefined;
    }
    this.validateField(field);
    return Object.freeze(this.rationalClasses.map((_, i) => i));
  }

  /**
   * Return the immutable ordinary correspondence at a compatible prime-power field.
   * Geometric classes and component-character indices retain their formal ordering.
   * @throws RangeError for a characteristic mismatch.
   */
  classMetadataAt(field: FiniteField): UnipotentClassMetadata {
    return this.ordinaryClassMetadataAt(field);
  }

  /** Count rational columns on each geometric support in the same finite-field basis. */
  rationalClassCounts(field: FiniteField): readonly number[] {
    return this.ordinaryRationalClassCounts(field);
  }

  /**
   * Normalize one verified Springer series using the same cached factors as Green tables.
   * Relative A1 axes follow the public metadata order. ICC construction leaves
   * Green row transforms and the unipotent Fourier transform unevaluated.
   */
  iccSeries(index: number, field?: FiniteField): ICCSeriesData {
    const metadata = this.classMetadata.springerSeries;

    if (metadata === undefined) {
      throw new RangeError('ICC requires verified Springer-series metadata');
    }

    return classicalICCSeries(
      this.familyData(),
      metadata,
      index,
      (q) => this.validateField(q),
      field,
    );
  }
}

/**
 * Select the Spin or B/C data on G/T for the connected central torus T.
 * The saturated quotient retains the isogeny and input simple-root indices;
 * its induced Frobenius must be the identity. A finite-order action on T is
 * allowed, including an explicit identity coset. The public class/ICC records
 * retain the caller's full paired lattice and ambient Frobenius.
 * @throws RangeError for a coset of another datum or a nontrivial quotient action.
 */
export function classicalBCProvider(
  group: RootDatum,
  characteristic: number,
  coset?: RootDatumCoset,
): UnipotentFamily {
  const quotient = centralTorusQuotient(group, coset);

  if (quotient.coset !== undefined && quotient.coset.order !== 1) {
    throw new RangeError('B/C unipotent data requires the split diagram action');
  }

  if (characteristic !== 2) {
    const form = spinIsogeny(quotient.group);

    if (form !== undefined) {
      return new SpinUnipotentFamily(quotient.group, form);
    }
  }

  return new ClassicalBCUnipotentFamily(quotient.group, characteristic);
}
