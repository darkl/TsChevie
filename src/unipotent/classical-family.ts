// Jean Michel & Goetz Pfeiffer (C) 1994-2012 (upstream weylbc notice).
// Classical Green assembly follows MIT Chevie.jl src/Ucl.jl. Copyright (c) 2025 Jean Michel and contributors; see LICENSES.
import type { Matrix } from '../algebra/matrix.js';
import { LaurentPolynomial } from '../algebra/polynomial.js';
import { RationalLaurentPolynomial, type ValuePolynomial } from '../algebra/rational-polynomial.js';
import { Rational } from '../algebra/rational.js';
import type { RootDatum } from '../rootdata/datum.js';
import { RationalValueProvider, type UnipotentFamily, type ValueRowParameters } from './family.js';
import type { FiniteField } from './field.js';
import type { ClassicalSpringerData, ClassicalClass } from './classical-springer.js';
import { classicalFourier, type Bipartition, type ClassicalSymbol } from './classical-symbols.js';
import type { WeylCharacterData } from './green-kernel.js';
import {
  greenPairing,
  greenFactorization,
  polynomialCombination,
  transformGreenRows,
} from './green-kernel.js';
interface ClassicalValues {
  readonly green: readonly (readonly ValuePolynomial[])[];
  readonly unipotent: readonly (readonly ValuePolynomial[])[];
  readonly classSizes: readonly ValuePolynomial[];
}
export interface ClassicalFamilyData {
  readonly rank: number;
  readonly positiveRoots: number;
  readonly springer: ClassicalSpringerData;
  readonly symbols: readonly ClassicalSymbol[];
  readonly series: readonly {
    readonly weyl: WeylCharacterData;
    readonly positiveRoots: number;
    readonly rowNames: readonly string[];
    readonly rowBipartitions: readonly Bipartition[];
    readonly rowDegeneracies?: readonly (0 | 1 | null)[];
  }[];
}
const cache = new WeakMap<ClassicalSpringerData, ClassicalValues>();
function valueData(input: ClassicalFamilyData): ClassicalValues {
  const data = input.springer,
    rank = input.rank,
    N = input.positiveRoots,
    cached = cache.get(data);
  if (cached) return cached;
  const rationalClasses = data.classes.flatMap((c, i) =>
    Array.from({ length: c.componentGroupOrder }, (_, j) => [i, j] as const),
  );
  const pieces = data.series.map((ss, seriesIndex) => {
    const weyl = input.series[seriesIndex].weyl,
      dimensions = ss.localSystems.map(([c]) => data.classes[c].dimBu),
      exponent = N + ss.relativeRank - rank;
    const pairing = greenPairing(weyl, exponent);
    const factors = greenFactorization(
      pairing,
      dimensions,
      exponent + input.series[seriesIndex].positiveRoots,
    );
    const sheafShift = (rank - ss.relativeRank) / 2;
    if (!Number.isSafeInteger(sheafShift)) throw new Error('Nonintegral Springer normalization');
    const expand = (row: readonly ValuePolynomial[]) =>
      rationalClasses.map(([c, j]) =>
        polynomialCombination(
          ss.localSystems.flatMap(([support, chi], i) =>
            support === c ? [[row[i], data.classes[c].componentCharacters[chi][j]] as const] : [],
          ),
        ),
      );
    const X = factors.X.map(expand);
    // q^((rank-relativeRank)/2) is the cuspidal character-sheaf normalization.
    const monomial = greenMonomial(sheafShift);
    const shifted = X.map((row) => row.map((p) => polynomialShift(p, monomial)));
    return {
      ss,
      weyl,
      factors,
      X: shifted,
      green: transformGreenRows(
        shifted,
        weyl.characters.map((_, c) => weyl.characters.map((row) => row[c])),
      ),
    };
  });
  const classSizes = rationalClasses.map(([c, j]) => {
    const trivial = data.classes[c].componentGroupOrder - 1;
    const piece = pieces.find((p) =>
      p.ss.localSystems.some(([support, chi]) => support === c && chi === trivial),
    );
    if (!piece) throw new Error('Missing trivial component character');
    const row = piece.ss.localSystems.findIndex(
      ([support, chi]) => support === c && chi === trivial,
    );
    return polynomialCombination(
      piece.ss.localSystems.flatMap(([support, chi], i) =>
        support === c
          ? [
              [
                piece.factors.Y[row][i],
                new Rational(
                  data.classes[c].componentCharacters[chi][j],
                  data.classes[c].componentGroupOrder,
                ),
              ] as const,
            ]
          : [],
      ),
    );
  });
  const symbols = input.symbols,
    fourier = classicalFourier(symbols),
    principal = pieces[0];
  const unipotent = transformGreenRows(
    principal.X,
    symbols.map((_, j) => principal.X.map((_, i) => fourier[i][j])),
  );
  const result = Object.freeze({
    green: Object.freeze(pieces.flatMap((p) => p.green)),
    unipotent,
    classSizes: Object.freeze(classSizes),
  });
  cache.set(data, result);
  return result;
}
// Scaling by a monomial preserves the integer/rational public scalar domain.
const greenMonomial = (exponent: number) => new LaurentPolynomial([1], exponent);
function polynomialShift(p: ValuePolynomial, monomial: LaurentPolynomial): ValuePolynomial {
  return p instanceof RationalLaurentPolynomial
    ? new RationalLaurentPolynomial(p.numerator.mul(monomial), p.denominator)
    : p.mul(monomial);
}
export const bipartitionName = (pair: Bipartition) => `${pair[0].join(',')}|${pair[1].join(',')}`;
/** Shared assembly for classical providers; all factorizations use the Green kernel. */
export abstract class ClassicalUnipotentFamily
  extends RationalValueProvider
  implements UnipotentFamily
{
  readonly geometricClasses: readonly ClassicalClass[];
  readonly rationalClasses: readonly (readonly [number, number])[];
  readonly columnNames: readonly string[];
  readonly greenRowNames: readonly string[];
  readonly unipotentRowNames: readonly string[];
  readonly classPartitions: Matrix;
  readonly characterPartitions: Matrix;
  readonly torusPartitions: Matrix;
  readonly green: readonly (readonly ValuePolynomial[])[];
  readonly unipotent: readonly (readonly ValuePolynomial[])[];
  readonly classSizes: readonly ValuePolynomial[];
  readonly symbols: readonly ClassicalSymbol[];
  readonly torusBipartitions: readonly Bipartition[];
  readonly torusDegeneracies?: readonly (0 | 1 | null)[];
  constructor(
    group: RootDatum,
    characteristic: number,
    private readonly familyName: string,
    createData: () => ClassicalFamilyData,
  ) {
    super();
    if (characteristic === 2)
      throw new RangeError(`Split ${familyName} Green tables currently require odd characteristic`);
    if (group.rootLattice.quotient.torsion.length)
      throw new RangeError('Green tables currently require a connected center');
    const input = createData(),
      data = input.springer;
    this.geometricClasses = data.classes;
    this.rationalClasses = Object.freeze(
      data.classes.flatMap((c, i) =>
        Array.from({ length: c.componentGroupOrder }, (_, j) => Object.freeze([i, j] as const)),
      ),
    );
    this.columnNames = Object.freeze(
      this.rationalClasses.map(([c, j]) =>
        data.classes[c].componentGroupOrder === 1
          ? data.classes[c].name
          : `${data.classes[c].name}(${data.classes[c].componentClassNames[j]})`,
      ),
    );
    this.classPartitions = Object.freeze(
      this.rationalClasses.map(([c]) => data.classes[c].partition),
    );
    this.torusBipartitions = Object.freeze(input.series.flatMap((ss) => ss.rowBipartitions));
    this.greenRowNames = Object.freeze(input.series.flatMap((ss) => ss.rowNames));
    if (input.series.some((ss) => ss.rowDegeneracies))
      this.torusDegeneracies = Object.freeze(
        input.series.flatMap((ss) => ss.rowDegeneracies ?? ss.rowNames.map(() => null)),
      );
    this.symbols = input.symbols;
    this.unipotentRowNames = Object.freeze(this.symbols.map(String));
    this.characterPartitions = Object.freeze(this.symbols.map(() => Object.freeze([] as number[])));
    this.torusPartitions = Object.freeze(
      this.torusBipartitions.map(() => Object.freeze([] as number[])),
    );
    const values = valueData(input);
    this.green = values.green;
    this.unipotent = values.unipotent;
    this.classSizes = values.classSizes;
    Object.freeze(this);
  }
  table(kind: 'green' | 'unipotent'): readonly (readonly ValuePolynomial[])[] {
    return this[kind];
  }
  rowParameters(kind: 'green' | 'unipotent'): ValueRowParameters {
    return kind === 'green'
      ? {
          rowBipartitions: this.torusBipartitions,
          ...(this.torusDegeneracies ? { rowDegeneracies: this.torusDegeneracies } : {}),
        }
      : { rowSymbols: this.symbols };
  }
  residue(): undefined {
    return undefined;
  }
  validateField(field: FiniteField): void {
    if (field.characteristic === 2)
      throw new RangeError(
        `Split ${this.familyName} Green tables currently require odd characteristic`,
      );
  }
}
