// Tensor products and Springer normalizations follow Chevie.jl src/Ucl.jl (MIT).
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
import { IntegerLattice } from '../../algebra/IntegerLattice.js';
import { freezeMatrix } from '../../algebra/Matrix.js';
import { safeNumber } from '../../algebra/Rational.js';
import { directFactors, type DirectFactor } from '../../rootdata/DirectFactors.js';
import type { RootDatum } from '../../rootdata/RootDatum.js';
import type { RootDatumCoset } from '../../rootdata/RootDatumCoset.js';
import type { FiniteField } from '../FiniteField.js';
import { unipotentCharacters } from '../UnipotentCharacters.js';
import {
  type SpringerSeries,
  type UnipotentClass,
  type UnipotentClassMetadata,
  type UnipotentFamily,
  type RootedTypeAClassParameters,
} from '../UnipotentFamily.js';
import { familyClassMetadata, familyOrdinaryGreenRow, providers } from '../green/ClassProviders.js';
import { exactICCSeriesData } from '../green/ICCTable.js';
import type { ExactICCSeriesData, ICCSeriesData } from '../green/ICCTypes.js';
import { unipotentClasses, type UnipotentClasses } from '../green/UnipotentClasses.js';
import { productClassPermutation } from './ProductClassActions.js';
import { productColumns } from './ProductColumns.js';
import {
  productCartan,
  productIndex,
  productIndices,
  productMatrices,
  productName,
  productPermutation,
  productPhase,
} from './ProductCombinatorics.js';
import { factorOrbitField, factorOrbitPolynomial } from './FactorOrbitSubstitution.js';
import { ordinaryProductGreenRow } from './FactorOrbitGreen.js';
import { ProductValues } from './ProductValues.js';
import { rootedProductParameters } from './RootedPartitions.js';

function fieldOption(field?: FiniteField): { readonly fieldSize?: bigint } {
  if (field === undefined) {
    return {};
  }

  return { fieldSize: field.q };
}

function invariants(values: readonly number[]): readonly number[] {
  if (values.length === 0) {
    return Object.freeze([] as number[]);
  }

  const relation = values.map((v, i) => values.map((_, j) => (i === j ? v : 0)));
  return Object.freeze(new IntegerLattice(relation).quotient.torsion.map(safeNumber));
}

function characterCount(c: UnipotentClass): number {
  const count = c.componentCharacterNames?.length;

  if (count === undefined) {
    throw new RangeError(
      'Product local-system metadata requires factor component-character indices',
    );
  }

  return count;
}

/** Direct products reuse each factor's class capability and leave its Green factors lazy. */
export class ProductUnipotentFamily implements UnipotentFamily {
  readonly geometricClasses: readonly UnipotentClass[];
  readonly typeAClassParameters: RootedTypeAClassParameters | undefined;
  private readonly factors: readonly UnipotentClasses[];
  private readonly decomposition: readonly DirectFactor[];
  private readonly tuples: readonly (readonly number[])[];
  private readonly values = new Map<string, ProductValues>();
  private readonly metadataCache = new Map<string, UnipotentClassMetadata>();
  private readonly iccCache = new Map<string, ExactICCSeriesData>();
  private almostSeriesLengths: readonly number[] | undefined;

  /** Certify integral factors and construct their geometric classes in Cartesian order.
   * Optional return degrees select factor metadata/ICC at q^d while geometric copies
   * are assembled separately by the cyclic adapter. Default degrees are one. */
  constructor(
    private readonly group: RootDatum,
    characteristic: number,
    coset?: RootDatumCoset,
    factors?: readonly DirectFactor[],
    private readonly degrees: readonly number[] = factors?.map(() => 1) ?? [],
  ) {
    this.decomposition = factors ?? directFactors(group, coset);
    this.factors = Object.freeze(
      this.decomposition.map((f) => unipotentClasses(f.input, characteristic)),
    );
    this.tuples = productIndices(this.factors.map((f) => f.classes.length));
    this.typeAClassParameters = rootedProductParameters(
      this.factors,
      this.decomposition,
      this.tuples,
    );
    this.geometricClasses = Object.freeze(
      this.tuples.map((tuple) => {
        const classes = tuple.map((v, i) => this.factors[i].classes[v]);
        const order = classes.reduce((n, c) => n * c.componentGroupOrder, 1);

        if (!Number.isSafeInteger(order)) {
          throw new RangeError('Product component-group order exceeds safe integer precision');
        }

        let record: UnipotentClass = {
          name: classes.map((c) => c.name).join(','),
          partition: Object.freeze([] as number[]),
          factorClassIndices: tuple,
          dimension: classes.reduce((n, c) => n + c.dimension, 0),
          dimBu: classes.reduce((n, c) => n + c.dimBu, 0),
          componentGroupOrder: order,
        };

        if (classes.some((c) => c.rationalComponentBasisSize !== undefined)) {
          const sizes = classes.map(
            (c) =>
              c.rationalComponentBasisSize ??
              c.componentFrobenius?.twistedClassNames.length ??
              c.componentClassNames?.length,
          );
          if (sizes.some((n) => n === undefined)) {
            throw new RangeError('Product norm-component columns require component basis sizes');
          }
          record = {
            ...record,
            rationalComponentBasisSize: sizes.reduce<number>((n, size) => n * size!, 1),
          };
        }

        if (classes.every((c) => c.componentClassNames !== undefined)) {
          record = {
            ...record,
            componentClassNames: Object.freeze(
              productIndices(classes.map((c) => c.componentClassNames!.length)).map((a) =>
                productName(a.map((v, i) => classes[i].componentClassNames![v])),
              ),
            ),
          };
        }

        if (classes.every((c) => c.componentCharacterNames !== undefined)) {
          record = {
            ...record,
            componentCharacterNames: Object.freeze(
              productIndices(classes.map((c) => c.componentCharacterNames!.length)).map((a) =>
                productName(a.map((v, i) => classes[i].componentCharacterNames![v])),
              ),
            ),
          };
        }

        if (classes.every((c) => c.componentGroupIsAbelian !== undefined)) {
          record = {
            ...record,
            componentGroupIsAbelian: classes.every((c) => c.componentGroupIsAbelian === true),
          };
        }

        if (classes.every((c) => c.componentGroupInvariantFactors !== undefined)) {
          record = {
            ...record,
            componentGroupInvariantFactors: invariants(
              classes.flatMap((c) => [...c.componentGroupInvariantFactors!]),
            ),
          };
        }

        if (classes.every((c) => c.componentGroupCenterInvariantFactors !== undefined)) {
          record = {
            ...record,
            componentGroupCenterInvariantFactors: invariants(
              classes.flatMap((c) => [...c.componentGroupCenterInvariantFactors!]),
            ),
          };
        }

        if (
          classes.some((c) => c.componentFrobenius !== undefined) &&
          classes.every(
            (c) =>
              c.componentClassNames !== undefined &&
              c.componentCharacterNames !== undefined &&
              (c.componentFrobenius !== undefined || c.componentGroupOrder === 1),
          )
        ) {
          const classLengths = classes.map((c) => c.componentClassNames!.length);
          const charLengths = classes.map(characterCount);
          const twisted = classes.map(
            (c) => c.componentFrobenius?.twistedClassNames ?? c.componentClassNames!,
          );
          const sizes = classes.map((c) => c.componentFrobenius?.twistedClassSizes);

          if (
            sizes.every(
              (s, i) => s !== undefined || classes[i].componentGroupOrder === classLengths[i],
            )
          ) {
            const rows = productIndices(twisted.map((t) => t.length));
            record = {
              ...record,
              componentFrobenius: Object.freeze({
                classPermutation: Object.freeze(
                  productIndices(classLengths).map((a) =>
                    productIndex(
                      a.map((v, i) => classes[i].componentFrobenius?.classPermutation[v] ?? v),
                      classLengths,
                    ),
                  ),
                ),
                characterPermutation: Object.freeze(
                  productIndices(charLengths).map((a) =>
                    productIndex(
                      a.map((v, i) => classes[i].componentFrobenius?.characterPermutation[v] ?? v),
                      charLengths,
                    ),
                  ),
                ),
                stableCharacterIndices: Object.freeze(
                  productIndices(
                    classes.map(
                      (c) =>
                        c.componentFrobenius?.stableCharacterIndices.length ?? characterCount(c),
                    ),
                  ).map((a) =>
                    productIndex(
                      a.map(
                        (v, i) => classes[i].componentFrobenius?.stableCharacterIndices[v] ?? v,
                      ),
                      charLengths,
                    ),
                  ),
                ),
                twistedClassNames: Object.freeze(
                  rows.map((a) => productName(a.map((v, i) => twisted[i][v]))),
                ),
                twistedClassSizes: Object.freeze(
                  rows.map((a) => a.reduce((n, v, i) => n * (sizes[i]?.[v] ?? 1), 1)),
                ),
              }),
            };
          }
        }

        return Object.freeze(record);
      }),
    );
  }

  private metadata(field?: FiniteField): UnipotentClassMetadata {
    const key = field?.q.toString() ?? 'formal';
    const cached = this.metadataCache.get(key);

    if (cached !== undefined) {
      return cached;
    }

    const records = this.factors.map((f, i) =>
      familyClassMetadata(f, factorOrbitField(field, this.degrees[i] ?? 1)),
    );
    const lengths = this.factors.map((f) => f.classes.length);
    const closureCovers = Object.freeze(
      this.tuples.map((tuple) =>
        Object.freeze(
          tuple
            .flatMap((c, i) => {
              const covers = records[i]?.closureCovers;

              if (covers === undefined) {
                throw new RangeError(
                  'Product closure metadata requires closure covers from every factor',
                );
              }

              return covers[c].map((v) =>
                productIndex(
                  tuple.map((x, j) => (i === j ? v : x)),
                  lengths,
                ),
              );
            })
            .sort((a, b) => a - b),
        ),
      ),
    );
    let result: UnipotentClassMetadata = { closureCovers };

    if (records.every((r) => r?.springerSeries !== undefined)) {
      result = { ...result, springerSeries: this.series(records.map((r) => r!.springerSeries!)) };
    }

    if (
      records.every((r) => r?.rationalClasses !== undefined && r.rationalClassNames !== undefined)
    ) {
      const columns = productColumns(
        this.factors,
        records.map((r) => r!.rationalClasses!),
      );
      result = {
        ...result,
        rationalClasses: Object.freeze(columns.map((c) => c.pair)),
        rationalClassNames: Object.freeze(
          columns.map((c) => c.factors.map((v, i) => records[i]!.rationalClassNames![v]).join(',')),
        ),
      };
    }

    const frozen = Object.freeze(result);
    this.metadataCache.set(key, frozen);
    return frozen;
  }

  private series(catalogs: readonly (readonly SpringerSeries[])[]): readonly SpringerSeries[] {
    const classLengths = this.factors.map((f) => f.classes.length);
    // A Springer catalog can omit an almost series whose restrictions vanish.
    // Its largest hc index therefore need not determine the global mixed radix.
    // Standalone catalog lengths supply the exact indexing without Green or ICC.
    this.almostSeriesLengths ??= Object.freeze(
      this.decomposition.map(
        (f, i) =>
          providers.get(this.factors[i])?.almostSeriesLength ??
          unipotentCharacters(f.input).almostHarishChandraSeries.length,
      ),
    );
    const hcLengths = this.almostSeriesLengths;

    return Object.freeze(
      productIndices(catalogs.map((c) => c.length)).map((tuple) => {
        const selected = tuple.map((v, i) => catalogs[i][v]);
        const localSystems = productIndices(selected.map((s) => s.localSystems.length)).map((a) => {
          const pairs = a.map((v, i) => selected[i].localSystems[v]);
          return Object.freeze([
            productIndex(
              pairs.map((p) => p[0]),
              classLengths,
            ),
            productIndex(
              pairs.map((p) => p[1]),
              pairs.map((p, i) => characterCount(this.factors[i].classes[p[0]])),
            ),
          ] as const);
        });
        let hc: number | null = null;

        if (selected.every((s) => s.harishChandraSeries !== null)) {
          hc = productIndex(
            selected.map((s) => s.harishChandraSeries!),
            hcLengths,
          );
        }

        let record: SpringerSeries = {
          relativeRank: selected.reduce((n, s) => n + s.relativeRank, 0),
          relativeCartan: productCartan(selected.map((s) => s.relativeCartan)),
          levi: Object.freeze(
            selected
              .flatMap((s, i) => s.levi.map((v) => this.decomposition[i].rootIndices[v]))
              .sort((a, b) => a - b),
          ),
          defect: 0,
          centralCharacter: Object.freeze(selected.flatMap((s) => [...s.centralCharacter])),
          harishChandraSeries: hc,
          localSystems: Object.freeze(localSystems),
          factorSeriesIndices: tuple,
        };
        const permutation = productPermutation(selected);

        if (permutation !== undefined) {
          record = { ...record, relativeFrobenius: permutation };
        }

        if (selected.some((s) => s.greenSigns !== undefined)) {
          record = {
            ...record,
            greenSigns: Object.freeze(
              productIndices(selected.map((s) => s.localSystems.length)).map((a): 1 | -1 => {
                const sign = a.reduce((n, v, i) => n * (selected[i].greenSigns?.[v] ?? 1), 1);
                if (sign === 1) {
                  return 1;
                }
                return -1;
              }),
            ),
          };
        }

        if (selected.some((s) => s.frobeniusScalars !== undefined)) {
          record = {
            ...record,
            frobeniusScalars: Object.freeze(
              productIndices(selected.map((s) => s.localSystems.length)).map((a) =>
                productPhase(
                  a.map((v, i) => selected[i].frobeniusScalars?.[v] ?? { order: 1, exponent: 0 }),
                ),
              ),
            ),
          };
        }

        return Object.freeze(record);
      }),
    );
  }

  /** Resolve each factor word and retain its exact row in the Cartesian Green axis. */
  ordinaryGreenRow(word: readonly number[], field: FiniteField): number {
    const tuple = this.decomposition.map((factor, i) => {
      const local = word
        .filter((root) => factor.rootIndices.includes(root))
        .map((root) => factor.rootIndices.indexOf(root));
      return familyOrdinaryGreenRow(this.factors[i], local, field);
    });
    return ordinaryProductGreenRow(this.valueProvider(field), tuple);
  }

  /** Formal factorwise Springer and rational-class catalog, with immediate product closure covers. */
  get classMetadata(): UnipotentClassMetadata {
    return this.metadata();
  }

  /** Compose one root action through the actual independent-factor embeddings and rational columns. */
  rationalClassPermutation(
    rootPermutation: readonly number[],
    field: FiniteField,
    ambient: RootDatum,
  ): readonly number[] | undefined {
    return productClassPermutation(
      this.group,
      this.factors,
      this.decomposition,
      this.degrees,
      rootPermutation,
      field,
      ambient,
    );
  }

  /** Select each factor's finite-field descent without computing any value matrix. */
  classMetadataAt(field: FiniteField): UnipotentClassMetadata {
    return this.metadata(field);
  }

  /** Count field-descended rational columns on every product geometric support. */
  rationalClassCounts(field: FiniteField): readonly number[] {
    const columns = this.metadata(field).rationalClasses;

    if (columns === undefined) {
      throw new RangeError(
        'Product rational-class counts require field metadata from every factor',
      );
    }

    return Object.freeze(
      this.geometricClasses.map((_, i) => columns.filter((p) => p[0] === i).length),
    );
  }

  /** Use the actual defining prime to select every factor's characteristic-dependent geometry. */
  specializationCharacteristic(field: FiniteField): number {
    return field.characteristic;
  }

  /** Select cached tensor operations while leaving both value matrices unconstructed. */
  valueProvider(field?: FiniteField): ProductValues {
    const key = field?.q.toString() ?? 'formal';
    let result = this.values.get(key);

    if (result === undefined) {
      result = new ProductValues(
        this.factors,
        field,
        this.factors.map((_, i) => this.degrees[i] ?? 1),
      );
      this.values.set(key, result);
    }

    return result;
  }

  /** Tensor cached factor ICC matrices in their relative-character axes, with additive shifts. */
  exactICCSeries(index: number, field?: FiniteField): ExactICCSeriesData {
    const key = `${index}:${field?.q.toString() ?? 'formal'}`;
    const cached = this.iccCache.get(key);

    if (cached !== undefined) {
      return cached;
    }

    const metadata = this.metadata(field).springerSeries;
    const selected = metadata?.[index];

    if (selected === undefined || selected.factorSeriesIndices === undefined) {
      throw new RangeError('Product ICC series index is outside the verified factor catalog');
    }

    const factors = selected.factorSeriesIndices.map((s, i) =>
      exactICCSeriesData(
        this.factors[i],
        s,
        fieldOption(factorOrbitField(field, this.degrees[i] ?? 1)),
      ),
    );
    const dimBu = Object.freeze(
      productIndices(factors.map((f) => f.dimBu.length)).map((a) =>
        a.reduce((n, v, i) => n + factors[i].dimBu[v] * (this.degrees[i] ?? 1), 0),
      ),
    );
    const blocks = Object.freeze(
      [...new Set(dimBu)]
        .sort((a, b) => b - a)
        .map((d) => Object.freeze(dimBu.flatMap((v, i) => (v === d ? [i] : [])))),
    );
    let result: ExactICCSeriesData = {
      ...selected,
      seriesCount: metadata!.length,
      scalar: productMatrices(
        factors.map((f, i) =>
          f.scalar.map((r) => r.map((p) => factorOrbitPolynomial(p, this.degrees[i] ?? 1))),
        ),
      ),
      L: productMatrices(
        factors.map((f, i) =>
          f.L.map((r) => r.map((p) => factorOrbitPolynomial(p, this.degrees[i] ?? 1))),
        ),
      ),
      omega: productMatrices(
        factors.map((f, i) =>
          f.omega.map((r) => r.map((p) => factorOrbitPolynomial(p, this.degrees[i] ?? 1))),
        ),
      ),
      dimBu,
      blocks,
      classPartitions: freezeMatrix(this.geometricClasses.map((c) => c.partition)),
      rowNames: Object.freeze(
        productIndices(factors.map((f) => f.rowNames.length)).map((a) =>
          productName(a.map((v, i) => factors[i].rowNames[v])),
        ),
      ),
      columnNames: Object.freeze(
        productIndices(factors.map((f) => f.columnNames.length)).map((a) =>
          productName(a.map((v, i) => factors[i].columnNames[v])),
        ),
      ),
      validateField: (f: FiniteField): void => {
        for (const [i, icc] of factors.entries()) {
          icc.validateField(factorOrbitField(f, this.degrees[i] ?? 1));
        }
      },
    };

    if (field !== undefined) {
      result = { ...result, fieldBranch: field.q };
    }

    const frozen = Object.freeze(result);
    this.iccCache.set(key, frozen);
    return frozen;
  }

  /** Project the exact tensor factors to Q[q,q^-1], preserving the existing rational ICC API. */
  iccSeries(index: number, field?: FiniteField): ICCSeriesData {
    const data = this.exactICCSeries(index, field);
    const project = (m: ExactICCSeriesData['scalar']): ICCSeriesData['scalar'] =>
      Object.freeze(m.map((r) => Object.freeze(r.map((p) => p.toRationalPolynomial()))));
    return Object.freeze({
      ...data,
      scalar: project(data.scalar),
      L: project(data.L),
      omega: project(data.omega),
    });
  }
}

/** Select a certified product provider once; individual family solvers remain unchanged. */
export function productProvider(
  group: RootDatum,
  characteristic: number,
  coset?: RootDatumCoset,
): UnipotentFamily {
  return new ProductUnipotentFamily(group, characteristic, coset);
}
