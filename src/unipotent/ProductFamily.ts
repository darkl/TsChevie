// Tensor products and Springer normalizations follow Chevie.jl src/Ucl.jl (MIT).
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
import { CyclotomicHalfPolynomial } from '../algebra/CyclotomicHalfPolynomial.js';
import { CyclotomicLaurentPolynomial } from '../algebra/CyclotomicLaurentPolynomial.js';
import { Cyclotomic3 } from '../algebra/Cyclotomic3.js';
import { RootDatumProduct } from '../rootdata/RootDatumProduct.js';
import { IntegerLattice } from '../algebra/IntegerLattice.js';
import { safeNumber, Rational } from '../algebra/Rational.js';
import { freezeMatrix, type Matrix } from '../algebra/Matrix.js';
import type { ValuePolynomial } from '../algebra/RationalLaurentPolynomial.js';
import type { SquareRootLaurentPolynomial } from '../algebra/SquareRootLaurentPolynomial.js';
import { directFactors, type DirectFactor } from '../rootdata/DirectFactors.js';
import type { RootDatum } from '../rootdata/RootDatum.js';
import type { RootDatumCoset } from '../rootdata/RootDatumCoset.js';
import type { FiniteField } from './FiniteField.js';
import { exactICCSeriesData } from './ICCTable.js';
import { unipotentCharacters } from './UnipotentCharacters.js';
import type { ExactICCSeriesData, ICCSeriesData } from './ICCTypes.js';
import {
  productCartan,
  productIndex,
  productIndices,
  productMatrices,
  productName,
  productPermutation,
  productPhase,
} from './ProductCombinatorics.js';
import {
  RationalValueProvider,
  type SpringerSeries,
  type UnipotentClass,
  type UnipotentClassMetadata,
  type UnipotentFamily,
  type UnipotentValueProvider,
  type ValueRowParameters,
} from './UnipotentFamily.js';
import {
  familyClassMetadata,
  familyValueProvider,
  unipotentClasses,
  type UnipotentClasses,
} from './UnipotentValues.js';

function fieldOption(field?: FiniteField): { readonly fieldSize?: bigint } {
  if (field === undefined) {
    return {};
  }

  return { fieldSize: field.q };
}

/** Certified direct sums supplied explicitly, retaining each original factor Frobenius. */
export function explicitFactors(input: RootDatumProduct): readonly DirectFactor[] {
  let offset = 0;
  return Object.freeze(
    input.factors.map((factor) => {
      let group: RootDatum;

      if ('W' in factor) {
        group = factor.W;
      } else {
        group = factor;
      }

      const rootIndices = Object.freeze(
        Array.from({ length: group.semisimpleRank }, (_, i) => offset + i),
      );
      offset += group.semisimpleRank;
      return Object.freeze({ input: factor, rootIndices });
    }),
  );
}

type Pairs = readonly (readonly [number, number])[];

interface ProductColumn {
  readonly factors: readonly number[];
  readonly pair: readonly [number, number];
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

function componentCount(c: UnipotentClass, pairs: Pairs, support: number): number {
  return (
    c.componentFrobenius?.twistedClassNames.length ??
    c.componentClassNames?.length ??
    1 + Math.max(-1, ...pairs.filter((p) => p[0] === support).map((p) => p[1]))
  );
}

// Group by geometric support before component tuple. A plain Kronecker matrix
// interleaves these columns when an earlier factor has a split component group.
function productColumns(
  factors: readonly UnipotentClasses[],
  pairs: readonly Pairs[],
): readonly ProductColumn[] {
  const lengths = factors.map((f) => f.classes.length);
  const columns = productIndices(pairs.map((p) => p.length)).map((tuple) => {
    const selected = tuple.map((v, i) => pairs[i][v]);
    const support = selected.map((p) => p[0]);
    const component = selected.map((p) => p[1]);
    const sizes = support.map((c, i) => componentCount(factors[i].classes[c], pairs[i], c));

    return {
      factors: tuple,
      support,
      component,
      pair: Object.freeze([
        productIndex(support, lengths),
        productIndex(component, sizes),
      ] as const),
    };
  });
  columns.sort((a, b) => a.pair[0] - b.pair[0] || a.pair[1] - b.pair[1]);

  return Object.freeze(
    columns.map(({ factors: tuple, pair }) => Object.freeze({ factors: tuple, pair })),
  );
}

/** Direct products reuse each factor's class capability and leave its Green factors lazy. */
export class ProductUnipotentFamily implements UnipotentFamily {
  readonly geometricClasses: readonly UnipotentClass[];
  private readonly factors: readonly UnipotentClasses[];
  private readonly decomposition: readonly DirectFactor[];
  private readonly tuples: readonly (readonly number[])[];
  private readonly values = new Map<string, ProductValues>();
  private readonly metadataCache = new Map<string, UnipotentClassMetadata>();
  private readonly iccCache = new Map<string, ExactICCSeriesData>();
  private almostSeriesLengths: readonly number[] | undefined;

  /** Certify integral factors and construct their geometric classes in Cartesian order. */
  constructor(
    group: RootDatum,
    characteristic: number,
    coset?: RootDatumCoset,
    factors?: readonly DirectFactor[],
  ) {
    this.decomposition = factors ?? directFactors(group, coset);
    this.factors = Object.freeze(
      this.decomposition.map((f) => unipotentClasses(f.input, characteristic)),
    );
    this.tuples = productIndices(this.factors.map((f) => f.classes.length));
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

    const records = this.factors.map((f) => familyClassMetadata(f, field));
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
      this.decomposition.map((f) => unipotentCharacters(f.input).almostHarishChandraSeries.length),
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

  /** Formal factorwise Springer and rational-class catalog, with immediate product closure covers. */
  get classMetadata(): UnipotentClassMetadata {
    return this.metadata();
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
      result = new ProductValues(this.factors, field);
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
      exactICCSeriesData(this.factors[i], s, fieldOption(field)),
    );
    const dimBu = Object.freeze(
      productIndices(factors.map((f) => f.dimBu.length)).map((a) =>
        a.reduce((n, v, i) => n + factors[i].dimBu[v], 0),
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
      scalar: productMatrices(factors.map((f) => f.scalar)),
      L: productMatrices(factors.map((f) => f.L)),
      omega: productMatrices(factors.map((f) => f.omega)),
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
        for (const icc of factors) {
          icc.validateField(f);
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

/** Lazy tensor table capability; ordinary row and component bases come from factor operations. */
class ProductValues extends RationalValueProvider implements UnipotentValueProvider {
  readonly fieldBranch?: bigint;
  readonly rationalClasses: Pairs;
  readonly columnNames: readonly string[];
  readonly greenRowNames: readonly string[];
  readonly unipotentRowNames: readonly string[];
  readonly classPartitions: Matrix;
  readonly characterPartitions: Matrix;
  readonly torusPartitions: Matrix;
  private readonly providers: readonly UnipotentValueProvider<
    ValuePolynomial | CyclotomicLaurentPolynomial
  >[];
  private readonly columns: readonly ProductColumn[];
  private readonly greenRows: readonly (readonly number[])[];
  private readonly greenSeries: readonly number[];
  private readonly actualRows: readonly (readonly number[])[];
  private readonly cache = new Map<string, readonly (readonly CyclotomicHalfPolynomial[])[]>();
  private sizes: readonly ValuePolynomial[] | undefined;

  constructor(factors: readonly UnipotentClasses[], field?: FiniteField) {
    super();
    this.providers = Object.freeze(factors.map((f) => familyValueProvider(f, field?.q)));
    this.columns = productColumns(
      factors,
      this.providers.map((p) => p.rationalClasses),
    );
    this.rationalClasses = Object.freeze(this.columns.map((c) => c.pair));
    this.columnNames = Object.freeze(
      this.columns.map((c) => c.factors.map((v, i) => this.providers[i].columnNames[v]).join(',')),
    );
    const factorSeries = factors.map((f) => familyClassMetadata(f, field)?.springerSeries);
    const groups = this.providers.map((p, i) => {
      const rows = p.rowParameters?.('green')?.rowSeries;

      if (rows !== undefined) {
        return Array.from({ length: 1 + Math.max(...rows) }, (_, s) =>
          rows.flatMap((v, r) => (v === s ? [r] : [])),
        );
      }

      const counts = p.greenSeriesRowCounts ?? factorSeries[i]?.map((s) => s.localSystems.length);

      if (counts !== undefined) {
        if (
          counts.some((n) => !Number.isSafeInteger(n) || n <= 0) ||
          counts.reduce((n, count) => n + count, 0) !== p.greenRowNames.length
        ) {
          throw new Error('Factor Green block counts must partition its complete row list');
        }

        let offset = 0;
        return counts.map((count) => {
          const block = Array.from({ length: count }, (_, r) => offset + r);
          offset += count;
          return block;
        });
      }

      return [p.greenRowNames.map((_, r) => r)];
    });
    const greenRows: (readonly number[])[] = [];
    const greenSeries: number[] = [];

    for (const [s, series] of productIndices(groups.map((g) => g.length)).entries()) {
      for (const a of productIndices(series.map((v, i) => groups[i][v].length))) {
        greenRows.push(Object.freeze(a.map((v, i) => groups[i][series[i]][v])));
        greenSeries.push(s);
      }
    }

    this.greenRows = Object.freeze(greenRows);
    this.greenSeries = Object.freeze(greenSeries);
    this.actualRows = productIndices(this.providers.map((p) => p.unipotentRowNames.length));
    this.greenRowNames = Object.freeze(
      this.greenRows.map((a) => productName(a.map((v, i) => this.providers[i].greenRowNames[v]))),
    );
    this.unipotentRowNames = Object.freeze(
      this.actualRows.map((a) =>
        productName(a.map((v, i) => this.providers[i].unipotentRowNames[v])),
      ),
    );
    this.classPartitions = freezeMatrix(this.columns.map(() => []));
    this.characterPartitions = freezeMatrix(this.actualRows.map(() => []));
    this.torusPartitions = freezeMatrix(this.greenRows.map(() => []));

    if (field !== undefined) {
      this.fieldBranch = field.q;
    }
  }

  exactTable(
    kind: 'green' | 'unipotent',
    qMod3?: 1 | 2,
  ): readonly (readonly CyclotomicHalfPolynomial[])[] {
    const key = `${kind}:${qMod3 ?? 'default'}`;
    let result = this.cache.get(key);

    if (result === undefined) {
      const matrices = this.providers.map((p) => {
        let residue: 1 | 2 | undefined;

        if (p.residue() !== undefined) {
          residue = qMod3;
        }

        if (p.exactTable !== undefined) {
          return p.exactTable(kind, residue);
        }

        return p.table(kind, residue).map((r) => r.map(CyclotomicHalfPolynomial.of));
      });
      let rows = this.actualRows;

      if (kind === 'green') {
        rows = this.greenRows;
      }

      result = Object.freeze(
        rows.map((r) =>
          Object.freeze(
            this.columns.map((c) =>
              matrices.reduce(
                (p, m, i) => p.mul(m[r[i]][c.factors[i]]),
                new CyclotomicHalfPolynomial([1]),
              ),
            ),
          ),
        ),
      );
      this.cache.set(key, result);
    }

    return result;
  }

  table(kind: 'green' | 'unipotent', qMod3?: 1 | 2): readonly (readonly ValuePolynomial[])[] {
    return this.exactTable(kind, qMod3).map((r) => r.map((p) => p.toRationalPolynomial()));
  }

  squareRootTable(
    kind: 'green' | 'unipotent',
    qMod3?: 1 | 2,
  ): readonly (readonly SquareRootLaurentPolynomial[])[] {
    return this.exactTable(kind, qMod3).map((r) => r.map((p) => p.toSquareRootPolynomial()));
  }

  cyclotomicTable(
    kind: 'green' | 'unipotent',
    qMod3?: 1 | 2,
  ): readonly (readonly CyclotomicLaurentPolynomial[])[] {
    return this.exactTable(kind, qMod3).map((r) =>
      r.map((p) => {
        if (p.coefficients.some((c, i) => !c.isZero && (2 * p.valuation + i) % 2 !== 0)) {
          throw new RangeError('Product half-powers require { exact: true }');
        }
        const last = p.valuation + (p.coefficients.length - 1) / 2;
        const coefficients = Array.from({ length: Math.max(0, last - p.valuation + 1) }, (_, i) => {
          const a = p.coefficient(p.valuation + i).toCanonical(3);
          const parse = (value: string): Rational => {
            const [n, d = '1'] = value.split('/');
            return new Rational(BigInt(n), BigInt(d));
          };
          return new Cyclotomic3(parse(a[0]), parse(a[1]));
        });
        return new CyclotomicLaurentPolynomial(coefficients, p.valuation);
      }),
    );
  }

  rowParameters(kind: 'green' | 'unipotent'): ValueRowParameters {
    if (kind === 'green') {
      return Object.freeze({ rowSeries: this.greenSeries, factorRows: this.greenRows });
    }

    return Object.freeze({ factorRows: this.actualRows });
  }

  residue(field?: FiniteField): 1 | 2 | undefined {
    for (const p of this.providers) {
      const residue = p.residue(field);
      if (residue !== undefined) {
        return residue;
      }
    }
    return undefined;
  }

  get classSizes(): readonly ValuePolynomial[] {
    if (this.sizes === undefined) {
      const factors = this.providers.map((p) => p.classSizes);
      this.sizes = Object.freeze(
        this.columns.map((c) =>
          factors
            .reduce(
              (p, sizes, i) => p.mul(CyclotomicHalfPolynomial.of(sizes[c.factors[i]])),
              new CyclotomicHalfPolynomial([1]),
            )
            .toRationalPolynomial(),
        ),
      );
    }

    return this.sizes;
  }

  validateField(field: FiniteField, qMod3?: 1 | 2): void {
    for (const p of this.providers) {
      let residue: 1 | 2 | undefined;
      if (p.residue() !== undefined) {
        residue = qMod3;
      }
      p.validateField(field, residue);
    }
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
