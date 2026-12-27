// Generalized Springer and ICC conventions follow MIT Chevie.jl Ucl.jl / weyld.jl.
// (C) Jean Michel, Frank Luebeck, Goetz Pfeiffer 1994-2001.
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
import {
  orthogonalClassPermutation,
  ordinaryOrthogonalAmbient,
} from '../OrthogonalClassActions.js';
import type { RootDatum } from '../../../rootdata/RootDatum.js';
import type { RootDatumCoset } from '../../../rootdata/RootDatumCoset.js';
import { cartanmat } from '../../../coxeter/CartanFamilies.js';
import type { FiniteField } from '../../FiniteField.js';
import { ClassicalUnipotentFamily } from '../../classical/ClassicalFamily.js';
import { classicalMetadata } from '../../classical/ClassicalMetadata.js';
import { classicalICCSeries } from '../../classical/springer/ClassicalICC.js';
import type { ICCSeriesData } from '../../green/ICCTypes.js';
import type {
  UnipotentClassMetadata,
  UnipotentFamily,
  ValueRowParameters,
  RootedTypeAClassParameters,
} from '../../UnipotentFamily.js';
import { splitSO4Datum } from './SO4Datum.js';
import {
  splitSO4SpringerData,
  splitSO4ValueData,
  so4ClassNames,
  so4CharacterNames,
  so4RootTuples,
} from './SO4Data.js';

/** The coupled SO4 form supplies D2 data in its native A1 x A1 axes. */
class SplitSO4UnipotentFamily extends ClassicalUnipotentFamily {
  readonly #rootedPartitions: RootedTypeAClassParameters;
  /** Retain the true quotient component groups while deferring all Green/ICC matrices. */
  constructor(group: RootDatum, characteristic: number) {
    const roots = group.components.flatMap((c) => [...c.indices]);
    super(
      group,
      characteristic,
      'SO4',
      () => splitSO4SpringerData(characteristic),
      (s) => splitSO4ValueData(characteristic, s),
      (s) => {
        const metadata = classicalMetadata(
          group,
          characteristic,
          s,
          (series) => {
            if (series.relativeRank === 0) {
              return [];
            }

            return cartanmat('D', series.relativeRank);
          },
          (series) => {
            let order = 1;
            let exponent = 0;

            if (series.defect !== 0) {
              order = 2;
              exponent = 1;
            }

            return [
              { order, exponent },
              { order, exponent },
            ];
          },
          undefined,
          roots,
        );
        const series = metadata.springerSeries;

        if (series === undefined) {
          throw new Error('SO4 Springer metadata is missing');
        }

        return Object.freeze({
          ...metadata,
          springerSeries: Object.freeze(
            series.map((series, i) => {
              let names: readonly string[] = Object.freeze(['Id']);

              if (i === 0) {
                names = so4ClassNames;
              }

              return Object.freeze({ ...series, defect: 0, characterNames: names });
            }),
          ),
        });
      },
      { allowDisconnectedClasses: true, allowDisconnectedValues: true },
    );
    this.#rootedPartitions = Object.freeze(
      so4RootTuples.map((tuple) =>
        Object.freeze(
          group.components.map((component, i) => {
            let partition = [1, 1];
            if (tuple[i] === 1) {
              partition = [2];
            }
            return Object.freeze({
              rootIndices: Object.freeze([...component.indices]),
              partition: Object.freeze(partition),
            });
          }),
        ),
      ),
    );
  }

  /** Rooted A1 Jordan tuples distinguish the two very-even supports without splitting the lattice. */
  get typeAClassParameters(): RootedTypeAClassParameters {
    return this.#rootedPartitions;
  }

  /** Orthogonal outer conjugation fixes each odd-block label and exchanges very-even supports. */
  rationalClassPermutation(
    rootPermutation: readonly number[],
    field: FiniteField,
    ambient: RootDatum,
  ): readonly number[] | undefined {
    this.validateField(field);
    if (field.characteristic === 2 || !ordinaryOrthogonalAmbient(ambient)) {
      return undefined;
    }
    return orthogonalClassPermutation(
      rootPermutation,
      [0, 1],
      this.geometricClasses,
      this.rationalClasses,
    );
  }

  /**
   * Locate an ordinary torus word in the native A1 x A1 principal Green rows.
   * The two reflections commute, so their exact parities specify the row tuple.
   * The connected central quotient preserves the original simple-root order.
   */
  ordinaryGreenRow(word: readonly number[], field: FiniteField): number {
    this.validateField(field);
    return this.symbolicOrdinaryGreenRow(word);
  }

  /** Locate the same principal row before selecting the field size. */
  symbolicOrdinaryGreenRow(word: readonly number[]): number {
    const parity = [0, 0];

    for (const root of word) {
      if (!Number.isSafeInteger(root) || root < 0 || root >= parity.length) {
        throw new RangeError('An SO4 ordinary Green word uses its two simple reflections');
      }
      parity[root] = (parity[root] + 1) % 2;
    }

    const row = so4RootTuples.findIndex((tuple) => tuple.every((value, i) => value === parity[i]));
    if (row < 0) {
      throw new Error('An SO4 torus word must determine a native principal row');
    }
    return row;
  }

  /** Native tensor character labels, in the same order as the standalone catalog. */
  override get unipotentRowNames(): readonly string[] {
    return so4CharacterNames;
  }

  /** Field-aware metadata in the recorded odd/even characteristic branch. */
  classMetadataAt(field: FiniteField): UnipotentClassMetadata {
    return this.ordinaryClassMetadataAt(field);
  }

  /** Count rational classes on each of the four geometric supports. */
  rationalClassCounts(field: FiniteField): readonly number[] {
    return this.ordinaryRationalClassCounts(field);
  }

  /** Normalize a native Springer block using the same cached factors as Green tables. */
  iccSeries(index: number, field?: FiniteField): ICCSeriesData {
    const metadata = this.classMetadata.springerSeries;

    if (metadata === undefined) {
      throw new Error('SO4 Springer metadata is missing');
    }

    const labels = metadata[index]?.characterNames;

    if (labels === undefined) {
      throw new RangeError('SO4 ICC series index is outside the recorded catalog');
    }

    return classicalICCSeries(
      this.familyData(),
      metadata,
      index,
      (q) => this.validateField(q),
      field,
      { order: Object.freeze(labels.map((_, i) => i)), names: labels },
    );
  }

  /** Keep the caller-root words and Springer block indices alongside native Green rows. */
  override rowParameters(kind: 'green' | 'unipotent'): ValueRowParameters {
    const parameters = super.rowParameters(kind);

    if (kind === 'unipotent') {
      return parameters;
    }

    const series = this.familyData().series;
    return {
      ...parameters,
      rowSeries: Object.freeze(series.flatMap((s, i) => s.rowNames.map(() => i))),
      rowWords: Object.freeze(
        series.flatMap((_, i) => {
          if (i === 0) {
            return so4RootTuples.map((p) =>
              Object.freeze(
                p.flatMap((v, j) => {
                  if (v === 1) {
                    return [j];
                  }

                  return [];
                }),
              ),
            );
          }

          return [Object.freeze([] as number[])];
        }),
      ),
    };
  }
}

/**
 * Select split SO4 on its actual coupled lattice, including connected torus extensions.
 * Normalization changes only the family input; public records retain the supplied
 * group and full Frobenius. Factor-permuting twisted D2 is checked separately.
 */
export function splitSO4Provider(
  group: RootDatum,
  characteristic: number,
  coset?: RootDatumCoset,
): UnipotentFamily {
  return new SplitSO4UnipotentFamily(splitSO4Datum(group, coset), characteristic);
}
