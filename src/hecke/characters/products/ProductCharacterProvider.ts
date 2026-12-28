// Tensor products in the order of MIT Chevie.jl Chars.jl and HeckeAlgebras.jl.
// Copyright (c) 2025 Jean Michel and contributors. See LICENSES/Chevie.jl.txt.
import { MultivariateLaurentPolynomial as Polynomial } from '../../../algebra/MultivariateLaurentPolynomial.js';
import type { Word } from '../../../coxeter/Coxeter.js';
import type { HeckeAlgebra } from '../../HeckeAlgebra.js';
import type {
  HeckeCharacterProvider,
  HeckeCharacterRow,
  HeckeCharacterTableOptions,
  HeckeCharacterValues,
  HeckeClassColumn,
  HeckeFactorOptions,
  HeckeCharacterParameter,
  HeckeSchurElements,
} from '../HeckeCharacterTypes.js';
import { arrayLength, factorIndices, ProductVector } from './TableIndex.js';
import { heckeFactors, productRow } from './Factors.js';

type ConnectedProvider = (
  algebra: HeckeAlgebra,
  options: HeckeFactorOptions,
) => HeckeCharacterProvider;

interface Factor {
  readonly provider: HeckeCharacterProvider;
  readonly generators: Word;
}

/** Build the tensor provider in the shared ambient generator frame. */
export function characterProvider(
  algebra: HeckeAlgebra,
  options: HeckeCharacterTableOptions,
  connected: ConnectedProvider,
): HeckeCharacterProvider | ProductCharacterProvider {
  const parts = heckeFactors(algebra, options);
  if (parts.length === 1) {
    return connected(algebra, parts[0].options);
  }
  const factors = parts.map((part) => ({
    provider: connected(part.algebra, part.options),
    generators: part.generators,
  }));
  return new ProductCharacterProvider(factors);
}

/** Reuse the entry hook of each factor before resorting to its cached matrix. */
export function factorValue(
  factor: HeckeCharacterProvider,
  row: number,
  column: number,
): Polynomial {
  if (factor.value !== undefined) {
    return factor.value(row, column);
  }
  return factor.values()[row][column];
}

/**
 * A sparse Kronecker product. All Cartesian axes, including the parameters
 * and words, are independent of the matrix cache. No Weyl elements are enumerated.
 */
export class ProductCharacterProvider {
  readonly family = 'product' as const;
  readonly factorSizes: readonly number[];
  readonly size: bigint;
  readonly #factors: readonly Factor[];
  readonly #rows: ProductVector<HeckeCharacterRow>;
  readonly #columns: ProductVector<HeckeClassColumn>;
  readonly #entries: ProductVector<ProductVector<Polynomial>>;
  readonly #schurs: ProductVector<Polynomial>;
  #rowParameters: readonly HeckeCharacterParameter[] | undefined;
  #columnParameters: readonly HeckeCharacterParameter[] | undefined;
  #rowLabels: readonly string[] | undefined;
  #columnLabels: readonly string[] | undefined;
  #classWords: readonly Word[] | undefined;
  #centralizers: readonly bigint[] | undefined;
  #classSizes: readonly bigint[] | undefined;
  #matrix: HeckeCharacterValues | undefined;

  constructor(factors: readonly Factor[]) {
    this.#factors = factors;
    this.factorSizes = Object.freeze(factors.map(({ provider }) => provider.rowLabels.length));
    this.size = this.factorSizes.reduce((n, d) => n * BigInt(d), 1n);
    const tuples = new ProductVector(this.size, (i) => factorIndices(i, this.factorSizes));
    this.#rows = new ProductVector(this.size, (i) => {
      const indices = tuples.at(i);
      return productRow(
        indices,
        factors.map(({ provider }, k) => ({
          label: provider.rowLabels[indices[k]],
          parameter: provider.rowParameters[indices[k]],
        })),
      );
    });
    this.#columns = new ProductVector(this.size, (j) => {
      const indices = tuples.at(j);
      return Object.freeze({
        label: factors.map(({ provider }, k) => provider.columnLabels[indices[k]]).join(','),
        parameter: Object.freeze({
          family: 'product' as const,
          kind: 'class' as const,
          indices,
          factors: Object.freeze(
            factors.map(({ provider }, k) => provider.columnParameters[indices[k]]),
          ),
        }),
        word: Object.freeze(
          factors.flatMap(({ provider, generators }, k) =>
            provider.classWords[indices[k]].map((s) => generators[s]),
          ),
        ),
        centralizer: factors.reduce(
          (n, { provider }, k) => n * provider.centralizers[indices[k]],
          1n,
        ),
        classSize: factors.reduce((n, { provider }, k) => n * provider.classSizes[indices[k]], 1n),
      });
    });
    this.#entries = new ProductVector(this.size, (i) => {
      const row = tuples.at(i);
      return new ProductVector(this.size, (j) => {
        const column = tuples.at(j);
        return factors.reduce(
          (p, { provider }, k) => p.mul(factorValue(provider, row[k], column[k])),
          Polynomial.of(1),
        );
      });
    });
    this.#schurs = new ProductVector(this.size, (i) => {
      const row = tuples.at(i);
      return factors.reduce(
        (p, { provider }, k) => p.mul(provider.schurElement(row[k])),
        Polynomial.of(1),
      );
    });
  }

  row(i: bigint): HeckeCharacterRow {
    return this.#rows.at(i);
  }
  column(j: bigint): HeckeClassColumn {
    return this.#columns.at(j);
  }

  get rowLabels(): readonly string[] {
    return (this.#rowLabels ??= Object.freeze(this.#rows.all().map((r) => r.label)));
  }
  get columnLabels(): readonly string[] {
    return (this.#columnLabels ??= Object.freeze(this.#columns.all().map((c) => c.label)));
  }
  get rowParameters(): readonly HeckeCharacterParameter[] {
    return (this.#rowParameters ??= Object.freeze(this.#rows.all().map((r) => r.parameter)));
  }
  get columnParameters(): readonly HeckeCharacterParameter[] {
    return (this.#columnParameters ??= Object.freeze(this.#columns.all().map((c) => c.parameter)));
  }
  get classWords(): readonly Word[] {
    return (this.#classWords ??= Object.freeze(this.#columns.all().map((c) => c.word)));
  }
  get centralizers(): readonly bigint[] {
    return (this.#centralizers ??= Object.freeze(this.#columns.all().map((c) => c.centralizer)));
  }
  get classSizes(): readonly bigint[] {
    return (this.#classSizes ??= Object.freeze(this.#columns.all().map((c) => c.classSize)));
  }

  value(i: bigint, j: bigint): Polynomial {
    return this.#entries.at(i).at(j);
  }
  values(): HeckeCharacterValues {
    if (this.#matrix === undefined) {
      arrayLength(this.size);
      // Validate all splitting choices before allocating the product rows.
      for (const { provider } of this.#factors) {
        provider.values();
      }
      this.#matrix = Object.freeze(this.#entries.all().map((row) => row.all()));
    }
    return this.#matrix;
  }
  schurElement(i: bigint): Polynomial {
    return this.#schurs.at(i);
  }
  schurElements(): HeckeSchurElements {
    return this.#schurs.all();
  }
}
