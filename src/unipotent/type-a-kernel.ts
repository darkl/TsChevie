// Lusztig–Shoji factorization follows the MIT Chevie.jl ICCTable construction
// and GenLinearAlgebra.jl bigcell_decomposition. Copyright (c) 2025 Jean Michel
// and contributors; see LICENSES. The type A character data are computed independently.
import { ONE, ZERO, q, type LaurentPolynomial } from '../algebra/polynomial.js';
import { partitionStatistic, symmetricCharacterData } from './symmetric.js';

export interface TypeAValueData {
  readonly green: readonly (readonly LaurentPolynomial[])[];
  readonly unipotent: readonly (readonly LaurentPolynomial[])[];
  readonly classSizes: readonly LaurentPolynomial[];
}
function freezeRows(rows: LaurentPolynomial[][]): readonly (readonly LaurentPolynomial[])[] {
  return Object.freeze(rows.map((row) => Object.freeze(row)));
}
const cache = new Map<number, TypeAValueData>();

/** The graded regular character gives Omega without a table of fake degrees. */
export function typeAValueData(n: number): TypeAValueData {
  const cached = cache.get(n);
  if (cached) return cached;
  const data = symmetricCharacterData(n),
    partitions = data.partitions,
    size = partitions.length;
  const b = partitions.map(partitionStatistic),
    N = (n * (n - 1)) / 2;
  let numerator = ONE;
  for (let i = 1; i <= n; i++) numerator = numerator.mul(q.pow(i).sub(1));
  const regularCharacters = partitions.map((partition) =>
    numerator.divExact(partition.reduce((p, part) => p.mul(q.pow(part).sub(1)), ONE)),
  );
  const omega = partitions.map((_, i) =>
    partitions.map((_, j) => {
      let value = ZERO;
      for (let c = 0; c < size; c++)
        value = value.add(
          regularCharacters[c].mul(
            data.characters[i][c] * data.characters[j][c] * data.classSizes[c],
          ),
        );
      return value.divExact(data.order).shift(-b[i] - b[j]);
    }),
  );
  const indices = partitions.map((_, i) => i).sort((i, j) => b[j] - b[i] || i - j);
  const lower = partitions.map((_, i) => partitions.map((_, j) => (i === j ? ONE : ZERO)));
  const diagonal: LaurentPolynomial[] = [];
  // Omega = lower * diagonal * transpose(lower), in decreasing Springer dimension.
  for (let j = 0; j < size; j++) {
    let pivot = omega[indices[j]][indices[j]];
    for (let k = 0; k < j; k++) pivot = pivot.sub(lower[j][k].pow(2).mul(diagonal[k]));
    diagonal.push(pivot);
    for (let i = j + 1; i < size; i++) {
      let value = omega[indices[i]][indices[j]];
      for (let k = 0; k < j; k++) value = value.sub(lower[i][k].mul(lower[j][k]).mul(diagonal[k]));
      lower[i][j] = value.divExact(pivot);
    }
  }
  const unipotent = partitions.map(() => partitions.map(() => ZERO));
  for (let i = 0; i < size; i++)
    for (let j = 0; j < size; j++)
      unipotent[indices[i]][indices[j]] = lower[i][j].shift(b[indices[i]]);
  const green = partitions.map((_, c) =>
    partitions.map((_, j) => {
      let value = ZERO;
      for (let i = 0; i < size; i++) value = value.add(unipotent[i][j].mul(data.characters[i][c]));
      return value;
    }),
  );
  const classSizes = partitions.map((partition, i) => {
    const counts = new Map<number, number>();
    for (const part of partition) counts.set(part, (counts.get(part) ?? 0) + 1);
    let denominator = ONE,
      reductiveExponent = 0;
    for (const count of counts.values()) {
      reductiveExponent += (count * (count + 1)) / 2;
      for (let j = 1; j <= count; j++) denominator = denominator.mul(q.pow(j).sub(1));
    }
    const centralizerExponent = n + 2 * b[i] - reductiveExponent;
    return numerator.divExact(denominator).shift(N - centralizerExponent);
  });
  const result = Object.freeze({
    green: freezeRows(green),
    unipotent: freezeRows(unipotent),
    classSizes: Object.freeze(classSizes),
  });
  cache.set(n, result);
  return result;
}
