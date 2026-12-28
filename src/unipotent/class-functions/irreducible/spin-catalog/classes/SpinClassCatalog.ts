import { Rational } from '../../../../../algebra/Rational.js';
import { RationalLaurentPolynomial } from '../../../../../algebra/RationalLaurentPolynomial.js';
import { valueQuotient } from '../../../../green/factorization/GreenPolynomials.js';
import { addClassCounts } from '../../../catalogs/projective/ProjectiveTraceCounts.js';
import { eigenvaluePhase } from '../../../symbolic/EigenvalueSpecialization.js';
import { orthogonalFactorOrder } from '../../../symbolic/orthogonal/OrthogonalBlockClasses.js';
import type { SignedSpinPrimary } from '../../signed/SignedSpinTypes.js';
import { spinKernels } from '../../spin-central/SpinCentre.js';
import {
  spinClassFusion,
  type SpinClassFusion,
  type SpinClassFusionBranch,
  type SpinFusionMarks,
  type SpinQuotientFusion,
} from '../../spin-central/SpinClassFusion.js';
import type { SpinFusionProjection } from '../../spin-central/SpinClassTransport.js';
import type { SpinFieldResidue } from '../../spin-packets/PacketShape.js';
import {
  checkField,
  imageData,
  quotientData,
  spinDomain,
  type SpinDomain,
  type SpinForm,
  type SpinImage,
} from '../CatalogDomain.js';
import { orbitCounts, type SpinClassCoordinate, type SpinOrbitCapacity } from '../DualOrbits.js';
import type { HalfSpinClassFamily, HalfSpinCatalogClass } from '../half-spin/ClassTypes.js';
import { fusedFamilies, imageClass } from '../half-spin/DiagonalClasses.js';
import { cyclicStarts, nonliftingClass } from '../half-spin/NegativeFrobenius.js';
import { checkFixedDimension, nonliftingFamilies } from '../half-spin/NonliftingClasses.js';
import { checkedTuple, orbitTuples, type OrbitTuple } from '../OrbitStarts.js';
import { classLabels, type ClassLabel } from './ClassLabels.js';
import { countHalfSpinCosets, type HalfSpinClassCounts } from './HalfSpinCounts.js';

/** One orbit of marked lifts in a finite central image, with a common
 * set of free eigenvalue coordinates. Each admissible tuple gives one class. */
export interface SpinClassFamily extends SpinDomain {
  /** Finite image in which the class size and centralizer are measured. */
  readonly target: SpinImage;
  /** Four-set coordinates in increasing return type and sign-pool order. */
  readonly coordinates: readonly SpinClassCoordinate[];
  /** True when the trace-zero primary i occurs at the fixed logarithm 1/4. */
  readonly orderFour: boolean;
  /** For each pool require available(q) ≥ required. */
  readonly capacities: readonly SpinOrbitCapacity[];
  /** Number of coordinate tuples, including the small-field exclusions. */
  readonly multiplicity: RationalLaurentPolynomial;
  readonly centralizerOrder: RationalLaurentPolynomial;
  readonly classSize: RationalLaurentPolynomial;
  /** The reference projection, its available central translates and the transport of marks. */
  readonly fusion: SpinClassFusion;
  /** The precise branch forced by the four-set decoration. */
  readonly branch: SpinClassFusionBranch;
  /** The selected central kernel, stabilizer and class orbits. */
  readonly quotient: SpinQuotientFusion;
  /** Indices in branch.spinClasses representing this image class. */
  readonly orbit: readonly number[];
  /** Marked representative in its own SO frame. On side 1 the lift is
   * relative to V₀ times the side 0 reference. */
  readonly projection: SpinFusionProjection;
  /** Side, transporter spinor sign and lift in the selected reference frame. */
  readonly marks: SpinFusionMarks;
  /** Resolve one canonical tuple and convert its covering mark to the
   * ordinary reduced half-determinant convention.
   * @throws RangeError for a wrong branch, quadratic sign or noncanonical tuple. */
  specialize(fieldSize: number | bigint, residues?: readonly (number | bigint)[]): SpinCatalogClass;
}

/** A finite class with an exact representative for the marked Spin evaluators.
 * Native column labels and character-specific Levi transports remain separate inputs. */
export interface SpinCatalogClass {
  readonly family: SpinClassFamily;
  readonly fieldSize: bigint;
  /** Canonical cyclic residues, one per family coordinate in order. */
  readonly residues: readonly bigint[];
  /** Eigenvalues in turns on the reference projection, including i when occupied. */
  readonly eigenvalues: Readonly<Record<string, Rational>>;
  readonly classSize: bigint;
  readonly centralizerOrder: bigint;
  /** Marked input for spinPacket, with the lift converted to the evaluator's frame. */
  readonly point: {
    readonly primary: readonly SignedSpinPrimary[];
    readonly orientation: SpinClassFusion['fibre']['orientation'];
    readonly spinor: SpinFusionMarks['spinor'];
    readonly lift: SpinFusionMarks['lift'];
  };
}

/** Global rational Spin classes and their finite central images at odd q. */
export interface SpinClassCatalog extends SpinDomain {
  /** Iterate symbolic class families. The default target is Spin. */
  families(target?: SpinImage): Generator<SpinClassFamily, void, undefined>;
  /** Enumerate the classes of this finite image at an odd prime power.
   * Each point uses the marked SO frame. Use halfSpinClasses for the full rational group.
   * @throws RangeError for a field outside this residue or an incompatible image. */
  classes(
    fieldSize: number | bigint,
    target?: SpinImage,
  ): Generator<SpinCatalogClass, void, undefined>;
  /** Group order on this field branch, with the central kernel divided out. */
  order(target?: SpinImage): RationalLaurentPolynomial;
  /** Exact class-number polynomial on this branch. */
  classNumber(target?: SpinImage): RationalLaurentPolynomial;
  /** Full rational half-spin class families for the lattice index η.
   * Set volume to 0 for the diagonally fused image, 1 for the nonlifting coset,
   * or omit it to visit both. The order of the full group is order().
   * For volume one, fixedDimension selects one sign-space dimension over F_{q²}.
   * @example
   * const catalog = spinClassCatalog(8, 3);
   * const [f] = catalog.halfSpinFamilies(0, 1);
   * f.multiplicity.evaluate(3); // number of tuples on this family
   * @throws RangeError outside split dimension divisible by four and at least eight. */
  halfSpinFamilies(
    quotient: 0 | 1,
    volume?: 0 | 1,
    fixedDimension?: number,
  ): Generator<HalfSpinClassFamily, void, undefined>;
  /** Enumerate individual full rational classes in the selected coset or both.
   * The point uses the image or negative Frobenius frame according to volume.
   * Use obstruction on that class for a selected Levi position.
   * @example
   * [...spinClassCatalog(8, 3).halfSpinClasses(3, 0)].length; // 250
   * @throws RangeError for an incompatible quotient, coset or odd field. */
  halfSpinClasses(
    fieldSize: number | bigint,
    quotient: 0 | 1,
    volume?: 0 | 1,
    fixedDimension?: number,
  ): Generator<HalfSpinCatalogClass, void, undefined>;
  /** Count classes on each rational half-spin coset. The `image` field counts
   * before fusion. The `fusedImage` and `nonlifting` fields count full-group classes.
   * @param quotient Weight-lattice index η, independent of the coset bit.
   * @throws RangeError outside split dimension divisible by four and at least eight. */
  halfSpinCounts(quotient: 0 | 1): HalfSpinClassCounts;
}

function selectBranch(
  fusion: SpinClassFusion,
  reversals: number | undefined,
): SpinClassFusionBranch {
  if (!fusion.opposite) {
    return fusion.branches[0];
  }
  const branch = fusion.branches.find((b) => {
    if (reversals === undefined) {
      return b.kind === 'distinct';
    }
    return b.reversalResidues.includes(reversals);
  });
  if (!branch) {
    throw new Error('The four-set matching must agree with the Spin fusion guards');
  }
  return branch;
}

function resolve(
  family: SpinClassFamily,
  { fieldSize, residues, phases: starts }: OrbitTuple,
): SpinCatalogClass {
  const { marks, projection, coordinates, fusion } = family;
  const phases = new Map<string, Rational>();
  for (const [i, c] of coordinates.entries()) {
    phases.set(c.name, starts[i]);
  }
  if (family.orderFour) {
    phases.set('i', new Rational(1, 4));
  }

  const eigenvalues = Object.fromEntries(phases);
  const primary = projection.primary.map((block): SignedSpinPrimary => {
    if ('eigenvalue' in block) {
      return block;
    }
    const { degree, sign, element, partition } = block;
    return {
      degree,
      sign,
      partition,
      phase: eigenvaluePhase(element.expression, fieldSize, phases),
    };
  });

  let { lift } = marks;
  if (marks.side === 1 && fusion.oppositeLift!.specialize({ fieldSize, eigenvalues }) === -1) {
    lift = -lift as typeof lift;
  }

  const point = { primary, spinor: marks.spinor, lift, orientation: fusion.fibre.orientation };
  return {
    family,
    fieldSize,
    residues,
    eigenvalues,
    point,
    centralizerOrder: family.centralizerOrder.evaluate(fieldSize).toBigInt(),
    classSize: family.classSize.evaluate(fieldSize).toBigInt(),
  };
}

function* familiesOver(
  domain: SpinDomain,
  label: ClassLabel,
  target: SpinImage,
  order: RationalLaurentPolynomial,
): Generator<SpinClassFamily, void, undefined> {
  const { coordinates, projection, reversalResidue } = label;
  const fusion = spinClassFusion(projection, domain.residue);
  const branch = selectBranch(fusion, reversalResidue);
  const quotient = imageData(branch, target);
  const { centralizerOrder } = quotient;
  const classSize = valueQuotient([order], centralizerOrder);
  const counts = orbitCounts(coordinates, 1, domain.residue);

  for (const orbit of quotient.orbits) {
    const marks = branch.spinClasses[orbit[0]];
    let chosen = fusion.projection;
    if (marks.side === 1) {
      chosen = fusion.opposite!;
    }

    const family: SpinClassFamily = {
      ...domain,
      ...counts,
      target,
      orderFour: label.orderFour,
      coordinates,
      fusion,
      branch,
      quotient,
      orbit,
      marks,
      projection: chosen,
      centralizerOrder,
      classSize,
      specialize(
        size: number | bigint,
        values: readonly (number | bigint)[] = [],
      ): SpinCatalogClass {
        return resolve(family, checkedTuple(family, 1, size, values));
      },
    };
    yield family;
  }
}

/** Enumerate odd-field Spin classes, Ω, finite PΩ and the two finite
 * half-spin images in the same frames as spinClassFusion.
 * @param dimension Dimension of the vector representation, at least three.
 * @param residue Field size modulo eight.
 * @param form Witt form in even dimension. Use split in odd dimension.
 * @returns Symbolic class data and exact finite specializations.
 * @example
 * const classes = spinClassCatalog(8, 3);
 * classes.classNumber('projectiveOmega').evaluate(3).toBigInt(); // 114n
 * @throws RangeError for an incompatible dimension, residue, form or image.
 */
export function spinClassCatalog(
  dimension: number,
  residue: SpinFieldResidue,
  form: SpinForm = 'split',
): SpinClassCatalog {
  const domain = spinDomain(dimension, residue, form);
  const rank = Math.floor(dimension / 2);
  let vectorForm: SpinForm | undefined;
  if (dimension % 2 === 0) {
    vectorForm = form;
  }
  const full = orthogonalFactorOrder(rank, vectorForm);
  const kernels = spinKernels(domain, residue);

  function order(target: SpinImage = 'spin'): RationalLaurentPolynomial {
    const { kernel } = imageData(kernels, target);
    return new RationalLaurentPolynomial(full, kernel.length);
  }

  function* families(target: SpinImage = 'spin'): Generator<SpinClassFamily, void, undefined> {
    const size = order(target);
    for (const label of classLabels(domain)) {
      yield* familiesOver(domain, label, target, size);
    }
  }

  function* classes(
    size: number | bigint,
    target: SpinImage = 'spin',
  ): Generator<SpinCatalogClass, void, undefined> {
    const field = checkField(size, residue);
    for (const family of families(target)) {
      for (const tuple of orbitTuples(family, 1, field)) {
        yield resolve(family, tuple);
      }
    }
  }

  function classNumber(target: SpinImage = 'spin'): RationalLaurentPolynomial {
    let sum = new RationalLaurentPolynomial(0);
    for (const family of families(target)) {
      sum = addClassCounts(sum, family.multiplicity);
    }
    return sum;
  }

  function* halfSpinFamilies(
    quotient: 0 | 1,
    volume?: 0 | 1,
    fixedDimension?: number,
  ): Generator<HalfSpinClassFamily, void, undefined> {
    const target = { quotient };
    const kernel = quotientData(kernels, quotient);
    if (volume !== undefined && volume !== 0 && volume !== 1) {
      throw new RangeError('Use the lifting bit 0 or 1');
    }
    checkFixedDimension(dimension, volume, fixedDimension);
    if (volume !== 1) {
      yield* fusedFamilies(kernel, families(target));
    }
    if (volume !== 0) {
      yield* nonliftingFamilies(domain, kernel, order(), fixedDimension);
    }
  }

  function* halfSpinClasses(
    size: number | bigint,
    quotient: 0 | 1,
    volume?: 0 | 1,
    fixedDimension?: number,
  ): Generator<HalfSpinCatalogClass, void, undefined> {
    const field = checkField(size, residue);
    for (const family of halfSpinFamilies(quotient, volume, fixedDimension)) {
      if (family.volume === 0) {
        for (const tuple of orbitTuples(family, 1, field)) {
          yield imageClass(family, resolve(family.image, tuple));
        }
      } else {
        for (const tuple of orbitTuples(cyclicStarts(family), 1, field)) {
          yield nonliftingClass(family, tuple);
        }
      }
    }
  }

  function halfSpinCounts(quotient: 0 | 1): HalfSpinClassCounts {
    return countHalfSpinCosets(domain, quotient, classNumber({ quotient }));
  }

  return {
    ...domain,
    order,
    families,
    classes,
    classNumber,
    halfSpinFamilies,
    halfSpinClasses,
    halfSpinCounts,
  };
}
