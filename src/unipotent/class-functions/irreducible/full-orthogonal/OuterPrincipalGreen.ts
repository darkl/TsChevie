import { q, ZERO } from '../../../../algebra/LaurentPolynomial.js';
import { valueProduct } from '../../../green/factorization/GreenPolynomials.js';
import type { ValuePolynomial } from '../../../../algebra/RationalLaurentPolynomial.js';
import { enumerationBudget } from '../../../../rootdata/semisimple/geometric/TorsionCoordinates.js';
import type { Bipartition } from '../../../classical/characters/ClassicalSymbols.js';
import { signedCharacterData } from '../../../classical/characters/SignedCharacters.js';
import { polynomialCombination } from '../../../green/GreenKernel.js';
import { springerGreenBlock, type SpringerGreenBlock } from '../../../green/SpringerGreen.js';
import type {
  EvenOrthogonalOuterRationalClass,
  EvenOrthogonalOuterSpringerData,
} from './OuterSpringer.js';

interface OuterBlock {
  readonly block: SpringerGreenBlock;
  readonly torusIndices: ReadonlyMap<string, number>;
  readonly values: Map<string, ValuePolynomial>;
}
// Both forms have the same axes and the same split component indices.
const cache = new Map<string, OuterBlock>();

/** Validate and snapshot the two signed cycle lists without permuting the character slots. */
export function orderedOuterTorus(
  torus: Bipartition,
  rank: number,
  defect: number = 1,
): Bipartition {
  if (!Array.isArray(torus) || torus.length !== 2 || !torus.every(Array.isArray)) {
    throw new RangeError('Select the positive and negative outer torus cycle lengths');
  }
  const result = torus.map((row) => [...row]);
  for (const parts of result) {
    for (const n of parts) {
      if (!Number.isSafeInteger(n) || n < 1) {
        throw new RangeError('Outer torus cycle lengths must be positive safe integers');
      }
    }
  }
  if (result.flat().reduce((sum, n) => sum + n, 0) !== rank) {
    if (defect === 1) {
      throw new RangeError('Outer torus cycle lengths must sum to n-1');
    }
    throw new RangeError('Outer torus cycle lengths must sum to n-d²');
  }
  return Object.freeze([Object.freeze(result[0]), Object.freeze(result[1])] as const);
}

function matrixOverflow(defect: number): never {
  if (defect === 1) {
    throw new RangeError('The principal Green matrix exceeds maximumTerms');
  }
  throw new RangeError('The relative Green matrix exceeds maximumTerms');
}

/** Count signed torus types before constructing a local catalog. Each part has
 * two colors. Appending singletons injects every partial list into the final
 * rank, so a failed partial count already certifies an oversized matrix. */
export function checkOuterMatrixSize(rank: number, maximumTerms: number, defect: number): void {
  const counts = Array<number>(rank + 1).fill(0);
  counts[0] = 1;
  for (let part = 1; part <= rank; part++) {
    for (let color = 0; color < 2; color++) {
      for (let size = part; size <= rank; size++) {
        counts[size] += counts[size - part];
        if (counts[size] ** 2 > maximumTerms) {
          matrixOverflow(defect);
        }
      }
    }
  }
}

/**
 * One raw Green entry in the translated component frame. The step-four
 * Springer defect d gives a B_(n−d²) series inside folded rank n−1.
 * The kernel factors X₀ omit q^((d²−1)/2), restored after local evaluation.
 */
export function outerGreenValue(
  data: EvenOrthogonalOuterSpringerData,
  defect: number,
  torus: Bipartition,
  point: EvenOrthogonalOuterRationalClass,
  maximumTerms: number,
): ValuePolynomial {
  const budget = enumerationBudget(maximumTerms, 'maximumTerms');
  const series = data.springerSeries.find((s) => s.defect === defect);
  if (series === undefined) {
    throw new RangeError('Select a positive odd outer defect d with d² at most the rank');
  }
  const parts = orderedOuterTorus(torus, series.relativeRank, defect);
  const key = JSON.stringify(parts.map((row) => [...row].sort((a, b) => b - a)));
  if (series.localSystems.length ** 2 > budget) {
    matrixOverflow(defect);
  }
  const { relativeRank, localSystems } = series;
  if (!localSystems.some(([c]) => c === point.geometricClass)) {
    return ZERO;
  }

  const rank = data.springerSeries[0].relativeRank;
  const weyl = signedCharacterData(relativeRank);
  const seriesKey = rank + ':' + defect;
  let entry = cache.get(seriesKey);
  if (entry === undefined) {
    entry = {
      block: springerGreenBlock({
        rank,
        positiveRoots: rank * rank,
        relativeRank,
        relativePositiveRoots: relativeRank * relativeRank,
        weyl,
        dimensions: series.localSystems.map(([c]) => data.geometricClasses[c].dimBu),
      }),
      torusIndices: new Map(weyl.partitions.map((p, i) => [JSON.stringify(p), i] as const)),
      values: new Map<string, ValuePolynomial>(),
    };
    cache.set(seriesKey, entry);
  }
  const torusIndex = entry.torusIndices.get(key);
  if (torusIndex === undefined) {
    throw new Error('Missing relative outer torus class');
  }
  const valueKey = torusIndex + ':' + point.index;
  let value = entry.values.get(valueKey);
  if (value === undefined) {
    const table = data.geometricClasses[point.geometricClass].componentCharacters;
    // Transform only this support. Constructing every Green row would add
    // an unnecessary full matrix multiplication to a supplied-class request.
    const terms: [ValuePolynomial, bigint][] = [];
    for (const [j, [c, k]] of series.localSystems.entries()) {
      if (c !== point.geometricClass) {
        continue;
      }
      for (const [i, row] of entry.block.X.entries()) {
        terms.push([row[j], weyl.characters[i][torusIndex] * table[k][point.componentClass]]);
      }
    }
    value = valueProduct([polynomialCombination(terms), q.pow(entry.block.shift)]);
    entry.values.set(valueKey, value);
  }
  return value;
}
