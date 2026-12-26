// Jean Michel & Goetz Pfeiffer (C) 1994-2012 (upstream weylbc notice).
// Classical Green assembly follows MIT Chevie.jl src/Ucl.jl. Copyright (c) 2025 Jean Michel and contributors; see LICENSES.
import type { Matrix } from '../../algebra/Matrix.js';
import type { ValuePolynomial } from '../../algebra/RationalLaurentPolynomial.js';
import type { SquareRootLaurentPolynomial } from '../../algebra/SquareRootLaurentPolynomial.js';
import type { RootDatum } from '../../rootdata/RootDatum.js';
import {
  RationalValueProvider,
  type UnipotentFamily,
  type ValueRowParameters,
  type UnipotentClassMetadata,
} from '../UnipotentFamily.js';
import type { FiniteField } from '../FiniteField.js';
import type { ClassicalClass, ClassicalSpringerData } from './springer/ClassicalSpringer.js';
import type { Bipartition, ClassicalSymbol } from './characters/ClassicalSymbols.js';
import {
  classicalValueData,
  effectiveRationalColumns,
  type ClassicalFamilyData,
  type ClassicalValues,
} from './ClassicalValues.js';

export {
  classicalSeriesValues,
  classicalValueData,
  effectiveRationalColumns,
  type ClassicalFamilyData,
  type ClassicalValues,
} from './ClassicalValues.js';

/** Forms whose verified class or value data include a disconnected center. */
interface ClassicalCapabilities {
  /** Full geometric records when value inputs use a Frobenius-effective quotient. */
  readonly geometricClasses?: readonly ClassicalClass[] | undefined;
  readonly allowDisconnectedClasses?: boolean;
  readonly allowDisconnectedValues?: boolean;
}

/** Write the two partition rows with a vertical separator, retaining empty rows. */
export const bipartitionName = (pair: Bipartition): string =>
  `${pair[0].join(',')}|${pair[1].join(',')}`;

/**
 * Common B/C/D boundary, separating characteristic-specific metadata from value assembly.
 * Subclasses supply partitions, symbols, Springer series and relative Weyl data; this class
 * assembles supported tables through the shared Green kernel and adds rational-class labels.
 * Weyl characters, Fourier data and the Green factorization are deferred until a table is requested.
 */
export abstract class ClassicalUnipotentFamily
  extends RationalValueProvider
  implements UnipotentFamily
{
  readonly geometricClasses: readonly ClassicalClass[];
  readonly classMetadata: UnipotentClassMetadata;
  readonly rationalClasses: readonly (readonly [number, number])[];
  readonly columnNames: readonly string[];
  readonly classPartitions: Matrix;
  protected readonly familyData: () => ClassicalFamilyData;
  private readonly connectedCenter: boolean;

  /**
   * Validate the class-data scope and retain a lazy factory for the more expensive value inputs.
   * A connected center means X/rootLattice has no torsion. Central torus rank is retained
   * in group but does not enter the semisimple Green normalization.
   */
  constructor(
    group: RootDatum,
    protected readonly characteristic: number,
    private readonly familyName: string,
    createSpringer: () => ClassicalSpringerData,
    createData: (springer: ClassicalSpringerData) => ClassicalFamilyData,
    createMetadata: (springer: ClassicalSpringerData) => UnipotentClassMetadata,
    private readonly capabilities: ClassicalCapabilities = {},
  ) {
    super();
    this.connectedCenter = group.rootLattice.quotient.torsion.length === 0;

    if (characteristic !== 2 && !this.connectedCenter && !capabilities.allowDisconnectedClasses) {
      throw new RangeError('Green tables currently require a connected center');
    }

    // Store a memoized closure: instances stay frozen while class-only queries avoid
    // constructing relative Weyl character matrices and polynomial factorizations.
    const data = createSpringer();
    let input: ClassicalFamilyData | undefined;

    this.familyData = () => (input ??= createData(data));
    this.geometricClasses = capabilities.geometricClasses ?? data.classes;
    this.rationalClasses = effectiveRationalColumns(data);
    this.columnNames = Object.freeze(
      this.rationalClasses.map(([c, j]) => {
        if (data.classes[c].componentGroupOrder === 1) {
          return data.classes[c].name;
        } else {
          return `${data.classes[c].name}(${data.classes[c].componentClassNames[j]})`;
        }
      }),
    );
    this.classMetadata = Object.freeze({
      ...createMetadata(data),
      rationalClasses: this.rationalClasses,
      rationalClassNames: this.columnNames,
    });
    this.classPartitions = Object.freeze(
      this.rationalClasses.map(([c]) => data.classes[c].partition),
    );
    Object.freeze(this);
  }

  /**
   * Frobenius-stable ordinary classical metadata in the recorded characteristic branch.
   * Split B/C/D and odd order-two D retain the same geometric/local-system basis
   * at compatible fields. The precomputed immutable record is shared with formal
   * queries, independently of Weyl matrices and Green/ICC factorizations.
   * @throws RangeError for a characteristic mismatch.
   */
  protected ordinaryClassMetadataAt(field: FiniteField): UnipotentClassMetadata {
    this.validateField(field);

    return this.classMetadata;
  }

  /**
   * Count the Frobenius-effective rational columns on each geometric support.
   * Counts follow geometric class order and use the same indices as field labels.
   * @throws RangeError for an incompatible field.
   */
  protected ordinaryRationalClassCounts(field: FiniteField): readonly number[] {
    const columns = this.ordinaryClassMetadataAt(field).rationalClasses;

    if (columns === undefined) {
      throw new RangeError('Field-dependent rational-class metadata is unavailable');
    }

    const counts = Array<number>(this.geometricClasses.length).fill(0);

    for (const [c] of columns) {
      counts[c] += 1;
    }

    return Object.freeze(counts);
  }

  private requireValues(): void {
    if (
      this.characteristic !== 2 &&
      !this.connectedCenter &&
      !this.capabilities.allowDisconnectedValues
    ) {
      throw new RangeError('Green tables currently require a connected center');
    }
  }

  private values(): ClassicalValues {
    this.requireValues();

    return classicalValueData(this.familyData());
  }

  get green(): readonly (readonly ValuePolynomial[])[] {
    return Object.freeze(
      this.values().green.map((row) => Object.freeze(row.map((p) => p.toRationalPolynomial()))),
    );
  }

  get unipotent(): readonly (readonly ValuePolynomial[])[] {
    return this.values().unipotent();
  }

  get classSizes(): readonly ValuePolynomial[] {
    return this.values().classSizes;
  }

  get torusBipartitions(): readonly Bipartition[] {
    return Object.freeze(this.familyData().series.flatMap((ss) => ss.rowBipartitions));
  }

  get greenRowNames(): readonly string[] {
    return Object.freeze(this.familyData().series.flatMap((ss) => ss.rowNames));
  }

  get torusDegeneracies(): readonly (0 | 1 | null)[] | undefined {
    const series = this.familyData().series;

    if (series.some((ss) => ss.rowDegeneracies)) {
      return Object.freeze(
        series.flatMap((ss) => ss.rowDegeneracies ?? ss.rowNames.map(() => null)),
      );
    } else {
      return undefined;
    }
  }

  get symbols(): readonly ClassicalSymbol[] {
    return this.familyData().symbols;
  }

  get unipotentRowNames(): readonly string[] {
    return Object.freeze(this.symbols.map(String));
  }

  get characterPartitions(): Matrix {
    return Object.freeze(this.symbols.map(() => Object.freeze([] as number[])));
  }

  get torusPartitions(): Matrix {
    return Object.freeze(this.torusBipartitions.map(() => Object.freeze([] as number[])));
  }

  /** Return this provider after checking that the central form supports value tables. */
  override rationalValues(): this {
    this.requireValues();

    return this;
  }

  /** Return the rational rows of the requested table in the common class order. */
  table(kind: 'green' | 'unipotent'): readonly (readonly ValuePolynomial[])[] {
    return this[kind];
  }

  /** Retain half-powers in the cuspidal normalization of the Green rows. */
  override squareRootTable(
    kind: 'green' | 'unipotent',
  ): readonly (readonly SquareRootLaurentPolynomial[])[] {
    if (kind === 'green') {
      return this.values().green;
    }

    return super.squareRootTable(kind);
  }

  /** Return the torus bipartitions or unipotent symbols indexing these rows. */
  rowParameters(kind: 'green' | 'unipotent'): ValueRowParameters {
    this.requireValues();

    if (kind === 'green') {
      const rowBipartitions = this.torusBipartitions;
      const rowDegeneracies = this.torusDegeneracies;
      if (rowDegeneracies !== undefined) {
        return { rowBipartitions, rowDegeneracies };
      }
      return { rowBipartitions };
    }
    return { rowSymbols: this.symbols };
  }

  /** Classical tables use the characteristic branch without a residue parameter. */
  residue(): undefined {
    return undefined;
  }

  /** Numeric characteristic-two requests select the full characteristic-two Springer input. */
  specializationCharacteristic(field: FiniteField): number | undefined {
    if (field.characteristic === 2) {
      return 2;
    }

    return undefined;
  }

  /** Check whether the field and the chosen Springer data agree in characteristic two. */
  validateField(field: FiniteField): void {
    if ((field.characteristic === 2) !== (this.characteristic === 2)) {
      throw new RangeError(
        `${this.familyName} characteristic-two queries require characteristic-two class data`,
      );
    }
  }
}
