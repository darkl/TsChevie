import { Rational } from '../../../../algebra/Rational.js';
import { RationalLaurentPolynomial } from '../../../../algebra/RationalLaurentPolynomial.js';
import { valueQuotient } from '../../../green/factorization/GreenPolynomials.js';
import { addClassCounts } from '../../catalogs/projective/ProjectiveTraceCounts.js';
import { eigenvaluePhase } from '../../symbolic/EigenvalueSpecialization.js';
import { orthogonalFactorOrder } from '../../symbolic/orthogonal/OrthogonalBlockClasses.js';
import { fourSetPhase } from '../paired/PairedSpectrum.js';
import type { SignedSpinPrimary } from '../signed/SignedSpinTypes.js';
import { rationalVolumes } from '../spin-central/SpinCentre.js';
import {
  spinClassFusion,
  type SpinClassFusion,
  type SpinClassFusionBranch,
  type SpinFusionMarks,
  type SpinQuotientFusion,
} from '../spin-central/SpinClassFusion.js';
import type { SpinFusionProjection } from '../spin-central/SpinClassTransport.js';
import type { SpinFieldResidue } from '../spin-packets/PacketShape.js';
import {
  checkField,
  checkImage,
  spinDomain,
  type SpinDomain,
  type SpinForm,
  type SpinImage,
} from './CatalogDomain.js';
import { classLabels, type ClassLabel, type SpinClassCoordinate } from './ClassLabels.js';
import { orbitCounts, orbitStarts, verifyStarts, type SpinOrbitCapacity } from './DualOrbits.js';
import { countHalfSpinCosets, type HalfSpinClassCounts } from './HalfSpinCounts.js';

const zero = new Rational(0);

/** One orbit of marked lifts in a finite central image, with a common
 * set of free eigenvalue coordinates. Each admissible tuple gives one class. */
export interface SpinClassFamily extends SpinDomain {
  readonly target: SpinImage;
  /** Four-set coordinates in increasing return type and sign-pool order. */
  readonly coordinates: readonly SpinClassCoordinate[];
  /** The trace-zero primary i has logarithm 1/4 and is not a free coordinate. */
  readonly orderFour: boolean;
  readonly capacities: readonly SpinOrbitCapacity[];
  /** Number of coordinate tuples, including the small-field exclusions. */
  readonly multiplicity: RationalLaurentPolynomial;
  readonly centralizerOrder: RationalLaurentPolynomial;
  readonly classSize: RationalLaurentPolynomial;
  /** Both reference frames and the field-independent transport of their marks. */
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
  readonly residues: readonly bigint[];
  /** Eigenvalues in turns on the reference projection, including i when occupied. */
  readonly eigenvalues: Readonly<Record<string, Rational>>;
  readonly classSize: bigint;
  readonly centralizerOrder: bigint;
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
  /** Iterate individual classes using one origin for each primitive four-set. */
  classes(
    fieldSize: number | bigint,
    target?: SpinImage,
  ): Generator<SpinCatalogClass, void, undefined>;
  /** Group order on this field branch, with the central kernel divided out. */
  order(target?: SpinImage): RationalLaurentPolynomial;
  /** Exact class-number polynomial on this branch. */
  classNumber(target?: SpinImage): RationalLaurentPolynomial;
  /** Count classes on each rational half-spin coset after diagonal fusion.
   * Only the finite image has individual representatives in this catalog. */
  halfSpinCounts(quotient: 0 | 1): HalfSpinClassCounts;
}

function imageFusion(branch: SpinClassFusionBranch, target: SpinImage): SpinQuotientFusion {
  if (typeof target === 'string') {
    return branch[target];
  }
  return branch.halfSpin[target.quotient];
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
  fieldSize: bigint,
  residues: readonly bigint[],
): SpinCatalogClass {
  const { marks, projection, coordinates, fusion } = family;
  const phases = new Map<string, Rational>();
  for (const [i, c] of coordinates.entries()) {
    const modulus = c.modulus.evaluate(fieldSize).toBigInt();
    phases.set(c.name, fourSetPhase(residues[i], modulus, zero, c.sign, c.exchanged));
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
  const quotient = imageFusion(branch, target);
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
        const field = checkField(size, domain.residue);
        const ks = verifyStarts(coordinates, field, zero, values);
        return resolve(family, field, ks);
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

  function order(target: SpinImage = 'spin'): RationalLaurentPolynomial {
    checkImage(domain, target);
    let index = 2;
    if (target === 'spin') {
      index = 1;
    } else if (target === 'projectiveOmega' && rationalVolumes(dimension, form, residue)) {
      index = 4;
    }
    return new RationalLaurentPolynomial(full, index);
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
      if (family.multiplicity.evaluate(field).toBigInt() === 0n) {
        continue;
      }
      for (const ks of orbitStarts(family.coordinates, field, zero)) {
        yield resolve(family, field, ks);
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
  function halfSpinCounts(quotient: 0 | 1): HalfSpinClassCounts {
    return countHalfSpinCosets(domain, quotient, classNumber({ quotient }));
  }
  return { ...domain, order, families, classes, classNumber, halfSpinCounts };
}
