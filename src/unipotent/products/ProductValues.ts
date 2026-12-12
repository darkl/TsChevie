// Tensor products and Springer normalizations follow Chevie.jl src/Ucl.jl (MIT).
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
import { Cyclotomic3 } from '../../algebra/Cyclotomic3.js';
import { CyclotomicHalfPolynomial } from '../../algebra/CyclotomicHalfPolynomial.js';
import { CyclotomicLaurentPolynomial } from '../../algebra/CyclotomicLaurentPolynomial.js';
import { freezeMatrix, type Matrix } from '../../algebra/Matrix.js';
import { Rational } from '../../algebra/Rational.js';
import type { ValuePolynomial } from '../../algebra/RationalLaurentPolynomial.js';
import type { SquareRootLaurentPolynomial } from '../../algebra/SquareRootLaurentPolynomial.js';
import type { FiniteField } from '../FiniteField.js';
import {
  RationalValueProvider,
  type UnipotentValueProvider,
  type ValueRowParameters,
} from '../UnipotentFamily.js';
import { familyClassMetadata, familyValueProvider } from '../green/ClassProviders.js';
import { type UnipotentClasses } from '../green/UnipotentClasses.js';
import {
  factorOrbitField,
  factorOrbitPolynomial,
  factorOrbitResidue,
} from './FactorOrbitSubstitution.js';
import { productColumns, type Pairs, type ProductColumn } from './classes/ProductColumns.js';
import { productIndices, productName } from './ProductCombinatorics.js';

/** Lazy tensor table capability; ordinary row and component bases come from factor operations. */
export class ProductValues extends RationalValueProvider implements UnipotentValueProvider {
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

  /** Select factor capabilities at q^degrees[i] and substitute their exact coefficients.
   * The field and fieldBranch retain the outer q; degrees default to ordinary tensor factors. */
  constructor(
    factors: readonly UnipotentClasses[],
    field?: FiniteField,
    private readonly degrees: readonly number[] = factors.map(() => 1),
  ) {
    super();
    this.providers = Object.freeze(
      factors.map((f, i) => familyValueProvider(f, factorOrbitField(field, degrees[i])?.q)),
    );
    this.columns = productColumns(
      factors,
      this.providers.map((p) => p.rationalClasses),
    );
    this.rationalClasses = Object.freeze(this.columns.map((c) => c.pair));
    this.columnNames = Object.freeze(
      this.columns.map((c) => c.factors.map((v, i) => this.providers[i].columnNames[v]).join(',')),
    );
    const factorSeries = factors.map(
      (f, i) => familyClassMetadata(f, factorOrbitField(field, degrees[i]))?.springerSeries,
    );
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

  // Computation and specialization must select the same return-field residue.
  private factorResidue(index: number, outer: 1 | 2 | undefined): 1 | 2 | undefined {
    if (this.providers[index].residue() !== undefined) {
      return factorOrbitResidue(outer, this.degrees[index]);
    }
    return undefined;
  }

  /** Tensor exact factor rows in product series order and cache the result by table kind and residue. */
  exactTable(
    kind: 'green' | 'unipotent',
    qMod3?: 1 | 2,
  ): readonly (readonly CyclotomicHalfPolynomial[])[] {
    const key = `${kind}:${qMod3 ?? 'default'}`;
    let result = this.cache.get(key);

    if (result === undefined) {
      const matrices = this.providers.map((p, i) => {
        const residue = this.factorResidue(i, qMod3);

        if (p.exactTable !== undefined) {
          return p
            .exactTable(kind, residue)
            .map((r) => r.map((v) => factorOrbitPolynomial(v, this.degrees[i])));
        }

        return p
          .table(kind, residue)
          .map((r) =>
            r.map((v) => factorOrbitPolynomial(CyclotomicHalfPolynomial.of(v), this.degrees[i])),
          );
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

  /** Project tensor values to rational Laurent polynomials, retaining integral q exponents. */
  table(kind: 'green' | 'unipotent', qMod3?: 1 | 2): readonly (readonly ValuePolynomial[])[] {
    return this.exactTable(kind, qMod3).map((r) => r.map((p) => p.toRationalPolynomial()));
  }

  /** Project exact tensor Green rows to the quadratic half-power coefficient domain. */
  squareRootTable(
    kind: 'green' | 'unipotent',
    qMod3?: 1 | 2,
  ): readonly (readonly SquareRootLaurentPolynomial[])[] {
    return this.exactTable(kind, qMod3).map((r) => r.map((p) => p.toSquareRootPolynomial()));
  }

  /** Project exact tensor rows to the Q(zeta3) Laurent coefficient domain. */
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

  /** Expose factor row indices parallel to the selected Green or actual-character rows. */
  rowParameters(kind: 'green' | 'unipotent'): ValueRowParameters {
    if (kind === 'green') {
      return Object.freeze({ rowSeries: this.greenSeries, factorRows: this.greenRows });
    }

    return Object.freeze({ factorRows: this.actualRows });
  }

  /** Read the residue of the outer q; each factor then uses q raised to its return degree. */
  residue(field?: FiniteField): 1 | 2 | undefined {
    for (const p of this.providers) {
      const residue = p.residue();
      if (residue !== undefined) {
        const q = field?.q ?? this.fieldBranch;
        if (q !== undefined) {
          if (q % 3n === 2n) {
            return 2;
          }
          return 1;
        }
        return residue;
      }
    }
    return undefined;
  }

  /** Rational class-size polynomials in the shared product-column order, computed once. */
  get classSizes(): readonly ValuePolynomial[] {
    if (this.sizes === undefined) {
      const factors = this.providers.map((p, i) =>
        p.classSizes.map((v) =>
          factorOrbitPolynomial(CyclotomicHalfPolynomial.of(v), this.degrees[i]),
        ),
      );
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

  /** Validate every factor's characteristic, field branch and small-field conventions before specialization. */
  validateField(field: FiniteField, qMod3?: 1 | 2): void {
    for (const [i, p] of this.providers.entries()) {
      p.validateField(factorOrbitField(field, this.degrees[i]), this.factorResidue(i, qMod3));
    }
  }
}
