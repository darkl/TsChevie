import type { MultivariateLaurentPolynomial as P } from '../../algebra/MultivariateLaurentPolynomial.js';
import type { MultivariateInput } from '../../algebra/MultivariateTypes.js';
import type { HeckeRepresentationColumn } from './Types.js';

/** Sparse intermediate indexed by target row. */
export type Column = ReadonlyMap<number, P>;
/** Validate a basis index before visiting any sparse action. */
export function checkSource(source: number, dimension: number): void {
  if (!Number.isSafeInteger(source) || source < 0 || source >= dimension) {
    throw new RangeError('Source column outside the representation basis');
  }
}
/** Freeze sorted sparse entries in the common public format. */
export function immutableColumn(image: Column): HeckeRepresentationColumn {
  return Object.freeze(
    [...image]
      .filter(([, c]) => !c.isZero)
      .sort(([i], [j]) => i - j)
      .map(([row, coefficient]) => Object.freeze({ row, coefficient })),
  );
}
/** Convert an indexed column and optionally scale its coefficients. */
export function columnMap(
  column: HeckeRepresentationColumn,
  scalar: MultivariateInput = 1,
): Column {
  return new Map(column.map(({ row, coefficient }) => [row, coefficient.mul(scalar)]));
}
