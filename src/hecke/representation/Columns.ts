import { MultivariateLaurentPolynomial as P } from '../../algebra/MultivariateLaurentPolynomial.js';
import type { MultivariateInput } from '../../algebra/MultivariateTypes.js';
import type { HeckeRepresentationColumn, HeckeRepresentationMatrix } from './Types.js';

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

/** Mutable diagonal matrix for assembling an action before freezing its rows.
 * Dense requests retain the array-length guard; sparse columns avoid allocation. */
export function diagonal(n: number, entry: P): P[][] {
  if (n > 0xffffffff) {
    throw new RangeError(
      'Dense matrix dimension exceeds the array length limit. Use column or trace',
    );
  }
  const zero = P.of(0);
  return Array.from({ length: n }, (_, i) => {
    const row = Array<P>(n).fill(zero);
    row[i] = entry;
    return row;
  });
}
/** Freeze an assembled matrix and its rows without changing coefficient objects. */
export function immutableMatrix(rows: P[][]): HeckeRepresentationMatrix {
  for (const row of rows) {
    Object.freeze(row);
  }
  return Object.freeze(rows);
}
/** Shared exact projection from sparse target rows to dense source columns.
 * Hecke generators and J actions keep the same ordered basis and zero entries. */
export function matrixFromColumns(
  dimension: number,
  image: (source: number) => HeckeRepresentationColumn,
): HeckeRepresentationMatrix {
  const rows = diagonal(dimension, P.of(0));
  for (let source = 0; source < dimension; source++) {
    for (const { row, coefficient } of image(source)) {
      rows[row][source] = coefficient;
    }
  }
  return immutableMatrix(rows);
}
