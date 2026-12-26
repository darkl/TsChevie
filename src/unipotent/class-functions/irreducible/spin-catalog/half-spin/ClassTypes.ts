import type { Rational } from '../../../../../algebra/Rational.js';
import type { RationalLaurentPolynomial } from '../../../../../algebra/RationalLaurentPolynomial.js';
import {
  halfSpinObstruction,
  type HalfSpinDeterminant,
  type HalfSpinObstruction,
} from '../../assembly/HalfSpinLevi.js';
import type { HalfSpinPoint } from '../../half-spin/HalfSpinTypes.js';
import type { HalfSpinKernel } from '../../spin-central/SpinCentre.js';
import type { SpinClassMarks } from '../../spin-central/SpinClassFibre.js';
import type { SpinDomain } from '../CatalogDomain.js';
import type { SpinCatalogClass, SpinClassFamily } from '../classes/SpinClassCatalog.js';
import type { SpinClassCoordinate, SpinDualCoordinate, SpinOrbitCapacity } from '../DualOrbits.js';

interface Family extends SpinDomain, HalfSpinKernel {
  /** Actual class count on this family, including the small-field exclusions. */
  readonly multiplicity: RationalLaurentPolynomial;
  /** Each available(q) must be at least the requested number of primitive starts. */
  readonly capacities: readonly SpinOrbitCapacity[];
  /** Order in the full group of rational points. */
  readonly centralizerOrder: RationalLaurentPolynomial;
  /** Index of this centralizer in the full group. */
  readonly classSize: RationalLaurentPolynomial;
}

/** Full-group class represented by one marked class in the finite Spin image. */
export interface HalfSpinImageFamily extends Family {
  readonly volume: 0;
  /** Stable, paired over the same vector class by its spinor sign,
   * or paired over different primitive forms modulo central translation. */
  readonly diagonal: 'stable' | 'spinor' | 'primitive';
  /** Representative before diagonal fusion, with its entire central orbit. */
  readonly image: SpinClassFamily;
  /** Canonical starts in the representative's positive Frobenius frame. */
  readonly coordinates: readonly SpinClassCoordinate[];
  /** Resolve the image representative with the full-group centralizer and size. */
  specialize(
    fieldSize: number | bigint,
    residues?: readonly (number | bigint)[],
  ): HalfSpinImageClass;
}

/** A twisted vector projection F(g)=−g in the nonlifting coset.
 * The fixed spaces are exchanged over the base field. */
export interface HalfSpinNonliftingFamily extends Family {
  readonly volume: 1;
  /** The +1 space over q². Its Frobenius conjugate carries the −1 space. */
  readonly fixed: HalfSpinPoint['fixed'];
  /** Partition at phase 1/4, empty when absent. */
  readonly orderFourPartition: readonly number[];
  /** Free returns under α ↦ −α^q. At odd degree the cyclic start has
   * the opposite half-step convention to a positive Frobenius return. */
  readonly coordinates: readonly SpinDualCoordinate[];
  /** The frame is odd when offset + Σ weights[j] k[j] is odd. */
  readonly orientation: { readonly offset: number; readonly weights: readonly number[] };
  /** Distinct projections g and −g, or their match fixing or pairing the mark classes. */
  readonly negation: 'distinct' | 'fixed' | 'paired';
  /** Changes of signs over g preserving the full rational class, including negation. */
  readonly stabilizer: readonly SpinClassMarks[];
  /** Representative relative to the chosen proper frame and its semisimple lift. */
  readonly marks: SpinClassMarks;
  /** Resolve a canonical tuple, including its SO end and marked Spin logarithm. */
  specialize(
    fieldSize: number | bigint,
    residues?: readonly (number | bigint)[],
  ): HalfSpinNonliftingClass;
}

/** One symbolic family of full rational half-spin classes, distinguished by the lifting bit. */
export type HalfSpinClassFamily = HalfSpinImageFamily | HalfSpinNonliftingFamily;

interface ClassData {
  readonly fieldSize: bigint;
  /** Canonical cyclic starts k in coordinate order. */
  readonly residues: readonly bigint[];
  readonly centralizerOrder: bigint;
  readonly classSize: bigint;
  /** Compute the independent kernel bit on a selected Levi position.
   * Supply the determinants before removing the geometric scalar. */
  obstruction(free: readonly HalfSpinDeterminant[]): HalfSpinObstruction;
}

/** Full-group class on the lifting coset, in the frame used by spinPacket. */
export interface HalfSpinImageClass extends ClassData {
  readonly volume: 0;
  readonly family: HalfSpinImageFamily;
  /** Image representative retaining the marked eigenvalue assignment. */
  readonly image: SpinCatalogClass;
  readonly point: SpinCatalogClass['point'];
}

/** Full-group class with negative Frobenius on the vector lift. */
export interface HalfSpinNonliftingClass extends ClassData {
  readonly volume: 1;
  readonly family: HalfSpinNonliftingFamily;
  /** Proper frame relative to the ordered sign spaces and free phases. */
  readonly orientation: 'even' | 'odd';
  /** Semisimple logarithm in turns after the end change and covering translation. */
  readonly logarithm: readonly Rational[];
  /** Class marks for the nonlifting evaluator. Row-specific flag transports are separate. */
  readonly point: HalfSpinPoint;
}

/** A marked rational class of the algebraic quotient, including the nonlifting coset. */
export type HalfSpinCatalogClass = HalfSpinImageClass | HalfSpinNonliftingClass;

/** Evaluate indices and retain the lifting bit for any selected Levi position. */
export function classData(
  family: HalfSpinClassFamily,
  fieldSize: bigint,
  residues: readonly bigint[],
): ClassData {
  return {
    fieldSize,
    residues,
    centralizerOrder: family.centralizerOrder.evaluate(fieldSize).toBigInt(),
    classSize: family.classSize.evaluate(fieldSize).toBigInt(),
    obstruction(free: readonly HalfSpinDeterminant[]): HalfSpinObstruction {
      return halfSpinObstruction(fieldSize, family.volume, free);
    },
  };
}
