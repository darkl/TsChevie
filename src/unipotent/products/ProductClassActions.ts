import type { RootDatum } from '../../rootdata/RootDatum.js';
import type { DirectFactor } from '../../rootdata/DirectFactors.js';
import type { FiniteField } from '../FiniteField.js';
import { familyRationalClassPermutation } from '../green/ClassProviders.js';
import type { UnipotentClasses } from '../green/UnipotentClasses.js';
import { productColumns } from './ProductColumns.js';

/**
 * Compose one supplied component action on certified independent factors.
 * Restrict the same root action to every embedding, rather than quotienting
 * by each factor's full outer group independently. The shared product-column
 * enumeration preserves geometric/component grouping and all rational labels.
 * Factor-exchanging actions and extension-field returns need their own descent
 * certificate and return undefined here, leaving existing fallbacks explicit.
 */
export function productClassPermutation(
  factors: readonly UnipotentClasses[],
  embeddings: readonly DirectFactor[],
  degrees: readonly number[],
  rootPermutation: readonly number[],
  field: FiniteField,
  ambient: RootDatum,
): readonly number[] | undefined {
  if (degrees.some((degree) => degree !== 1)) {
    return undefined;
  }
  const permutations: (readonly number[])[] = [];
  for (const [i, factor] of factors.entries()) {
    const roots = embeddings[i].rootIndices;
    const local = roots.map((root) => roots.indexOf(rootPermutation[root]));
    if (local.some((image) => image < 0)) {
      return undefined;
    }
    const permutation = familyRationalClassPermutation(factor, local, field, ambient);
    if (permutation === undefined) {
      return undefined;
    }
    permutations.push(permutation);
  }

  const columns = productColumns(
    factors,
    factors.map((factor) => factor.rationalClassesAt(field.q)),
  );
  const byTuple = new Map(columns.map((column, i) => [JSON.stringify(column.factors), i]));
  return Object.freeze(
    columns.map((column) => {
      const tuple = column.factors.map((row, i) => permutations[i][row]);
      const image = byTuple.get(JSON.stringify(tuple));
      if (image === undefined) {
        throw new Error('A product component must preserve its rational class columns');
      }
      return image;
    }),
  );
}
