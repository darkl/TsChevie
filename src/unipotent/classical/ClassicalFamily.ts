// Jean Michel & Goetz Pfeiffer (C) 1994-2012 (upstream weylbc notice).
// Classical Green assembly follows MIT Chevie.jl src/Ucl.jl. Copyright (c) 2025 Jean Michel and contributors; see LICENSES.
import type { Matrix } from '../../algebra/Matrix.js';
import type { ValuePolynomial } from '../../algebra/RationalLaurentPolynomial.js';
import { SquareRootLaurentPolynomial } from '../../algebra/SquareRootLaurentPolynomial.js';
import { Rational } from '../../algebra/Rational.js';
import type { RootDatum } from '../../rootdata/RootDatum.js';
import {
  RationalValueProvider,
  type UnipotentFamily,
  type ValueRowParameters,
  type UnipotentClassMetadata,
} from '../UnipotentFamily.js';
import type { FiniteField } from '../FiniteField.js';
import type {
  ClassicalSpringerData,
  ClassicalClass,
  ClassicalSpringerSeries,
} from './springer/ClassicalSpringer.js';
import {
  classicalFourier,
  type Bipartition,
  type ClassicalSymbol,
} from './characters/ClassicalSymbols.js';
import type { WeylCharacterData } from '../green/GreenKernel.js';
import { springerGreenBlock, type SpringerGreenBlock } from '../green/SpringerGreen.js';
import { polynomialCombination, transformGreenRows } from '../green/GreenKernel.js';

export interface ClassicalValues {
  readonly green: readonly (readonly SquareRootLaurentPolynomial[])[];
  readonly unipotent: () => readonly (readonly ValuePolynomial[])[];
  readonly classSizes: readonly ValuePolynomial[];
}
/**
 * Inputs for the shared B/C/D assembly, with one relative Weyl datum per Springer series.
 * springer.series, series and their local-system/character orders must agree. symbols lists
 * classical unipotent parameters. Named triality rows use an empty symbol list and explicit Fourier data.
 * Each contributing series supplies indices in the almost-character basis.
 * Ranks and positive-root counts are semisimple, excluding any split central torus.
 */
export interface ClassicalFamilyData {
  readonly rank: number;
  readonly positiveRoots: number;
  readonly springer: ClassicalSpringerData;
  readonly symbols: readonly ClassicalSymbol[];
  /** Actual-character rows and almost-character columns; defaults to the split classical pairing. */
  readonly fourier?: readonly (readonly Rational[])[];
  readonly series: readonly {
    readonly weyl: WeylCharacterData;
    readonly positiveRoots: number;
    /** Almost-character column for each relative Weyl character; empty for a vanishing restriction. */
    readonly almostCharacterRows: readonly number[];
    /** Comparison with the normalized Green block, applied only in the inverse Fourier transform. */
    readonly almostCharacterSign?: 1 | -1;
    readonly rowNames: readonly string[];
    readonly rowBipartitions: readonly Bipartition[];
    readonly rowDegeneracies?: readonly (0 | 1 | null)[];
  }[];
}
const cache = new WeakMap<ClassicalSpringerData, ClassicalValues>();
const rationalColumnCache = new WeakMap<
  ClassicalSpringerData,
  readonly (readonly [number, number])[]
>();

// Springer inputs already encode the Frobenius-effective component quotient.
// Enumerate it once for metadata and values; full geometric components can be larger.
export function effectiveRationalColumns(
  data: ClassicalSpringerData,
): readonly (readonly [number, number])[] {
  let columns = rationalColumnCache.get(data);

  if (columns === undefined) {
    columns = Object.freeze(
      data.classes.flatMap((c, i) =>
        Array.from({ length: c.componentGroupOrder }, (_, j) => Object.freeze([i, j] as const)),
      ),
    );
    rationalColumnCache.set(data, columns);
  }

  return columns;
}

interface ClassicalSeriesValues {
  readonly ss: ClassicalSpringerSeries;
  readonly factors: SpringerGreenBlock;
  readonly green: ClassicalValues['green'];
  readonly almost: ClassicalValues['unipotent'];
}

/**
 * Solve a single series and expand its component characters in the full
 * rational column order. Cuspidal comparisons can be checked in isolation,
 * without computing the much larger principal series.
 */
export function classicalSeriesValues(
  rank: number,
  positiveRoots: number,
  data: ClassicalSpringerData,
  seriesIndex: number,
  series: ClassicalFamilyData['series'][number],
): ClassicalSeriesValues {
  const ss = data.series[seriesIndex];
  const rationalClasses = effectiveRationalColumns(data);
  const factors = springerGreenBlock({
    rank,
    positiveRoots,
    relativeRank: ss.relativeRank,
    relativePositiveRoots: series.positiveRoots,
    weyl: series.weyl,
    dimensions: ss.localSystems.map(([c]) => data.classes[c].dimBu),
  });
  const sheafShift = factors.shift;

  // A local system chi on geometric class c becomes its component character
  // chi(a) on each rational class (c,a); systems on other supports contribute zero.
  const expand = (row: readonly ValuePolynomial[]) =>
    rationalClasses.map(([c, j]) =>
      polynomialCombination(
        ss.localSystems.flatMap(([support, chi], i) => {
          if (support === c) {
            return [[row[i], data.classes[c].componentCharacters[chi][j]] as const];
          } else {
            return [];
          }
        }),
      ),
    );

  const X = factors.X.map(expand);
  // q^((rank-relativeRank)/2) is the cuspidal character-sheaf normalization.
  // The factorization stays in Q[q]. Apply the possibly half-integral shift
  // after the relative Weyl transform, which commutes with this scalar factor.
  const transformed = factors.green.map(expand);

  return {
    ss,
    factors,
    almost(): readonly (readonly ValuePolynomial[])[] {
      if (series.almostCharacterRows.length !== X.length) {
        throw new Error('Springer and almost-character series have different sizes');
      }
      return X.map((row) =>
        row.map((p) => {
          const value = SquareRootLaurentPolynomial.of(p).shift(sheafShift).toRationalPolynomial();
          if (series.almostCharacterSign === -1) {
            return polynomialCombination([[value, -1]]);
          }
          return value;
        }),
      );
    },
    green: Object.freeze(
      transformed.map((row) =>
        Object.freeze(row.map((p) => SquareRootLaurentPolynomial.of(p).shift(sheafShift))),
      ),
    ),
  };
}

/**
 * Assemble character-sheaf, Green and unipotent values from family-supplied Springer data.
 * The shared kernel works on local systems; component characters expand them into rational
 * classes, while relative Weyl characters and the classical Fourier matrix transform rows.
 */
export function classicalValueData(input: ClassicalFamilyData): ClassicalValues {
  const data = input.springer,
    rank = input.rank,
    N = input.positiveRoots,
    cached = cache.get(data);

  if (cached) {
    return cached;
  }

  const rationalClasses = effectiveRationalColumns(data);
  const pieces = data.series.map((_, index) =>
    classicalSeriesValues(rank, N, data, index, input.series[index]),
  );
  // Invert the component-character transform on the Y row of the trivial local
  // system. The elementary abelian component groups have equal class weights 1/|A(u)|.
  const classSizes = rationalClasses.map(([c, j]) => {
    const trivial = data.classes[c].componentGroupOrder - 1;
    const piece = pieces.find((p) =>
      p.ss.localSystems.some(([support, chi]) => support === c && chi === trivial),
    );

    if (!piece) {
      throw new Error('Missing trivial component character');
    }

    const row = piece.ss.localSystems.findIndex(
      ([support, chi]) => support === c && chi === trivial,
    );

    return polynomialCombination(
      piece.ss.localSystems.flatMap(([support, chi], i) => {
        if (support === c) {
          return [
            [
              piece.factors.Y[row][i],
              new Rational(
                data.classes[c].componentCharacters[chi][j],
                data.classes[c].componentGroupOrder,
              ),
            ] as const,
          ];
        } else {
          return [];
        }
      }),
    );
  });
  // Green-only capabilities need no unipotent Fourier comparison. Defer that
  // transform until the provider has validated the requested API.
  let unipotentCache: readonly (readonly ValuePolynomial[])[] | undefined;
  const unipotent = (): readonly (readonly ValuePolynomial[])[] => {
    if (unipotentCache) {
      return unipotentCache;
    }

    const symbols = input.symbols,
      fourier = input.fourier ?? classicalFourier(symbols);
    // In the supported characteristic-two tables every Springer series
    // restricts nontrivially to unipotent elements, including the verified
    // order-two D twists. In odd characteristic the providers select only the
    // principal series. Cuspidal-Levi shifts are integral;
    // retain their q-powers before applying the same Fourier transform.
    const almostRows: number[] = [];
    const almostValues = pieces.flatMap((piece, seriesIndex) => {
      const rows = input.series[seriesIndex].almostCharacterRows;

      if (rows.length === 0) {
        return [];
      }

      almostRows.push(...rows);
      return piece.almost();
    });
    unipotentCache = transformGreenRows(
      almostValues,
      fourier.map((row) => almostRows.map((i) => row[i])),
    );

    return unipotentCache;
  };
  const result = Object.freeze({
    green: Object.freeze(pieces.flatMap((p) => p.green)),
    unipotent,
    classSizes: Object.freeze(classSizes),
  });

  cache.set(data, result);

  return result;
}

/** Forms whose verified class or value data include a disconnected center. */
interface ClassicalCapabilities {
  /** Full geometric records when value inputs use a Frobenius-effective quotient. */
  readonly geometricClasses?: readonly ClassicalClass[] | undefined;
  readonly allowDisconnectedClasses?: boolean;
  readonly allowDisconnectedValues?: boolean;
}

export const bipartitionName = (pair: Bipartition) => `${pair[0].join(',')}|${pair[1].join(',')}`;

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

  override rationalValues() {
    this.requireValues();

    return this;
  }

  table(kind: 'green' | 'unipotent'): readonly (readonly ValuePolynomial[])[] {
    return this[kind];
  }

  override squareRootTable(
    kind: 'green' | 'unipotent',
  ): readonly (readonly SquareRootLaurentPolynomial[])[] {
    if (kind === 'green') {
      return this.values().green;
    }

    return super.squareRootTable(kind);
  }

  rowParameters(kind: 'green' | 'unipotent'): ValueRowParameters {
    this.requireValues();

    if (kind === 'green') {
      const rowBipartitions = this.torusBipartitions;

      if (this.torusDegeneracies) {
        return { rowBipartitions, rowDegeneracies: this.torusDegeneracies };
      } else {
        return { rowBipartitions };
      }
    } else {
      return { rowSymbols: this.symbols };
    }
  }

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

  validateField(field: FiniteField): void {
    if ((field.characteristic === 2) !== (this.characteristic === 2)) {
      throw new RangeError(
        `${this.familyName} characteristic-two queries require characteristic-two class data`,
      );
    }
  }
}
