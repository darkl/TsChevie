import { CyclotomicHalfPolynomial } from '../../../../algebra/CyclotomicHalfPolynomial.js';
import type { Matrix } from '../../../../algebra/Matrix.js';
import type { ValuePolynomial } from '../../../../algebra/RationalLaurentPolynomial.js';
import { characteristicPolynomial } from '../../../../algebra/CharacteristicPolynomial.js';
import { connectedOrderPolynomial } from '../../../../rootdata/semisimple/rational/ReductiveOrder.js';
import { polynomialCombination } from '../../../green/GreenKernel.js';
import { Rational } from '../../../../algebra/Rational.js';
import type { MixedClasses } from '../../../../conjugacy/MixedClasses.js';
import type { MixedClass } from '../../../../conjugacy/MixedClassTypes.js';
import type { RootDatum } from '../../../../rootdata/RootDatum.js';
import type { RootDatumCoset } from '../../../../rootdata/RootDatumCoset.js';
import type { TorsionCoordinate } from '../../../../rootdata/semisimple/geometric/SemisimpleTypes.js';
import type { SemisimpleElement } from '../../../../rootdata/semisimple/geometric/SemisimpleElement.js';
import { familyOrdinaryGreenRow } from '../../../green/ClassProviders.js';
import { unipotentClasses } from '../../../green/UnipotentClasses.js';
import { greenTable } from '../../../green/ValueTables.js';
import {
  selectRationalSemisimpleClass,
  type RationalSemisimpleClasses,
} from '../../../../rootdata/semisimple/rational/RationalSemisimpleClasses.js';
import type { RationalSemisimpleClass } from '../../../../rootdata/semisimple/rational/RationalSemisimpleTypes.js';
import type { SemisimpleTorusIntersectionOptions } from '../../../../rootdata/semisimple/tori/TorusIntersectionTypes.js';
import { semisimpleTorusIntersection } from '../../../../rootdata/semisimple/tori/SemisimpleTorusIntersection.js';
import { torusGreenContributions } from '../../DeligneLusztigContributions.js';
import { selectedMixedMember } from '../../DeligneLusztigMixedValue.js';
import type {
  DeligneLusztigMixedOptions,
  DeligneLusztigUnipotentClassIndex,
} from '../../DeligneLusztigMixedTypes.js';
import { spinFrame, type SpinFrame } from './SpinFrame.js';
import { spinPairCentralizer } from './SpinPairCentralizer.js';
import {
  spinUniformity,
  type SpinCentralizerData,
  type SpinTorusData,
  type SpinTorusTerm,
  type SpinUniformity,
} from './SpinUniformity.js';

/** A rational dual point with no exceptional pair, in the marked B chain or D fork. */
export interface SpinPairParameter {
  /** Optional ordered central cocharacters as in spinExtensionPresentation. */
  readonly centralBasis?: Matrix;
  /** Spin or half-spin uses logs of x_i/sqrt(mu). GSpin uses logs of (mu,x_i), with B after mu for even gpin. */
  readonly logarithm: readonly TorsionCoordinate[];
  /** One descending partition per pair orbit, in order of first occurrence. Defaults to the trivial labels. */
  readonly partitions?: readonly (readonly number[])[];
  readonly tori?: never;
}

/** A rational dual centralizer with supplied principal multiplicities, also for exceptional eigenspaces. */
export interface MarkedSpinParameter {
  /** Optional ordered central cocharacters as in spinExtensionPresentation. */
  readonly centralBasis?: Matrix;
  /** Same physical logarithm convention as SpinPairParameter. Keep the full lift modulo the specified lattice. */
  readonly logarithm: readonly TorsionCoordinate[];
  /** One entry per connected rational torus class with the complete unipotent orbit in consistent order. */
  readonly tori: readonly SpinTorusData[];
  readonly partitions?: never;
}

/** Rational unipotent columns and exact polynomials in the chosen field branch. */
export interface SpinUniformValues {
  /** Label order of the original covering group's exact Green table. */
  readonly columnNames: readonly string[];
  /** Geometric and component indices in that same order. */
  readonly classes: readonly (readonly [number, number])[];
  /** Individual rational class sizes. */
  readonly classSizes: readonly ValuePolynomial[];
  /** Value of the indicated individual, sum or projection in each column. */
  readonly values: readonly CyclotomicHalfPolynomial[];
}

/**
 * Uniform expression on the supplied lattice. Check `kind` before using it as an irreducible.
 * `faithfulSpinCharacter` selects the negative covering sign. The same expression type
 * describes `pairedSpinCharacter(...).ordinary` for either sign.
 */
export interface FaithfulSpinCharacter extends SpinUniformity {
  /** Original paired root datum. */
  readonly group: RootDatum;
  /** Prime power specifying the rational points, phases and Green branch. */
  readonly fieldSize: bigint;
  /** The image of the central Spin sign in the original cocharacter lattice. */
  readonly kernel: SemisimpleElement;
  /** Logarithm in the supplied integral character basis, before reducing modulo X. */
  readonly dualLogarithm: readonly Rational[];
  /** Total degree of the fibre, computed directly from the signed torus degrees. */
  readonly degree: ValuePolynomial;
  /** Common degree of one constituent. This does not order a split pair. */
  readonly constituentDegree: ValuePolynomial;
  /** Lazily computed unipotent restriction, including all rational columns. */
  readonly unipotent: SpinUniformValues;
  /**
   * Evaluate above a chosen rational semisimple class with a connected unipotent label or index pair.
   * This works before class fusion, including half-spin points with no rational Spin lift.
   * @throws RangeError for an incompatible field or embedding, an invalid label,
   * an unsupported connected Green row or an exceeded orbit bound.
   */
  connectedValue(
    semisimple: RationalSemisimpleClasses,
    selected: number | RationalSemisimpleClass,
    unipotent: string | DeligneLusztigUnipotentClassIndex,
    options?: SemisimpleTorusIntersectionOptions,
  ): CyclotomicHalfPolynomial;
  /**
   * Evaluate on an owned rational mixed class or its index. Phases are fixed at fieldSize,
   * while the Green coefficients remain formal. Every component transport contributes.
   * @throws RangeError for another field, owner or Frobenius, an unsupported connected
   * Green table, an invalid column or a resource bound exceeded during the intersection.
   */
  mixedValue(
    mixed: MixedClasses,
    selected?: number | MixedClass,
    options?: Omit<DeligneLusztigMixedOptions, 'character'>,
  ): CyclotomicHalfPolynomial;
}

const zero = new CyclotomicHalfPolynomial([]);

// On the identity the torus weight is 1 and the product of the
// ambient and torus rank signs is det(w). The full central directions
// occur in both orders. This calculation needs no Green table.
export function fibreDegree(
  frame: Pick<SpinFrame, 'group' | 'ambient'>,
  terms: readonly Pick<SpinTorusTerm, 'torus' | 'coefficient'>[],
): ValuePolynomial {
  const primePart = connectedOrderPolynomial(frame.ambient).shift(-frame.group.N);
  return polynomialCombination(
    terms.map(({ torus, coefficient }) => {
      const order = characteristicPolynomial(torus.F);
      const sign = (-1n) ** BigInt(torus.twistWord.length);
      return [primePart.divExact(order), coefficient.mul(sign)] as const;
    }),
  );
}

function unipotentRestriction(
  frame: SpinFrame,
  terms: readonly SpinTorusTerm[],
): SpinUniformValues {
  const uc = unipotentClasses(frame.ambient);
  const table = greenTable(uc, { exact: true, fieldSize: frame.field.q });
  const values = Array<CyclotomicHalfPolynomial>(table.columnNames.length).fill(zero);
  for (const { torus, coefficient } of terms) {
    const row = familyOrdinaryGreenRow(uc, torus.twistWord, frame.field);
    for (const [j, green] of table.scalar[row].entries()) {
      values[j] = values[j].add(green.scale(coefficient));
    }
  }
  return Object.freeze({
    columnNames: table.columnNames,
    classes: table.classes,
    classSizes: table.cardClass,
    values: Object.freeze(values),
  });
}

/**
 * Assemble the faithful Deligne–Lusztig expansion for Spin, half-spin or GSpin over an odd field.
 * With pair partitions the connected tori and their scalar products are derived automatically.
 * With a marked centralizer the caller supplies the complete connected torus list and scalar
 * products. In both cases the true character lattice determines the torus phases and covering sign.
 * Check `kind` for an individual row, the entire sum or its uniform projection.
 * For mixed classes use `connectedValue` before class fusion or `mixedValue` on the fused class.
 * @throws RangeError for incompatible lattice, Frobenius, field, logarithm or connected labels.
 * @example
 * const row = faithfulSpinCharacter(rootdatum('spin', 5), 3, {
 *   logarithm: [new Rational(-1, 8), new Rational(-1, 4)],
 * });
 * row.unipotent.values[0].toRationalPolynomial().toString(); // 'q^4 - 1'
 */
export function faithfulSpinCharacter(
  input: RootDatum | RootDatumCoset,
  fieldSize: number | bigint,
  parameter: SpinPairParameter | MarkedSpinParameter,
): FaithfulSpinCharacter {
  return spinFibre(
    spinFrame(input, fieldSize, parameter.logarithm, -1, parameter.centralBasis),
    parameter,
  );
}

/** Assemble the ordinary fibre after the central sign has been fixed in the lattice frame. */
export function spinFibre(
  frame: SpinFrame,
  parameter: SpinPairParameter | MarkedSpinParameter,
): FaithfulSpinCharacter {
  const data = parameter.tori ?? spinPairCentralizer(frame, parameter.partitions);
  return spinExpansion(frame, data);
}

/** Assemble the same lattice character from a calculated connected centralizer or a marked torus list. */
export function spinExpansion(
  frame: SpinFrame,
  data: SpinCentralizerData | readonly SpinTorusData[],
): FaithfulSpinCharacter {
  const uniform = spinUniformity(frame, data);
  let unipotent: SpinUniformValues | undefined;
  let degree: ValuePolynomial | undefined;

  function connectedValue(
    semisimple: RationalSemisimpleClasses,
    selected: number | RationalSemisimpleClass,
    label: string | DeligneLusztigUnipotentClassIndex,
    options: SemisimpleTorusIntersectionOptions = {},
  ): CyclotomicHalfPolynomial {
    if (semisimple.fieldSize !== frame.field.q) {
      throw new RangeError('A faithful expression requires the field of its marked dual point');
    }
    const rational = selectRationalSemisimpleClass(semisimple, selected);
    const uc = unipotentClasses(rational.connectedFrobenius, frame.field.characteristic);
    let value = zero;
    for (const { torus, character, coefficient } of uniform.terms) {
      const intersection = semisimpleTorusIntersection(semisimple, torus, rational, options);
      for (const { green, theta, weight } of torusGreenContributions(
        intersection,
        uc,
        label,
        character,
      )) {
        value = value.add(green.scale(theta.mul(weight.mul(coefficient))));
      }
    }
    return value;
  }

  return Object.freeze({
    ...uniform,
    connectedValue,
    group: frame.group,
    fieldSize: frame.field.q,
    kernel: frame.kernel,
    dualLogarithm: Object.freeze(frame.logarithm),
    get degree(): ValuePolynomial {
      degree ??= fibreDegree(frame, uniform.terms);
      return degree;
    },
    get constituentDegree(): ValuePolynomial {
      return polynomialCombination([[this.degree, new Rational(1, uniform.constituentCount)]]);
    },
    get unipotent(): SpinUniformValues {
      unipotent ??= unipotentRestriction(frame, uniform.terms);
      return unipotent;
    },
    mixedValue(
      mixed: MixedClasses,
      selected: number | MixedClass = 0,
      options: Omit<DeligneLusztigMixedOptions, 'character'> = {},
    ): CyclotomicHalfPolynomial {
      const { representative } = selectedMixedMember(mixed, selected, options);
      return connectedValue(mixed.semisimple, mixed.semisimpleClass, representative, options);
    },
  });
}
