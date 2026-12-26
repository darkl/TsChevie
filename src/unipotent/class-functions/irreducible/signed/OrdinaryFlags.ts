import { ONE, ZERO, type LaurentPolynomial } from '../../../../algebra/LaurentPolynomial.js';
import { integralLeviPolynomialPower } from '../../../levi/shared/LeviCharacters.js';
import { typeAOrderProduct } from '../../../type-a/TypeAProducts.js';

/** The columns of a nonincreasing partition. */
export function columnLengths(parts: readonly number[]): number[] {
  return Array.from({ length: parts[0] ?? 0 }, (_, i) => parts.filter((x) => x > i).length);
}

/** Dimension of the orthogonal Lie centralizer in odd characteristic,
 * half the sum of squared column lengths less half the number of odd parts. */
export function orthogonalCentralizerDimension(parts: readonly number[]): number {
  return parts.reduce((d, n, i) => d + Math.floor(n / 2) + i * n, 0);
}

/** One stage in the kernel filtration, in decreasing order of chain length. */
export interface Bottom {
  readonly length: number;
  readonly dimension: number;
  readonly selected: number;
}

/** Multiplicity spaces M_r, indexed by the actual positive length. */
export function chainCounts(parts: readonly number[]): Map<number, number> {
  const counts = new Map<number, number>();
  for (const r of parts) {
    counts.set(r, (counts.get(r) ?? 0) + 1);
  }
  return counts;
}

/** All bottom dimensions of total width d. Short chains still occur with selection zero. */
export function* bottomSelections(
  parts: readonly number[],
  width: number,
  minimum: number,
): Generator<readonly Bottom[], void, undefined> {
  const lengths = [...chainCounts(parts)];
  const suffix = Array<number>(lengths.length + 1).fill(0);
  for (let i = lengths.length - 1; i >= 0; i--) {
    suffix[i] = suffix[i + 1];
    if (lengths[i][0] >= minimum) {
      suffix[i] += lengths[i][1];
    }
  }
  function* choose(
    i: number,
    left: number,
    prefix: Bottom[],
  ): Generator<readonly Bottom[], void, undefined> {
    if (left > suffix[i]) {
      return;
    }
    if (i === lengths.length) {
      yield prefix;
      return;
    }
    const [length, dimension] = lengths[i];
    let maximum = 0;
    if (length >= minimum) {
      maximum = Math.min(left, dimension);
    }
    for (let selected = maximum; selected >= Math.max(0, left - suffix[i + 1]); selected--) {
      yield* choose(i + 1, left - selected, [...prefix, { length, dimension, selected }]);
    }
  }
  yield* choose(0, width, []);
}

/** Graph count (16.5) in powers of the base field, with longer chains first. */
export function graphPower(
  bottom: readonly Pick<Bottom, 'dimension' | 'selected'>[],
  degree: number,
): number {
  let free = 0,
    power = 0;
  for (const { dimension, selected } of bottom) {
    power += selected * free;
    free += dimension - selected;
  }
  return degree * power;
}

/** Ordinary Gaussian product on the leading multiplicity spaces, including the graph. */
export function linearChoices(bottom: readonly Bottom[], degree: number): LaurentPolynomial {
  let result = ONE;
  for (const { dimension, selected } of bottom) {
    if (selected > 0 && selected < dimension) {
      result = result.mul(
        typeAOrderProduct(dimension).divExact(
          typeAOrderProduct(selected).mul(typeAOrderProduct(dimension - selected)),
        ),
      );
    }
  }
  return integralLeviPolynomialPower(result, degree).shift(graphPower(bottom, degree));
}

/** Shorten the chosen linear chains. On a reciprocal space the other side is the annihilator. */
export function shortened(bottom: readonly Bottom[], by: number): number[] {
  const parts: number[] = [];
  for (const { length, dimension, selected } of bottom) {
    parts.push(...Array<number>(dimension - selected).fill(length));
    if (length > by) {
      parts.push(...Array<number>(selected).fill(length - by));
    }
  }
  return parts.sort((a, b) => b - a);
}

/** Ordinary parabolic flag matrix F, evaluated on demand and shared within a single transform. */
export class OrdinaryFlags {
  readonly #counts = new Map<string, LaurentPolynomial>();

  /** Count nilpotent flags with zero maps on the successive column quotients. */
  value(lambda: readonly number[], mu: readonly number[], degree: number): LaurentPolynomial {
    return integralLeviPolynomialPower(this.#count(columnLengths(lambda), mu), degree);
  }

  #count(columns: readonly number[], parts: readonly number[]): LaurentPolynomial {
    if (columns.length === 0) {
      return ONE;
    }
    const key = columns.join(',') + '|' + parts.join(',');
    const cached = this.#counts.get(key);
    if (cached !== undefined) {
      return cached;
    }
    let count = ZERO;
    for (const bottom of bottomSelections(parts, columns[0], 1)) {
      const smaller = this.#count(columns.slice(1), shortened(bottom, 1));
      count = count.add(linearChoices(bottom, 1).mul(smaller));
    }
    this.#counts.set(key, count);
    return count;
  }
}
