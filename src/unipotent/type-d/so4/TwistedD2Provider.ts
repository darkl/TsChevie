import { typeDProvider } from '../TypeDProvider.js';
// Springer and ICC conventions follow MIT Chevie.jl Ucl.jl and weyl2d.jl.
// (C) Jean Michel, Frank Luebeck, Goetz Pfeiffer 1994-2001.
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
import {
  orthogonalClassPermutation,
  ordinaryOrthogonalAmbient,
} from '../OrthogonalClassActions.js';
import type { RootDatum } from '../../../rootdata/RootDatum.js';
import type { RootDatumCoset } from '../../../rootdata/RootDatumCoset.js';
import { cartanmat } from '../../../coxeter/CartanFamilies.js';
import type { Matrix } from '../../../algebra/Matrix.js';
import {
  adjointFactorOrbitGreenInput,
  factorOrbitGreenRows,
  type FactorOrbitGreenInput,
} from '../../products/FactorOrbitGreen.js';
import { productName } from '../../products/ProductCombinatorics.js';
import type { FiniteField } from '../../FiniteField.js';
import type { ICCSeriesData } from '../../green/ICCTypes.js';
import type {
  UnipotentClassMetadata,
  RootedTypeAClassParameters,
  UnipotentFamily,
  ValueRowParameters,
} from '../../UnipotentFamily.js';
import { ClassicalUnipotentFamily } from '../../classical/ClassicalFamily.js';
import { classicalMetadata } from '../../classical/ClassicalMetadata.js';
import { classicalICCSeries } from '../../classical/springer/ClassicalICC.js';
import type { TwistedD2Datum } from './TwistedD2Datum.js';
import { twistedD2Datum } from './TwistedD2Datum.js';
import {
  liftTwistedD2Metadata,
  twistedD2CharacterNames,
  twistedD2GeometricClasses,
  twistedD2Partitions,
  twistedD2SpringerData,
  twistedD2ValueData,
} from './TwistedD2Data.js';

/** A permuted A1 pair supplies coupled inputs to the existing shared Green/ICC solver. */
class TwistedD2UnipotentFamily extends ClassicalUnipotentFamily {
  readonly #rootedPartitions: RootedTypeAClassParameters;
  readonly #datum: TwistedD2Datum;
  #greenInput: FactorOrbitGreenInput | undefined;
  /** Keep the actual semisimple isogeny and full geometric component data for odd characteristic. */
  constructor(datum: TwistedD2Datum, characteristic: number) {
    if (characteristic === 2) {
      throw new RangeError('Twisted D2 class and value tables are verified in odd characteristic');
    }

    const springer = twistedD2SpringerData(datum.form);
    const geometric = twistedD2GeometricClasses(springer, datum.form);
    const roots = datum.group.components.flatMap((c) => [...c.indices]);
    super(
      datum.group,
      characteristic,
      'twisted D2',
      () => springer,
      twistedD2ValueData,
      (s) =>
        liftTwistedD2Metadata(
          classicalMetadata(
            datum.group,
            characteristic,
            s,
            (ss) => {
              if (ss.relativeRank === 0) {
                return [];
              }

              return cartanmat('D', ss.relativeRank);
            },
            (ss) => {
              let exponent = 0;
              let order = 1;

              if (ss.defect !== 0) {
                exponent = 1;
                order = 2;
              }

              return [
                { order, exponent },
                { order, exponent },
              ];
            },
            (ss) => {
              if (ss.relativeRank === 0) {
                return [];
              }

              return [1, 0];
            },
            roots,
          ),
          geometric,
        ),
      {
        geometricClasses: geometric,
        allowDisconnectedClasses: true,
        allowDisconnectedValues: true,
      },
    );
    this.#datum = datum;
    this.#rootedPartitions = Object.freeze(
      geometric.map((_, i) =>
        Object.freeze(
          datum.group.components.map((component) =>
            Object.freeze({
              rootIndices: Object.freeze([...component.indices]),
              partition: twistedD2Partitions[i],
            }),
          ),
        ),
      ),
    );
  }

  /** Orthogonal outer conjugation fixes each odd-block label and exchanges very-even supports. */
  rationalClassPermutation(
    rootPermutation: readonly number[],
    field: FiniteField,
    ambient: RootDatum,
  ): readonly number[] | undefined {
    this.validateField(field);
    if (
      this.#datum.form !== 'so' ||
      field.characteristic === 2 ||
      !ordinaryOrthogonalAmbient(ambient)
    ) {
      return undefined;
    }
    return orthogonalClassPermutation(
      rootPermutation,
      [0, 1],
      this.geometricClasses,
      this.rationalClasses,
    );
  }

  /** Classify the ordered factor return, retaining the native principal Green row labels and values. */
  ordinaryGreenRow(word: readonly number[], field: FiniteField): number {
    this.#greenInput ??= adjointFactorOrbitGreenInput(
      this.#datum.group,
      this.#datum.coset,
      this.characteristic,
    );
    const input = this.#greenInput;
    const tuple = factorOrbitGreenRows(input.orbits, input.returned, input.coset, word, field);
    const name = productName(tuple.map((r) => r.name));
    const names = this.familyData().series[0].rowNames;
    const matches = names.flatMap((label, i) => (label === name ? [i] : []));
    if (matches.length !== 1) {
      throw new RangeError(
        'The native principal Green axis must identify the return label uniquely',
      );
    }
    return matches[0];
  }

  /** The two stable A1 pairs retain the original input-root embeddings. */
  get typeAClassParameters(): RootedTypeAClassParameters {
    return this.#rootedPartitions;
  }

  /** Native orbit-A1 character names, in Steinberg/trivial order. */
  override get unipotentRowNames(): readonly string[] {
    return twistedD2CharacterNames;
  }

  /** Orbit partitions label the two actual unipotent-character rows. */
  override get characterPartitions(): Matrix {
    return twistedD2Partitions;
  }

  /** Green classes use orbit partitions; a nonprincipal singleton has an empty parameter. */
  override get torusPartitions(): Matrix {
    return Object.freeze(
      this.familyData().series.flatMap((_, i) => {
        if (i === 0) {
          return twistedD2Partitions;
        }

        return [Object.freeze([] as number[])];
      }),
    );
  }

  /** Stable metadata retains geometric Spin character indices, including 0 and 3 on V4. */
  classMetadataAt(field: FiniteField): UnipotentClassMetadata {
    return this.ordinaryClassMetadataAt(field);
  }

  /** Count F-twisted component cosets on each stable geometric support. */
  rationalClassCounts(field: FiniteField): readonly number[] {
    return this.ordinaryRationalClassCounts(field);
  }

  /** Reuse cached factors and lift local-system row labels to the full geometric component. */
  iccSeries(index: number, field?: FiniteField): ICCSeriesData {
    const metadata = this.classMetadata.springerSeries;
    const labels = metadata?.[index]?.characterNames;

    if (metadata === undefined || labels === undefined) {
      throw new RangeError('Twisted D2 ICC series index is outside the recorded catalog');
    }

    return classicalICCSeries(
      this.familyData(),
      metadata,
      index,
      (q) => this.validateField(q),
      field,
      { order: Object.freeze(labels.map((_, i) => i)), names: labels },
      this.geometricClasses,
    );
  }

  /** Preferred coset words distinguish the two principal rows and the nonprincipal singleton. */
  override rowParameters(kind: 'green' | 'unipotent'): ValueRowParameters {
    if (kind === 'unipotent') {
      return {};
    }

    return {
      rowSeries: Object.freeze(this.familyData().series.flatMap((s, i) => s.rowNames.map(() => i))),
      rowWords: Object.freeze(
        this.familyData().series.flatMap((_, i) => {
          if (i === 0) {
            return [Object.freeze([] as number[]), Object.freeze([0])];
          }

          return [Object.freeze([] as number[])];
        }),
      ),
    };
  }
}

/** Select twisted D2 on its actual lattice; characteristic two uses the D Springer provider. */
export function twistedD2Provider(
  group: RootDatum,
  characteristic: number,
  coset?: RootDatumCoset,
): UnipotentFamily {
  if (characteristic === 2) {
    return typeDProvider(group, characteristic, coset);
  }
  return new TwistedD2UnipotentFamily(twistedD2Datum(group, coset), characteristic);
}
