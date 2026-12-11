import type { RootDatum } from '../../rootdata/RootDatum.js';
import type { DirectFactor } from '../../rootdata/DirectFactors.js';
import type { FiniteField } from '../FiniteField.js';
import { familyRationalClassPermutation } from '../green/ClassProviders.js';
import type { UnipotentClasses } from '../green/UnipotentClasses.js';
import { factorOrbitField } from './FactorOrbitSubstitution.js';
import { productColumns } from './ProductColumns.js';

/**
 * Compose one supplied component action on certified independent factors.
 * Restrict the same action to every representative and use each return
 * field q^d for both its permutation and its rational columns. Each image
 * must lie in the original embedded factor. Exchanging factors or changing
 * the chosen representative requires a separate transport certificate.
 */
export function productClassPermutation(
  factors: readonly UnipotentClasses[],
  embeddings: readonly DirectFactor[],
  degrees: readonly number[],
  rootPermutation: readonly number[],
  field: FiniteField,
  ambient: RootDatum,
): readonly number[] | undefined {
  const fields = factors.map((_, i) => factorOrbitField(field, degrees[i] ?? 1));
  const permutations: (readonly number[])[] = [];
  for (const [i, factor] of factors.entries()) {
    const roots = embeddings[i].rootIndices;
    const local = roots.map((root) => roots.indexOf(rootPermutation[root]));
    if (local.some((image) => image < 0)) {
      return undefined;
    }
    const permutation = familyRationalClassPermutation(factor, local, fields[i], ambient);
    if (permutation === undefined) {
      return undefined;
    }
    permutations.push(permutation);
  }

  const columns = productColumns(
    factors,
    factors.map((factor, i) => factor.rationalClassesAt(fields[i].q)),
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
