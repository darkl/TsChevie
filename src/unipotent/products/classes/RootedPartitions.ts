import type { DirectFactor } from '../../../rootdata/DirectFactors.js';
import type { RootedTypeAClassParameters, TypeAClassParameter } from '../../UnipotentFamily.js';
import type { UnipotentClasses } from '../../green/UnipotentClasses.js';

/** Transport complete factor parameters through their certified simple-root embeddings. */
export function rootedProductParameters(
  factors: readonly UnipotentClasses[],
  embeddings: readonly DirectFactor[],
  tuples: readonly (readonly number[])[],
): RootedTypeAClassParameters | undefined {
  const parameters = factors.map((factor) => factor.typeAClassParameters);
  if (parameters.some((value) => value === undefined)) {
    return undefined;
  }

  return Object.freeze(
    tuples.map((tuple) =>
      Object.freeze(
        tuple.flatMap((c, i) => {
          const source = parameters[i];
          if (source === undefined) {
            throw new Error('A certified rooted product parameter disappeared');
          }
          return source[c].map(
            (parameter): TypeAClassParameter =>
              Object.freeze({
                rootIndices: Object.freeze(
                  parameter.rootIndices.map((root) => embeddings[i].rootIndices[root]),
                ),
                partition: parameter.partition,
              }),
          );
        }),
      ),
    ),
  );
}
