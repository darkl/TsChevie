// Type D data follow MIT Chevie.jl Symbols.jl, Families.jl and tbl/weyld.jl.
// (C) Jean Michel, Frank Luebeck, Goetz Pfeiffer 1994-2001.
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
import {
  orthogonalRootClassPermutation,
  ordinaryOrthogonalAmbient,
} from './OrthogonalClassActions.js';
import { typeDOrdinaryGreenRow } from './TypeDGreenRows.js';
import { classicalICCSeries, signedICCCharacters } from '../classical/springer/ClassicalICC.js';
import { splitDICCCharacters, twistedDICCCharacters } from './TypeDConventions.js';
import type { ICCSeriesData } from '../green/ICCTypes.js';
import type { FiniteField } from '../FiniteField.js';
import { centralTorusQuotient } from '../green/CentralTorusQuotient.js';
import { TrialityUnipotentFamily } from './triality/TrialityProvider.js';
import { preservesHalfSpinKernel } from '../classical/isogeny/HalfSpinData.js';
import { SpinUnipotentFamily } from '../classical/isogeny/SpinProvider.js';
import { orderTwoFrame, validateTypeDTwist } from './TypeDTwist.js';
import { transportedD4 } from './TypeDArmTransport.js';
import type { UnipotentClassMetadata, UnipotentFamily } from '../UnipotentFamily.js';
import { cartanmat } from '../../coxeter/CartanFamilies.js';
import { classicalMetadata } from '../classical/ClassicalMetadata.js';
import type { RootDatumCoset } from '../../rootdata/RootDatumCoset.js';
import { isSpecialOrthogonal, spinIsogeny } from '../classical/isogeny/OrthogonalIsogeny.js';
import type { RootDatum } from '../../rootdata/RootDatum.js';
import { ClassicalUnipotentFamily } from '../classical/ClassicalFamily.js';
import { typeDFamilyData } from './TypeDData.js';
import { typeDSpringerData } from './TypeDSpringer.js';
import type { ClassicalSpringerSeries } from '../classical/springer/ClassicalSpringer.js';

/**
 * Rank-general split and order-two D inputs for class metadata and the shared Green kernel.
 * Split principal series use even signed Weyl characters, retaining both degenerate
 * constituents and split Weyl classes. Nonprincipal series use signed relative Weyl groups;
 * twisted principal series use preferred extensions on odd signed-cycle classes.
 * Twisted unipotent values use distinct actual and almost symbol bases. In characteristic two,
 * each nonprincipal series uses the ordered sign of its cuspidal source.
 */
class TypeDUnipotentFamily extends ClassicalUnipotentFamily {
  readonly #ordinaryGroup: RootDatum;
  readonly #ordinaryCoset: RootDatumCoset | undefined;

  /**
   * Supply even-defect Springer data, type D symbols and rational-class conventions.
   * The factory has already validated the characteristic and diagram action.
   * Split and twisted SO value tables retain all even defects, using the same
   * assembly as the SO quotient in the Spin provider. Connected-center data retain
   * defects divisible by 4.
   * Twists retain stable classes and use preferred extensions in the principal series. Periodic symbols and very-even
   * classes remain distinct through explicit indices and labels, even when their rows coincide.
   */
  constructor(group: RootDatum, characteristic: number, coset?: RootDatumCoset) {
    const rank = group.semisimpleRank,
      connectedCenter = group.rootLattice.quotient.torsion.length === 0,
      specialOrthogonal = isSpecialOrthogonal(group);
    let relativeFrobenius: ((series: ClassicalSpringerSeries) => readonly number[]) | undefined;

    if (coset) {
      relativeFrobenius = (ss) =>
        Array.from({ length: ss.relativeRank }, (_, i) => (ss.defect === 0 && i < 2 ? 1 - i : i));
    }

    let centralGenerators = 1;

    if (rank % 2 === 0) {
      centralGenerators = 2;
    }

    let springerData = () =>
      typeDSpringerData(rank, characteristic, connectedCenter, coset !== undefined);
    const roots = group.components[0].indices;
    let frame = roots;
    if (rank === 4 && characteristic === 2 && coset) {
      const order = orderTwoFrame(group, coset);
      if (order === undefined) {
        throw new RangeError('Expected an order-two D4 root frame');
      }
      frame = order;
      const permutation = frame.map((i) => roots.indexOf(i));
      if (permutation.some((j, i) => j !== i)) {
        springerData = () => transportedD4(permutation, connectedCenter, 2).springer;
      }
    }
    super(
      group,
      characteristic,
      'D',
      springerData,
      (springer) => typeDFamilyData(rank, characteristic, springer, coset !== undefined),
      (data) =>
        classicalMetadata(
          group,
          characteristic,
          data,
          (ss) => {
            if (ss.relativeRank === 0) {
              return [];
            } else {
              let type = 'B';

              if (ss.defect === 0) {
                type = 'D';
              }

              return cartanmat(type, ss.relativeRank);
            }
          },
          (ss) =>
            Array.from({ length: centralGenerators }, (_, i) => {
              const negative =
                characteristic !== 2 && i === 0 && (rank - ss.relativeRank) % 4 !== 0;

              if (negative) {
                return { order: 2, exponent: 1 };
              } else {
                return { order: 1, exponent: 0 };
              }
            }),
          relativeFrobenius,
          frame,
        ),
      {
        allowDisconnectedClasses: specialOrthogonal,
        allowDisconnectedValues: specialOrthogonal,
      },
    );
    this.#ordinaryGroup = group;
    this.#ordinaryCoset = coset;
  }

  /** Index an ordinary torus word in the principal block, after validating its field branch. */
  ordinaryGreenRow(word: readonly number[], field: FiniteField): number {
    this.validateField(field);
    return this.symbolicOrdinaryGreenRow(word);
  }

  /** Classify split or order-two D signed cycles without constructing a field or Green factors. */
  symbolicOrdinaryGreenRow(word: readonly number[]): number {
    return typeDOrdinaryGreenRow(this.#ordinaryGroup, word, this.#ordinaryCoset);
  }

  /**
   * Normalize one split or order-two D block using cached Green factors.
   * Principal axes retain degenerate D labels; other series use signed B axes,
   * including source A1 order. Geometric component indices and input-root Levi
   * subsets are retained. Twisted principal axes keep preferred extensions and
   * the relative fork-root swap; nonprincipal relative Frobenius is trivial.
   */
  iccSeries(index: number, field?: FiniteField): ICCSeriesData {
    const metadata = this.classMetadata.springerSeries;

    if (metadata === undefined) {
      throw new RangeError('Type D ICC requires Springer metadata');
    }

    const twisted = metadata[0].relativeFrobenius !== undefined;

    // In characteristic two the preferred extensions index just the
    // stable symbols. The epsilon labels are already in the Springer
    // data. No Green shift or cuspidal almost-character sign enters P.
    const data = this.familyData();
    const series = data.springer.series[index];

    if (series === undefined) {
      throw new RangeError(
        `Type D ICC series range is 0 through ${data.springer.series.length - 1}`,
      );
    }

    let characters = signedICCCharacters(series.relativeRank);

    if (series.defect === 0) {
      characters = splitDICCCharacters(data.rank);

      if (twisted) {
        characters = twistedDICCCharacters(data.rank);
      }
    }

    return classicalICCSeries(
      data,
      metadata,
      index,
      (q) => this.validateField(q),
      field,
      characters,
    );
  }
}

/** Field metadata retains the fixed class/component basis in both characteristics. */
class FieldAwareTypeDUnipotentFamily extends TypeDUnipotentFamily {
  readonly #orthogonalGroup: RootDatum;

  /** Retain the paired datum so its integral lattice selects the natural vector node. */
  constructor(group: RootDatum, characteristic: number, coset?: RootDatumCoset) {
    super(group, characteristic, coset);
    this.#orthogonalGroup = group;
  }

  /** Certify ordinary SO outer actions without constructing any Green or ICC factor. */
  rationalClassPermutation(
    rootPermutation: readonly number[],
    field: FiniteField,
    ambient: RootDatum,
  ): readonly number[] | undefined {
    const columns = this.ordinaryClassMetadataAt(field).rationalClasses;
    if (
      field.characteristic === 2 ||
      columns === undefined ||
      !ordinaryOrthogonalAmbient(ambient)
    ) {
      return undefined;
    }
    return orthogonalRootClassPermutation(
      this.#orthogonalGroup,
      rootPermutation,
      this.geometricClasses,
      columns,
    );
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
}

/**
 * Select type-D data from the integral isogeny and root action.
 * A central torus extension uses G/T, for the maximal central torus T, as its family input.
 * Standard GSpin descends to SO, CHEVIE gpin to PSO, and Spin × Gm to Spin.
 * The public class record retains the original group and full ambient Frobenius.
 */
export function typeDProvider(
  group: RootDatum,
  characteristic: number,
  coset?: RootDatumCoset,
): UnipotentFamily {
  if (group.rank !== group.semisimpleRank) {
    const quotient = centralTorusQuotient(group, coset);

    return typeDProvider(quotient.group, characteristic, quotient.coset);
  }

  if (coset?.order === 1) {
    coset = undefined;
  }

  const form = spinIsogeny(group);

  if (
    characteristic !== 2 &&
    form !== undefined &&
    form !== 'spin' &&
    coset !== undefined &&
    preservesHalfSpinKernel(group, form, coset)
  ) {
    return new SpinUnipotentFamily(group, form, coset);
  }

  if (coset !== undefined && !(characteristic === 2 && orderTwoFrame(group, coset) !== undefined)) {
    if (validateTypeDTwist(group, coset) === 3) {
      return new TrialityUnipotentFamily(group, characteristic, coset);
    }
  }

  if (characteristic !== 2) {
    if (form !== undefined) {
      return new SpinUnipotentFamily(group, form, coset);
    }
  }

  return new FieldAwareTypeDUnipotentFamily(group, characteristic, coset);
}
