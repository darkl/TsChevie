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

interface PrincipalBlock {
  readonly block: SpringerGreenBlock;
  readonly torusIndices: ReadonlyMap<string, number>;
  readonly values: Map<string, ValuePolynomial>;
}
// Both forms have the same axes and the same split component indices.
const cache = new Map<number, PrincipalBlock>();

function signedTorus(torus: Bipartition, rank: number): Bipartition {
  if (!Array.isArray(torus) || torus.length !== 2) {
    throw new RangeError('Select the positive and negative outer torus cycle lengths');
  }
  const result = torus.map((row) => [...row]);
  for (const parts of result) {
    for (const n of parts) {
      if (!Number.isSafeInteger(n) || n < 1) {
        throw new RangeError('Outer torus cycle lengths must be positive safe integers');
      }
    }
    parts.sort((a, b) => b - a);
  }
  if (result.flat().reduce((sum, n) => sum + n, 0) !== rank) {
    throw new RangeError('Outer torus cycle lengths must sum to n-1');
  }
  return [result[0], result[1]];
}

/**
 * Raw torus trace from the defect-one series in the supplied rational frame.
 * The disconnected comparison fixes the diagonal q^dimBu, the identity Weyl
 * extension and the binary component signs. No higher-defect scalar enters.
 * See docs/outer-principal-comparison.md for the comparison and polynomial bounds.
 */
export function outerPrincipalGreenValue(
  data: EvenOrthogonalOuterSpringerData,
  torus: Bipartition,
  point: EvenOrthogonalOuterRationalClass,
  maximumTerms: number,
): ValuePolynomial {
  const budget = enumerationBudget(maximumTerms, 'maximumTerms');
  const series = data.springerSeries[0];
  const key = JSON.stringify(signedTorus(torus, series.relativeRank));
  if (series.localSystems.length ** 2 > budget) {
    throw new RangeError('The principal Green matrix exceeds maximumTerms');
  }
  const weyl = signedCharacterData(series.relativeRank);
  let principal = cache.get(series.relativeRank);
  if (principal === undefined) {
    const rank = series.relativeRank;
    principal = {
      block: springerGreenBlock({
        rank,
        positiveRoots: rank * rank,
        relativeRank: rank,
        relativePositiveRoots: rank * rank,
        weyl,
        dimensions: series.localSystems.map(([c]) => data.geometricClasses[c].dimBu),
      }),
      torusIndices: new Map(weyl.partitions.map((p, i) => [JSON.stringify(p), i] as const)),
      values: new Map<string, ValuePolynomial>(),
    };
    cache.set(rank, principal);
  }
  const torusIndex = principal.torusIndices.get(key);
  if (torusIndex === undefined) {
    throw new Error('Missing principal outer torus class');
  }
  const valueKey = torusIndex + ':' + point.index;
  let value = principal.values.get(valueKey);
  if (value === undefined) {
    const table = data.geometricClasses[point.geometricClass].componentCharacters;
    // Transform only this support. Constructing every Green row would add
    // an unnecessary full matrix multiplication to a supplied-class request.
    const terms: [ValuePolynomial, bigint][] = [];
    for (const [j, [c, k]] of series.localSystems.entries()) {
      if (c !== point.geometricClass) {
        continue;
      }
      for (const [i, row] of principal.block.X.entries()) {
        terms.push([row[j], weyl.characters[i][torusIndex] * table[k][point.componentClass]]);
      }
    }
    value = polynomialCombination(terms);
    principal.values.set(valueKey, value);
  }
  return value;
}
