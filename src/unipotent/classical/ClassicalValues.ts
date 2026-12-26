// Jean Michel & Goetz Pfeiffer (C) 1994-2012 (upstream weylbc notice).
// Classical Green assembly follows MIT Chevie.jl src/Ucl.jl. Copyright (c) 2025 Jean Michel and contributors; see LICENSES.
import type { ValuePolynomial } from '../../algebra/RationalLaurentPolynomial.js';
import { SquareRootLaurentPolynomial } from '../../algebra/SquareRootLaurentPolynomial.js';
import { Rational } from '../../algebra/Rational.js';
import type {
  ClassicalSpringerData,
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

/** Rational columns in Springer order, with the Fourier transform deferred until requested. */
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

/** Enumerate the Frobenius-effective component quotient once for class metadata and values. */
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
  /** Expand one local-system row at a rational column, optionally dividing by the component order. */
  componentValue(
    row: readonly ValuePolynomial[],
    column: number,
    divisor?: number,
  ): ValuePolynomial;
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

  // A local system contributes only above its geometric support. The
  // same component characters expand X, Green rows and the inverse Y row.
  const weights = rationalClasses.map(([c, j]) =>
    ss.localSystems.flatMap(([support, chi], i) => {
      if (support !== c) {
        return [];
      }
      return [{ i, value: data.classes[c].componentCharacters[chi][j] }];
    }),
  );

  function componentValue(
    row: readonly ValuePolynomial[],
    column: number,
    divisor: number = 1,
  ): ValuePolynomial {
    return polynomialCombination(
      weights[column].map(({ i, value }) => [row[i], new Rational(value, divisor)]),
    );
  }

  function expand(row: readonly ValuePolynomial[]): ValuePolynomial[] {
    return rationalClasses.map((_, column) => componentValue(row, column));
  }

  const X = factors.X.map(expand);

  // q^((rank-relativeRank)/2) is the cuspidal character-sheaf normalization.
  // The factorization stays in Q[q]. Apply the possibly half-integral shift
  // after the relative Weyl transform, which commutes with this scalar factor.
  const transformed = factors.green.map(expand);

  return {
    ss,
    factors,
    componentValue,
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

  if (cached !== undefined) {
    return cached;
  }

  const rationalClasses = effectiveRationalColumns(data);
  const pieces = data.series.map((_, index) =>
    classicalSeriesValues(rank, N, data, index, input.series[index]),
  );
  // Invert the component-character transform on the Y row of the trivial local
  // system. The elementary abelian component groups have equal class weights 1/|A(u)|.
  const trivial = new Map<number, { piece: ClassicalSeriesValues; row: number }>();
  for (const piece of pieces) {
    for (const [row, [support, chi]] of piece.ss.localSystems.entries()) {
      if (chi === data.classes[support].componentGroupOrder - 1) {
        trivial.set(support, { piece, row });
      }
    }
  }

  const classSizes = rationalClasses.map(([c], column) => {
    const entry = trivial.get(c);
    if (entry === undefined) {
      throw new Error('Missing trivial component character');
    }
    const { piece, row } = entry;
    return piece.componentValue(piece.factors.Y[row], column, data.classes[c].componentGroupOrder);
  });

  // Green-only capabilities need no unipotent Fourier comparison. Defer that
  // transform until the provider has validated the requested API.
  let unipotentCache: readonly (readonly ValuePolynomial[])[] | undefined;
  const unipotent = (): readonly (readonly ValuePolynomial[])[] => {
    if (unipotentCache !== undefined) {
      return unipotentCache;
    }

    const symbols = input.symbols,
      fourier = input.fourier ?? classicalFourier(symbols);
    // In the supported characteristic-two tables every Springer series
    // restricts nontrivially to unipotent elements, including the verified
    // order-two D twists. In odd characteristic the providers select only the
    // principal series. Retain integral cuspidal-Levi shifts before
    // applying the same Fourier transform.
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
