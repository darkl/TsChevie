import { CyclotomicHalfPolynomial as Polynomial } from '../../../../algebra/CyclotomicHalfPolynomial.js';
import { finiteField, type FiniteField } from '../../../../algebra/FiniteField.js';
import { q as variable, type LaurentPolynomial } from '../../../../algebra/LaurentPolynomial.js';
import type { Matrix } from '../../../../algebra/Matrix.js';
import { integer, Rational } from '../../../../algebra/Rational.js';
import type { RationalLaurentPolynomial } from '../../../../algebra/RationalLaurentPolynomial.js';
import {
  enumerationBudget,
  moduloOne,
} from '../../../../rootdata/semisimple/geometric/TorsionCoordinates.js';
import type { DeterminantCount } from '../../catalogs/DeterminantCounts.js';
import { splittingIndex } from '../../catalogs/DeterminantJordanCounts.js';
import { primaryBlockSize } from '../../catalogs/PrimaryProfiles.js';
import { centralFrobenius, centralPairing } from '../../symbolic/CentralTorus.js';
import { validatedEigenvalues } from '../../symbolic/ConstrainedSpecialization.js';
import { eigenvaluePhase, rootOfUnity } from '../../symbolic/EigenvalueSpecialization.js';
import type {
  DeligneLusztigExpressionSpecialization,
  EigenvalueExpression,
} from '../../symbolic/ExpressionTypes.js';
import {
  specialLinearSpectrum,
  specialUnitarySpectrum,
} from '../../symbolic/signed-cycles/TypeACycles.js';
import type { GeneralLinearCharacterExpression } from './GeneralLinearCharacter.js';
import { linearCharacterResidues } from './LinearCharacterDomain.js';
import { determinantFourierWeight } from './ordered/TraceWeights.js';
import { linearTraceComponents, unitaryTraceComponents } from './ordered/TraceComponents.js';
import {
  additiveScale,
  orderedLinearDomain,
  powerPermutation,
} from './ordered/LinearTraceDomain.js';
import { tracePolynomials } from './ordered/OrderedTracePolynomial.js';
import { UnitaryCharacterExpression } from './UnitaryCharacter.js';

import {
  intermediateExpression,
  intermediateRestriction,
  type IntermediateTypeAExpression,
  type IntermediateTypeAPhases,
  type IntermediateTypeASelection,
  type TypeACentralFactor,
} from './IntermediateTypeAExpression.js';
import type { OrderedUnitaryConstituent } from './ordered/OrderedUnitaryTypes.js';
import type { OrderedLinearConstituent } from './ordered/OrderedLinearTypes.js';

type Source = GeneralLinearCharacterExpression | UnitaryCharacterExpression;
type Integers = readonly (bigint | number)[];

/** Presentation (T × SL_n)/D in geometric coordinates, including the unitary form. */
export interface TypeACentralQuotient {
  /** Order m dividing n. Only its prime-to-characteristic part acts on points. */
  readonly kernelOrder: number;
  /** Coordinates b for the generator (b/m, 1/m) of D in turns. Omit for zero coordinates. */
  readonly kernelCoordinates?: Integers;
  /** Finite part of Frobenius on columns in T. Defaults to the identity. */
  readonly frobenius?: Matrix;
  /** Total budget of ordinary and compressed terms. */
  readonly maximumTerms?: number;
}

/** A character on the central fibre product and the ordinary GL or GU exponents. */
export interface TypeACentralCharacter
  extends Pick<DeligneLusztigExpressionSpecialization, 'fieldSize' | 'character'> {
  /** Weight of θ on the correcting scalar ξ. Defaults to the inverse scalar exponent plus the least compatible nonnegative multiple of q−ε. */
  readonly scalarWeight?: number | bigint;
  /** Integral weight of θ on T. Defaults to zero. */
  readonly torusWeight?: Integers;
}

/** A lift (t,ξ⁻¹g) of a rational class. The source expression supplies g. */
export interface IntermediateTypeAPoint
  extends TypeACentralCharacter,
    Pick<DeligneLusztigExpressionSpecialization, 'eigenvalues'> {
  /** Phase of ξ in turns, with det(g)=ξ^n. */
  readonly scalar: Rational;
  /** Coordinates of t in turns. */
  readonly torus?: readonly Rational[];
  /** Whittaker Jordan-basis or Hermitian cut determinant of the class origin. */
  readonly originPower: number;
  /** Relative determinant class of g over the origin. Defaults to zero. */
  readonly labelPower?: number;
  /** Additive scale for the absolute trace normalization. */
  readonly additiveCharacterSquareClass?: 1 | -1;
}

/** Symbolic congruences on the central character in Theorem 35.2. */
export interface TypeACentralConditions {
  /** Multiply by the full-group exponents and add scalarWeight modulo scalarModulus. */
  readonly scalarCoefficients: readonly number[];
  readonly scalarModulus: LaurentPolynomial;
  /** Pair with torusWeight and subtract scalarWeight modulo the geometric kernel order. */
  readonly kernelCoordinates: readonly bigint[];
  readonly kernelOrder: number;
}

/** Indices of the two determinant stabilizers and the degree of an individual row. */
export interface TypeARestriction {
  /** Full stabilizer order h, before passage to the intermediate group. */
  readonly fullOrder: number;
  /** Number h₀ of individual characters on the quotient. */
  readonly order: number;
  /** Power of the full generating intertwiner used for the ordering. */
  readonly stride: number;
  /** Geometric order of D in this characteristic. */
  readonly kernelOrder: number;
  /** Scalar coordinate of θ, including the chosen extension. */
  readonly scalarWeight: bigint;
  readonly degree: RationalLaurentPolynomial;
}

/** Ordinary character packet on a central quotient with linear or unitary Frobenius. */
export interface IntermediateTypeACharacter {
  readonly source: Source;
  readonly dimension: number;
  readonly centralConditions: TypeACentralConditions;
  /** Index of the available determinants K₀ in K. */
  readonly determinantIndex: DeterminantCount;
  /** Number of relative determinant marks before central fusion. */
  readonly classIndex: DeterminantCount;
  /** Formal determinant of the marked linear or Hermitian matrix. */
  readonly determinant: EigenvalueExpression;
  /** Build one symbolic quotient row before choosing a field or character exponents.
   * Give the full self-twist order and permutation and an index in the reduced packet.
   * @throws RangeError for an invalid certificate, index or determinant label. */
  orderedConstituent(selection: IntermediateTypeASelection): IntermediateTypeAExpression;
  /** Validate both character congruences and compute the actual splitting order. */
  restriction(character: TypeACentralCharacter): TypeARestriction;
  /** Evaluate the h₀ individual polynomials in eigenvalue order for A^(h/h₀),
   * starting at eigenvalue one. The determinant origin fixes which entry comes first.
   * @throws RangeError for an incompatible scalar lift, determinant mark or central character. */
  values(point: IntermediateTypeAPoint): readonly Polynomial[];
}

/** Keep the determinant, signed Frobenius and compression rule in the same frame. */
function determinantFrame(source: Source, limit: number) {
  if (source instanceof UnitaryCharacterExpression) {
    return {
      step: -1 as const,
      determinant: specialUnitarySpectrum(source.parameter).determinant,
      components: (selection: OrderedUnitaryConstituent, labelPower?: number) =>
        unitaryTraceComponents(source, selection, limit, labelPower),
    };
  }
  return {
    step: 1 as const,
    determinant: specialLinearSpectrum(source.parameter).determinant,
    components: (selection: OrderedLinearConstituent, labelPower?: number) =>
      linearTraceComponents(source, selection, limit, labelPower),
  };
}

function geometricOrder(order: number, field: FiniteField): number {
  let m = order;
  while (m % field.characteristic === 0) {
    m /= field.characteristic;
  }
  return m;
}

/**
 * Descend an ordinary GL or GU expression to (T × SL_n)/D.
 * The central kernel is generated by (b/m, 1/m) in turns. To evaluate a
 * class (t, ξ⁻¹g), give the phase of ξ in `scalar`, with ξⁿ = det(g).
 * Keep the Jordan-basis or Hermitian cut origin with the relative determinant mark.
 * @param source The full GL or GU expression on g.
 * @param group Kernel order, coordinates and central Frobenius.
 * @returns The central congruences, restriction test and ordered value function.
 * @throws RangeError for a kernel order outside the centre or incompatible coordinates.
 * @example
 * const x = symbolicConstant(1);
 * const lift = generalLinearCharacterExpression(
 *   rootdatum('gl', 2),
 *   { factors: [{ degree: 1, partition: [2], character: 'r' }] },
 *   [{ degree: 1, element: x, partition: [2] }],
 * );
 * const packet = intermediateTypeACharacter(lift, { kernelOrder: 2 });
 * packet.determinantIndex.evaluate(5).toBigInt(); // 1n
 */
export function intermediateTypeACharacter(
  source: Source,
  group: TypeACentralQuotient,
): IntermediateTypeACharacter {
  const dimension = source.naturalWeights.length;
  const { kernelOrder: m } = group;
  if (!Number.isSafeInteger(m) || m < 1 || dimension % m !== 0) {
    throw new RangeError('The central kernel order must divide the dimension');
  }
  const limit = enumerationBudget(group.maximumTerms ?? 100000, 'maximumTerms');
  const rank = group.frobenius?.length ?? group.kernelCoordinates?.length ?? 0;
  const frobenius = centralFrobenius(rank, group.frobenius);
  const b = Object.freeze((group.kernelCoordinates ?? Array<bigint>(rank).fill(0n)).map(integer));
  if (b.length !== rank) {
    throw new RangeError('Supply the central kernel in the torus basis');
  }
  const coordinates = source.characterCoordinates;
  const { step, determinant, components } = determinantFrame(source, limit);
  const scalarCoefficients = Object.freeze(source.character.factors.map(primaryBlockSize));
  const centralConditions = Object.freeze({
    scalarCoefficients,
    scalarModulus: variable.sub(step),
    kernelOrder: m,
    kernelCoordinates: b,
  });
  const centralFactor: TypeACentralFactor = Object.freeze({
    ...centralConditions,
    kind: 'central-pairing',
    dimension,
    determinant,
    frobenius,
    scalarDiscrepancy: variable.mul(-step).add(1),
  });
  // The p-part removed from m is coprime to q−ε, so n/m gives the same index.
  const quotient = [{ degree: 1, partition: [dimension / m] }];
  const determinantIndex = splittingIndex(step, quotient);
  const classIndex = splittingIndex(step, [...source.parameter, ...quotient]);

  function restrict(input: TypeACentralCharacter) {
    const field = finiteField(input.fieldSize, 0);
    const { q } = field;
    const kernelOrder = geometricOrder(m, field);
    const modulus = BigInt(kernelOrder);
    for (const [i, row] of frobenius.entries()) {
      const image = row.reduce((s, x, j) => s + BigInt(x) * b[j], 0n);
      if ((image - BigInt(step) * b[i]) % modulus !== 0n) {
        throw new RangeError('The central kernel must be Frobenius stable');
      }
    }
    const { residues, stabilizer } = linearCharacterResidues(
      source.character,
      coordinates,
      source.characterConditions,
      q,
      input.character,
      step,
    );
    const exponent = residues.reduce((s, x, i) => s + x * BigInt(scalarCoefficients[i]), 0n);
    let scalarWeight = integer(input.scalarWeight ?? -exponent);
    if ((scalarWeight + exponent) % (q - BigInt(step)) !== 0n) {
      throw new RangeError('The scalar weight must cancel the full central character');
    }
    const torusWeight = (input.torusWeight ?? Array<bigint>(rank).fill(0n)).map(integer);
    if (torusWeight.length !== rank) {
      throw new RangeError('Supply one central weight per torus direction');
    }
    const target = b.reduce((s, x, i) => s + x * torusWeight[i], 0n);
    if (input.scalarWeight === undefined) {
      // All extensions have the same residue on rational scalars.
      // At most m shifts exhaust their restrictions to the geometric kernel.
      for (let k = 1; k < kernelOrder && (target - scalarWeight) % modulus !== 0n; k++) {
        scalarWeight += q - BigInt(step);
      }
    }
    if ((target - scalarWeight) % modulus !== 0n) {
      throw new RangeError('The central character must kill the geometric kernel');
    }
    const label = Object.freeze({
      ...intermediateRestriction(source, m, stabilizer.rationalOrder),
      kernelOrder,
      scalarWeight,
    });
    return { label, field, residues, stabilizer, torusWeight };
  }

  function validatePoint(point: IntermediateTypeAPhases, mark: number) {
    const { label, field, residues, stabilizer, torusWeight } = restrict(point);
    const { kernelOrder, scalarWeight } = label;
    const { q } = field;
    const { values: phases } = validatedEigenvalues(
      source.parameter.map((p) => p.element),
      source.conditions,
      point,
    );
    const xi = point.scalar;
    const discrepancy = xi.mul(centralFactor.scalarDiscrepancy.evaluate(q).toBigInt());
    if (discrepancy.mul(kernelOrder).denominator !== 1n) {
      throw new RangeError('The correcting scalar must have discrepancy in the central kernel');
    }
    const t = centralPairing(
      q,
      frobenius,
      torusWeight,
      point.torus ?? [],
      b.map((x) => discrepancy.mul(x)),
    );
    if (
      moduloOne(eigenvaluePhase(determinant, q, phases).sub(xi.mul(dimension))).numerator !== 0n
    ) {
      throw new RangeError(
        'The full matrix determinant must equal the correcting scalar to the nth power',
      );
    }
    if (
      !Number.isSafeInteger(mark) ||
      mark < 0 ||
      BigInt(mark) >= classIndex.evaluate(q).toBigInt()
    ) {
      throw new RangeError('Choose a relative determinant label in the intermediate class fibre');
    }
    const theta = rootOfUnity(moduloOne(t.add(xi.mul(scalarWeight))));
    return { field, phases, residues, stabilizer, label, theta };
  }

  function values(point: IntermediateTypeAPoint): readonly Polynomial[] {
    const mark = point.labelPower ?? 0;
    const { label, field, phases, residues, stabilizer, theta } = validatePoint(point, mark);
    const { order } = label;
    const square = additiveScale(field.q, point.additiveCharacterSquareClass);
    // Translation by 1/h₀ on the decorated slots is the h/h₀ power
    // of the rational generator. The stored permutation is geometric.
    const selection = orderedLinearDomain(source.character, {
      order,
      index: 0,
      originPower: point.originPower,
      additiveCharacterSquareClass: square,
      determinantPermutation: powerPermutation(
        stabilizer.generatorPermutation,
        stabilizer.geometricOrder / order,
      ),
    });
    const traces = tracePolynomials(
      components(selection),
      source.character,
      field,
      phases,
      residues,
      step,
      square,
    );
    return Object.freeze(
      Array.from({ length: order }, (_, index) => {
        const power = mark + selection.originPower - index;
        let value = new Polynomial([]);
        for (const part of traces) {
          value = value.add(part.value.scale(determinantFourierWeight(part.order, power)));
        }
        return value.scale(theta);
      }),
    );
  }

  return Object.freeze({
    source,
    dimension,
    centralConditions,
    determinantIndex,
    classIndex,
    determinant,
    values,
    orderedConstituent(selection: IntermediateTypeASelection): IntermediateTypeAExpression {
      return intermediateExpression(
        { source, step, centralFactor, classIndex, components, validatePoint },
        selection,
      );
    },
    restriction(input: TypeACentralCharacter): TypeARestriction {
      return restrict(input).label;
    },
  });
}
